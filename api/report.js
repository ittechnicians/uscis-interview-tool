// api/report.js
// Vercel serverless function — generates the post-interview evaluation report.
// Called by practice.html (mode: 'full_interview'), n400.html (mode: 'n400'),
// and live-interview.html (mode: 'live') after the interview ends.
// The OpenAI key is read from the server environment (OPENAI_API_KEY in Vercel).
// It is NEVER sent to the browser.

// The text model is chosen in api/_openai.js (gpt-6-luna, with gpt-4.1-mini as a fallback until it shuts down).
const { chat } = require('./_openai.js');

// HOW THE SCORE WORKS (it is counted, not guessed):
// the model only marks each part of the transcript (each civics answer right/wrong, reading and writing pass/fail,
// how many N-400 questions were answered clearly, each definition right/wrong). The code below turns those counts
// into the score, with fixed weights, so the same interview always gets the same score.
const WEIGHTS = { civics: 35, n400: 35, reading: 10, writing: 10, definitions: 10 };
const LABELS = {
  civics: { en: 'Civics', es: 'Cívica' }, n400: { en: 'N-400 in English', es: 'N-400 en inglés' },
  reading: { en: 'Reading', es: 'Lectura' }, writing: { en: 'Writing', es: 'Escritura' }, definitions: { en: 'Definitions', es: 'Definiciones' }
};
function int(v) { const n = Math.round(Number(v)); return isFinite(n) && n > 0 ? n : 0; }

function scoreFrom(p, civicsServer, lang) {
  const parts = [];
  // Civics: the live officer's answers graded by our server win over the model's reading of the transcript.
  let civ = Array.isArray(p.civics) ? p.civics.filter(x => x && typeof x.correct === 'boolean') : [];
  const fromServer = Array.isArray(civicsServer) ? civicsServer.filter(x => x && typeof x.correct === 'boolean') : [];
  if (fromServer.length) {
    const byN = {}; fromServer.forEach(x => { byN[String(x.n)] = x; });   // the last grade of each question
    civ = Object.keys(byN).map(k => byN[k]);
  }
  if (civ.length) {
    const ok = civ.filter(x => x.correct).length, asked = civ.length;
    const pass = ok >= 6 ? true : (asked - ok > 4 ? false : null);   // USCIS: 6 right out of up to 10
    parts.push({ key: 'civics', pct: ok / asked, value: ok + '/' + asked, pass });
  }
  const n4 = p.n400 || {};
  const asked4 = int(n4.asked), clear4 = Math.min(int(n4.clear), asked4);
  if (asked4) parts.push({ key: 'n400', pct: clear4 / asked4, value: clear4 + '/' + asked4, pass: clear4 / asked4 >= 0.8 });
  ['reading', 'writing'].forEach(k => {
    if (p[k] === 'pass' || p[k] === 'fail') parts.push({ key: k, pct: p[k] === 'pass' ? 1 : 0, value: p[k] === 'pass' ? (lang === 'es' ? 'Aprobó' : 'Passed') : (lang === 'es' ? 'No aprobó' : 'Not passed'), pass: p[k] === 'pass' });
  });
  const defs = Array.isArray(p.definitions) ? p.definitions.filter(x => x && typeof x.correct === 'boolean') : [];
  if (defs.length) { const ok = defs.filter(x => x.correct).length; parts.push({ key: 'definitions', pct: ok / defs.length, value: ok + '/' + defs.length, pass: ok === defs.length }); }

  const wsum = parts.reduce((a, x) => a + WEIGHTS[x.key], 0);
  const score = wsum ? Math.round(100 * parts.reduce((a, x) => a + WEIGHTS[x.key] * x.pct, 0) / wsum) : 0;
  const failed = parts.some(x => (x.key === 'civics' || x.key === 'reading' || x.key === 'writing') && x.pass === false);
  const verdict = !parts.length ? 'practice' : (score >= 85 && !failed) ? 'ready' : (score < 60 || failed) ? 'practice' : 'almost';
  const sections = parts.map(x => ({ key: x.key, label: LABELS[x.key][lang], value: x.value, pass: x.pass }));
  return { score, verdict, sections };
}

// Cap how much transcript we send — keeps cost bounded on very long interviews.
const MAX_TRANSCRIPT_MESSAGES = 80;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server is missing OPENAI_API_KEY.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const history = Array.isArray(body.history) ? body.history : [];
    const lang = (body.lang === 'es') ? 'es' : 'en';
    const mode = ['full_interview', 'n400', 'live'].includes(body.mode) ? body.mode : 'full_interview';

    const userTurns = history.filter(function (m) { return m && m.role === 'user'; }).length;

    // Not enough to grade — return a safe, honest fallback instead of erroring out.
    if (userTurns === 0) {
      return res.status(200).json({
        report: {
          verdict: 'practice',
          score: 0,
          strengths: [],
          improvements: lang === 'es'
            ? ['Completa una entrevista de práctica para recibir tu evaluación.']
            : ['Complete a practice interview to receive your evaluation.'],
          note: ''
        }
      });
    }

    const transcript = history
      .slice(-MAX_TRANSCRIPT_MESSAGES)
      .filter(function (m) { return m && (m.role === 'user' || m.role === 'assistant') && m.content; })
      .map(function (m) {
        const speaker = m.role === 'assistant' ? 'OFFICER' : 'APPLICANT';
        return speaker + ': ' + String(m.content).replace(/\[\[[^\]]*\]\]/g, '').trim();
      })
      .join('\n');

    const modeContext = {
      full_interview: lang === 'es'
        ? 'una entrevista completa de práctica de naturalización (juramento, preguntas del N-400, examen de educación cívica e inglés)'
        : 'a full mock naturalization interview (oath, N-400 questions, civics test, and English test)',
      n400: lang === 'es'
        ? 'una práctica enfocada únicamente en las preguntas de la solicitud N-400'
        : 'a focused practice of only the N-400 application questions',
      live: lang === 'es'
        ? 'una entrevista de práctica en vivo por voz con un oficial de USCIS simulado'
        : 'a live voice-based mock interview with a simulated USCIS officer'
    }[mode];

    const languageInstruction = lang === 'es'
      ? 'Escribe todo el contenido de texto (strengths, improvements, note) en español.'
      : 'Write all text content (strengths, improvements, note) in English.';

    const systemPrompt = `You are an experienced USCIS naturalization interview coach reviewing a transcript of ${modeContext}.

Your job is to MARK what happened, accurately and strictly, based ONLY on the transcript. Do not give an overall score.

Return STRICT JSON ONLY (no markdown, no commentary) with exactly this shape:
{
  "civics": [ { "question": "<civics question asked>", "answer": "<what the applicant said>", "correct": true | false } ],
  "reading": "pass" | "fail" | "not_tested",
  "writing": "pass" | "fail" | "not_tested",
  "n400": { "asked": <number of N-400 / personal-information questions the officer asked>, "clear": <how many of those the applicant answered clearly, in understandable English, actually answering what was asked> },
  "definitions": [ { "term": "<word the officer asked to define>", "correct": true | false } ],
  "strengths": [<up to 3 short strings>],
  "improvements": [<up to 3 short strings>],
  "note": "<one short encouraging sentence>"
}

Rules:
- civics: one entry per civics question the applicant answered. "correct" is true ONLY if the answer matches an official USCIS accepted answer for THAT question. An answer that belongs to a different question is wrong (e.g. "the Constitution" for "Name one branch or part of the government"). Use [] if there was no civics test.
- reading / writing: "pass" if they read (or wrote) at least one of the sentences correctly, "fail" if they were tested and did not, "not_tested" otherwise.
- n400: count only questions about the applicant and their application (name, address, travel, work, family, "Have you ever…", oath questions). Answers like "I don't understand", silence, or an answer to a different question are NOT clear. Use 0 and 0 if there were none.
- definitions: only if the officer asked the applicant to explain words; otherwise [].
- strengths / improvements: short (under ~15 words), concrete, about what actually happened — e.g. which civics questions to study.
- ${languageInstruction}
- Output ONLY the JSON object.`;

    const out = await chat({
      json: true, temperature: 0, maxTokens: 1200,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: 'TRANSCRIPT:\n' + transcript }
      ]
    });
    if (!out.ok) {
      return res.status(502).json({ error: 'The report service had a problem. Please try again.' });
    }
    const raw = out.text || '{}';

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      console.error('Report JSON parse failed:', raw);
      return res.status(502).json({ error: 'Could not generate the report. Please try again.' });
    }

    const counted = scoreFrom(parsed, mode === 'live' ? body.civicsResults : null, lang);
    const verdict = counted.verdict;
    const score = counted.score;
    const strengths = Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3).map(String) : [];
    const improvements = Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 3).map(String) : [];
    const note = typeof parsed.note === 'string' ? parsed.note.slice(0, 300) : '';

    return res.status(200).json({
      report: { verdict, score, sections: counted.sections, strengths, improvements, note }
    });
  } catch (err) {
    console.error('report.js error:', err);
    return res.status(500).json({ error: 'Something went wrong generating the report.' });
  }
};

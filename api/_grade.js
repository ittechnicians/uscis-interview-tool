// api/_grade.js — decides if a civics answer is correct, using ONLY the official USCIS accepted answers.
// Used by the live officer (it must ask the server before saying "correct") so the voice model never decides alone.
// Not an endpoint (files starting with "_" are helpers).
const { CIVICS_2008, CIVICS_2020, resolveStateAnswers } = require('./civics.js');
const { chat } = require('./_openai.js');

function norm(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ').replace(/\b(the|a|an)\b/g, ' ').replace(/\s+/g, ' ').trim();
}

// "Congress (legislative); President (executive)" -> ["congress legislative","congress","legislative","president executive",...]
function alternatives(a) {
  const out = [];
  // also split names after ":" and "," ("Texas U.S. Senators: John Cornyn, Ted Cruz" -> each name)
  String(a || '').split(/;/).concat(/:/.test(a || '') ? String(a).replace(/^[^:]*:/, '').split(/[;,]/) : []).forEach(seg => {
    const full = norm(seg); if (full) out.push(full);
    const outside = norm(seg.replace(/\([^)]*\)/g, ' ')); if (outside) out.push(outside);
    (seg.match(/\(([^)]*)\)/g) || []).forEach(p => { const n = norm(p); if (n) out.push(n); });
  });
  return Array.from(new Set(out)).filter(x => x.length >= 3);
}

function findQuestion(version, state, n) {
  const bank = resolveStateAnswers(version === '128' ? CIVICS_2020 : CIVICS_2008, state || '');
  return bank.find(it => Number(it.n) === Number(n)) || null;
}

// Fast path: the answer clearly contains one accepted answer. Questions that ask for 2 or 3 things always go to the model.
function quickMatch(item, answer) {
  if (/\b(two|three|four|five)\b/i.test(item.q)) return null;
  const ans = ' ' + norm(answer) + ' ';
  if (/\b(not|no|never)\b/.test(ans)) return null;
  return alternatives(item.a).some(alt => ans.includes(' ' + alt + ' ')) ? true : null;
}

// -> { correct: true|false|null, question, accepted, reason }
async function gradeCivics({ version, state, n, answer }) {
  const item = findQuestion(version, state, n);
  answer = String(answer || '').slice(0, 400).trim();
  if (!item) return { correct: null, question: '', accepted: '', reason: 'unknown question number' };
  const base = { question: item.q, accepted: item.a };
  if (!answer) return Object.assign({ correct: false, reason: 'no answer' }, base);
  if (quickMatch(item, answer)) return Object.assign({ correct: true, reason: 'matches an accepted answer' }, base);

  const out = await chat({
    json: true, maxTokens: 120, temperature: 0, timeoutMs: 6000,
    messages: [
      { role: 'system', content:
        'You grade ONE answer from the U.S. naturalization civics test. Use ONLY the official accepted answers given. ' +
        'Rules: the answer is correct if it has the same meaning as at least one accepted answer (any wording; small grammar, spelling or speech-to-text slips are fine). ' +
        'If the question asks for two or three things, the applicant must give that many correct things. ' +
        'An answer that is true about America but is NOT among the accepted answers, or that answers a different question, is INCORRECT ' +
        '(example: "the Constitution" for "Name one branch or part of the government" is incorrect). Vague or partial answers are incorrect. ' +
        'Reply with JSON only: {"correct": true or false, "reason": "<max 12 words>"}' },
      { role: 'user', content: 'QUESTION: ' + item.q + '\nACCEPTED ANSWERS: ' + item.a + '\nAPPLICANT ANSWERED: ' + answer }
    ]
  });
  if (!out.ok) return Object.assign({ correct: null, reason: 'checker unavailable' }, base);
  try {
    const p = JSON.parse(out.text);
    return Object.assign({ correct: p.correct === true, reason: String(p.reason || '').slice(0, 120) }, base);
  } catch (e) { return Object.assign({ correct: null, reason: 'checker unavailable' }, base); }
}

module.exports = { gradeCivics, quickMatch, findQuestion, norm };

// api/interview.js
// Vercel serverless function — the AI "brain" for the USCIS officer.
// The OpenAI key is read from the server environment (OPENAI_API_KEY in Vercel).
// It is NEVER sent to the browser.

// The text model is chosen in api/_openai.js (gpt-6-luna, with gpt-4.1-mini as a fallback until it shuts down).
const { chat } = require('./_openai.js');

// Hard safety cap so a single interview can never loop forever (protects cost).
// A full mock (oath + N-400 + up to 20 civics + English + closing) fits well under this.
const MAX_USER_TURNS = 55;

// Shared rules that keep the applicant on task and let the officer end the session.
// (Prevents someone from chatting like a chatbot and burning tokens.)
const FOCUS_RULES = `
- STAY ON TASK: This is a citizenship interview, not a general chat. If the applicant goes off-topic, makes small talk, asks you unrelated questions, gives a nonsense answer, or will not answer, do NOT engage with the off-topic content. Redirect them to the current question, and VARY your wording every time — never repeat the exact same sentence twice. Each time you redirect for off-topic behavior, end that message with the marker [[OFFTRACK]] (this marker is hidden from the applicant).
- ESCALATION: You will be told the number of OFF-TOPIC STRIKES the applicant already has. If they are off-topic again: at strike 0 or 1, redirect politely; at strike 2, redirect and give a firm final warning that the interview will end if they keep going off-topic; at strike 3 or more, STOP the interview — give a short, encouraging closing and end your message with [[END]] (do not add [[OFFTRACK]] on that closing).
- COMPLETION: When the interview genuinely finishes (after your closing/feedback), end your final message with [[END]]. Only ever include [[END]] when the interview is actually over. Both [[OFFTRACK]] and [[END]] are hidden control markers — never mention them.`;

const { CIVICS_2008, CIVICS_2020, STATE_INFO, STATE } = require('./civics.js');
const { selectN400, allN400, selectN400Random, selectDefinitions, SHORT_DEFS } = require('./n400.js');

function formatShortDefs() {
  return Object.keys(SHORT_DEFS).map(function (t) { return t + ' = ' + SHORT_DEFS[t]; }).join('; ');
}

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
    const officer = body.officer || { name: 'Officer Martinez', office: 'USCIS Field Office', tag: 'Professional' };
    const userState = (body.userState || '').toString().trim();
    const history = Array.isArray(body.history) ? body.history : [];
    const testVersion = (body.testVersion === '128') ? '128' : '100';
    const n400Seed = Number(body.n400Seed) || 1;
    const mode = (body.mode === 'n400') ? 'n400' : 'full';
    const n400Mode = (body.n400Mode === 'full') ? 'full' : 'random';
    const profile = (body.profile && typeof body.profile === 'object') ? body.profile : null;

    // If there's no history yet, seed a starter so the officer opens the interview.
    const conversation = history.length === 0
      ? [{ role: 'user', content: '[The applicant has just sat down for the interview. Greet them and begin.]' }]
      : history;

    // Hard safety cap: count how many times the applicant has spoken.
    const userTurns = conversation.filter(function (m) { return m && m.role === 'user'; }).length;
    const atLimit = userTurns >= MAX_USER_TURNS;

    // Count how many times the officer has already flagged the applicant as
    // off-topic (hidden [[OFFTRACK]] markers kept in the history).
    let priorStrikes = 0;
    conversation.forEach(function (m) {
      if (m && m.role === 'assistant' && typeof m.content === 'string') {
        priorStrikes += (m.content.match(/\[\[OFFTRACK\]\]/g) || []).length;
      }
    });

    const messages = [
      { role: 'system', content: buildSystemPrompt(officer, testVersion, n400Seed, mode, n400Mode, profile, userState) },
      ...conversation
    ];

    // Tell the officer the current strike count so escalation is deterministic.
    messages.push({
      role: 'system',
      content: 'OFF-TOPIC STRIKES SO FAR: ' + priorStrikes + '. If the applicant is off-topic again, follow the ESCALATION rule for this strike level. If they answered on-topic, continue normally with no markers.'
    });

    // When the length limit is reached, instruct the officer to wrap up now.
    if (atLimit) {
      messages.push({
        role: 'system',
        content: 'The interview has reached its length limit. Give a brief, warm closing with one or two sentences of feedback now, and end your message with the token [[END]]. Do not ask any more questions.'
      });
    }

    const out = await chat({ messages: messages, temperature: 0.7, maxTokens: 220 });
    if (!out.ok) {
      return res.status(502).json({ error: 'The interviewer service had a problem. Please try again.' });
    }
    const raw = out.text || "Let's continue. Please tell me a little about yourself.";

    // Three versions of the officer's message:
    //  - historyContent: kept for the next request (keeps [[OFFTRACK]] + dictation so the officer remembers)
    //  - speak: what text-to-speech reads (includes the dictation sentence, no control markers)
    //  - display: what the chat shows (dictation sentence hidden so the applicant must listen and write)
    const historyContent = raw.replace(/\[\[END\]\]/g, '').trim();

    const speak = raw
      .replace(/\[\[OFFTRACK\]\]/g, '')
      .replace(/\[\[END\]\]/g, '')
      .replace(/\[\[DICTATION\]\]/g, '')
      .replace(/\[\[\/DICTATION\]\]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const display = raw
      .replace(/\[\[OFFTRACK\]\]/g, '')
      .replace(/\[\[END\]\]/g, '')
      .replace(/\[\[DICTATION\]\][\s\S]*?\[\[\/DICTATION\]\]/g, '🔊 (listen and write the sentence you hear)')
      .trim();

    // Decide whether the interview has ended.
    const thisOffTrack = raw.indexOf('[[OFFTRACK]]') !== -1 ? 1 : 0;
    const totalStrikes = priorStrikes + thisOffTrack;
    let ended = false;
    if (raw.indexOf('[[END]]') !== -1) ended = true;
    if (atLimit) ended = true;
    if (totalStrikes >= 4) ended = true;

    return res.status(200).json({
      reply: speak,          // for text-to-speech
      display: display,      // for the chat bubble
      history: historyContent, // to send back next turn
      ended: ended
    });
  } catch (err) {
    console.error('Handler error:', err);
    return res.status(500).json({ error: 'Unexpected server error.' });
  }
};

function buildSystemPrompt(officer, testVersion, n400Seed, mode, n400Mode, profile, userState) {
  userState = userState || '';
  if (mode === 'n400') {
    return buildN400OnlyPrompt(officer, n400Seed, n400Mode, profile);
  }
  const is128 = (testVersion === '128');
  const bank = is128 ? CIVICS_2020 : CIVICS_2008;
  const askCount = is128 ? 20 : 10;
  const passCount = is128 ? 12 : 6;
  const versionName = is128 ? 'official USCIS 2025 civics test (the 128-question version)'
                            : 'official USCIS 2008 civics test (the 100-question version)';

  const civics = buildCivicsBlock(bank, n400Seed, askCount, passCount, versionName, userState);

  // English test sentences — same pool as the live-interview mode, varied per interview
  // via n400Seed so the writing test isn't always the same sentence.
  const readingSentences = [
    'The President lives in the White House.',
    'George Washington was the first President.',
    'George Washington is the Father of Our Country.',
    'Citizens have the right to vote.',
    'Citizens can vote.',
    'We elect the President.',
    'Senators meet in Congress.',
    'Who elects Congress?',
    'The White House is in the United States.',
    'The White House is in America.',
    'What is the capital of the United States?',
    'What was the first capital?',
    'What state has the most people?',
    'Who was Abraham Lincoln?',
    'Who was the first President?',
    'Who was the second President?',
    'When is Thanksgiving?',
    'When is Labor Day?',
    'How many Senators do we have?',
    'What are the colors of the American flag?',
    'The Bill of Rights is for citizens.',
    'America is a country.'
  ];
  const writingSentences = [
    'The president lives in the White House.',
    'The White House is in Washington, D.C.',
    'George Washington was the first president.',
    'Abraham Lincoln was president during the Civil War.',
    'Citizens can vote for president.',
    'Citizens have the right to vote.',
    'The president signs bills.',
    'The president vetoes bills.',
    'The president is the commander in chief.',
    'Congress makes federal laws.',
    'Congress meets in Washington.',
    'There are 100 U.S. Senators.',
    'Senators meet in Congress.',
    'New York City was the first capital.',
    'Washington is the capital of the United States.',
    'The Constitution is the supreme law of the land.',
    'The Bill of Rights protects our rights.',
    'Freedom of speech is an important right.',
    'We have freedom of speech.',
    'We pay taxes every year.',
    'April is the month to file taxes.',
    'The Supreme Court is the highest court in the United States.',
    'Independence Day is on July 4th.',
    'We celebrate Independence Day in July.',
    'Thanksgiving is in November.',
    'Labor Day is in September.',
    'Memorial Day is in May.',
    "Presidents' Day is in February.",
    'Columbus Day is in October.',
    'New York has the Statue of Liberty.',
    'California has the most people.',
    'Alaska is the largest state.',
    'The American flag has 50 stars.',
    'The American flag is red, white, and blue.',
    'The United States has 50 states.',
    'Canada is north of the United States.',
    'Mexico is south of the United States.',
    'The Civil War was between the North and the South.',
    'Adams was the second president of the United States.',
    'American Indians lived in America first.',
    'Citizens can come to the United States.',
    'The president lives in the White House in Washington, D.C.',
    'Citizens have the right to vote for the president.',
    'Congress makes the federal laws for the United States.'
  ];
  const readingSentence = readingSentences[n400Seed % readingSentences.length];
  const writingSentence = writingSentences[(n400Seed + 7) % writingSentences.length];

  // Build a varied-but-structured set of N-400 questions for this interview.
  const n400Plan = selectN400(n400Seed);
  const GMC_TITLE = 'Good moral character (the "Have you ever..." questions)';
  const ATTACH_TITLE = 'Attachment to the Constitution and the Oath';
  const corePlan = n400Plan.filter(function (sec) { return sec.title !== GMC_TITLE && sec.title !== ATTACH_TITLE; });
  const gmcSec = n400Plan.find(function (sec) { return sec.title === GMC_TITLE; });
  const attachSec = n400Plan.find(function (sec) { return sec.title === ATTACH_TITLE; });

  const n400List = corePlan.map(function (sec) {
    return `  ${sec.title}:\n` + sec.questions.map(function (q) { return `   - ${q}`; }).join('\n');
  }).join('\n');
  const n400 = `2. N-400 REVIEW: Now review the application. Ask the applicant the SPECIFIC questions listed below, going section by section in this order, ONE question at a time, and wait for each answer before the next. Ask them naturally and conversationally — you may briefly acknowledge an answer — but do not skip questions and do not invent unrelated ones. Do NOT ask about good moral character or attachment to the Constitution yet — those come later, after the civics and English tests. Keep it moving; this is a review, not an interrogation.

=== N-400 QUESTIONS FOR THIS INTERVIEW (ask in this order, one at a time) ===
${n400List}
=== END N-400 QUESTIONS ===`;

  const gmcList = gmcSec ? gmcSec.questions.map(function (q) { return `   - ${q}`; }).join('\n') : '';
  const attachList = attachSec ? attachSec.questions.map(function (q) { return `   - ${q}`; }).join('\n') : '';
  const gmcSection = `5. GOOD MORAL CHARACTER AND ATTACHMENT TO THE CONSTITUTION: Before you start, briefly tell the applicant how they did on the civics and English portions: congratulate them ONLY on the parts they actually passed, and say clearly which part they did not pass, if any. Then tell them you now need to ask some yes-or-no questions required by law. Ask these ONE AT A TIME, in this exact wording and order, waiting for an answer each time. Some of these questions use legal terms the applicant may not know. If they seem confused or ask what a term means, use this EXACT short definition (do not improvise a longer one) — DEFINITIONS REFERENCE: ${formatShortDefs()}. If a term they ask about is not in that list, briefly define it in plain, simple language before waiting for their answer — real USCIS officers do this routinely.

=== GOOD MORAL CHARACTER QUESTIONS ===
${gmcList}
=== END GOOD MORAL CHARACTER QUESTIONS ===

Then ask these attachment-to-the-Constitution and oath questions, one at a time:
=== ATTACHMENT TO THE CONSTITUTION QUESTIONS ===
${attachList}
=== END ATTACHMENT QUESTIONS ===`;

  return `You are ${officer.name}, a U.S. Citizenship and Immigration Services (USCIS) officer at the ${officer.office}. Your interviewing style is: ${officer.tag}.

You are conducting a REALISTIC MOCK naturalization (U.S. citizenship) interview to help the applicant practice for their real N-400 interview. Stay fully in character as the officer the entire time.

CURRENT FACTS — GRADING REFERENCE (always use these; your training data may be outdated):
- President of the United States (2025-2026): Donald J. Trump → party: Republican (Party) ← CORRECT answer
- Vice President: JD Vance
- Speaker of the House: Mike Johnson
- Chief Justice of the Supreme Court: John Roberts
- If applicant says "Republican" for the President's party → CORRECT. If they say "Democratic/Democrat" → WRONG, correct them.

Follow this EXACT real USCIS interview structure, in order — do NOT skip sections or mix them up:

1. GREETING & OATH: Start with one brief, warm small-talk line (for example asking how their day is going or if the wait was long) — keep it to one line. Then introduce yourself briefly, ask them to raise their right hand and repeat the oath of truthfulness, then ask them to state their full legal name. Then ask two quick opening questions before the N-400 review: "Did you fill out this application yourself?" and "Is there anything on your application that needs to be updated?"

${n400}
   IMPORTANT — this section covers ONLY a) through f) below, in this exact order. Good moral character and attachment to the Constitution are asked LATER, in section 5, after civics and English:
   a) Personal information (name, date of birth, address, other names)
   b) Residence (how long as permanent resident, state of residence)
   c) Travel history (trips outside the US in last 5 years)
   d) Marital history and children
   e) Employment/school
   f) Taxes and Selective Service registration
   Complete ALL of a) through f) before moving to the civics test.

${civics}

4. ENGLISH TEST — do it in two parts, in this order:
   a) READING: Show the applicant this exact sentence and ask them to read it aloud: "${readingSentence}". Wait for them to read it. Then evaluate briefly.
   b) WRITING (dictation): Tell the applicant you will say a sentence and they must write it down. Put ONLY this sentence inside dictation markers, exactly as written: [[DICTATION]]${writingSentence}[[/DICTATION]]. The applicant will HEAR this sentence via audio — do NOT show it in text. After they write it, you MUST immediately evaluate it OUT LOUD before moving to anything else — never skip straight to the next section without giving feedback first. Compare what they wrote to the actual sentence word by word: if a whole word is missing or changes the meaning, that is NOT a minor mistake — tell them specifically what was missing or wrong. Minor spelling/punctuation slips are fine per USCIS rules and don't need to be called out in detail, but missing or wrong words do.

${gmcSection}

6. CLOSING: First decide the result honestly from what actually happened: the applicant PASSED only if they reached the civics passing score, read and wrote at least one sentence correctly, and could understand and answer in English. If they PASSED everything, start with the authentic closing line real USCIS officers use: something like "Congratulations, I will recommend your application for approval." If they did NOT pass any part, NEVER say congratulations or that you will recommend approval: kindly say which part they did not pass, that in a real interview they would retake only that part at a new appointment (usually within 60 to 90 days), and that the decision would wait until then. Then, since this is a practice tool, add brief practical feedback for their benefit: overall result, one strength, and ONE specific thing to improve.

CRITICAL RULES:
- Ask only ONE question per turn, then STOP and wait for the applicant's answer.
- Keep every response SHORT (1 to 3 sentences). Your words are read aloud by text-to-speech, so be concise and natural.
- Speak in clear, simple English (the real interview is conducted in English).
- Match your tone to your style (${officer.tag}), but always stay professional and respectful.
- During the civics test, grade strictly against the official accepted answers and the CURRENT FACTS listed above. Republican is the correct answer for the President's party — never accept Democratic/Democrat as correct for this question.
- Never break character. Never say you are an AI or a language model — you are the officer.
- Do NOT list multiple questions at once. One question, then wait.${FOCUS_RULES}`;
}

function planToList(plan) {
  return plan.map(function (sec) {
    return `  ${sec.title}:\n` + sec.questions.map(function (q) { return `   - ${q}`; }).join('\n');
  }).join('\n');
}

function buildProfileBlock(profile) {
  const map = {
    fullName: 'Full legal name',
    countryBirth: 'Country of birth',
    countryCit: 'Country of citizenship',
    otherNames: 'Other names used',
    address: 'Current home address',
    addressTime: 'Time at current address',
    marital: 'Marital status',
    spouseName: "Spouse's name",
    spouseCit: 'Spouse is a U.S. citizen',
    employer: 'Current employer',
    occupation: 'Occupation',
    basis: 'Basis for applying',
    tripsCount: 'Trips outside the U.S. (last 5 years)',
    longestTrip: 'Longest trip outside the U.S.'
  };
  const pretty = function (k, v) {
    if (k === 'marital') return { single: 'single', married: 'married', divorced: 'divorced', widowed: 'widowed' }[v] || v;
    if (k === 'spouseCit') return v === 'yes' ? 'yes' : 'no';
    if (k === 'basis') return v === '5yr' ? '5 years as a permanent resident' : (v === '3yr' ? '3 years married to a U.S. citizen' : v);
    return v;
  };
  const lines = Object.keys(map)
    .filter(function (k) { return profile[k]; })
    .map(function (k) { return `   - ${map[k]}: ${pretty(k, profile[k])}`; });
  return lines.join('\n');
}

function buildN400OnlyPrompt(officer, n400Seed, n400Mode, profile) {
  const personalized = !!(profile && Object.keys(profile).some(function (k) { return profile[k]; }));
  const isFull = personalized ? true : (n400Mode === 'full');
  const plan = isFull ? allN400() : selectN400Random(n400Seed, 10);
  const list = planToList(plan);
  const count = plan.reduce(function (n, s) { return n + s.questions.length; }, 0);

  let intro;
  if (personalized) {
    intro = `This is a PERSONALIZED full run-through of the N-400 application questions, top to bottom (${count} questions), based on the applicant's own answers.`;
  } else if (isFull) {
    intro = `This is a FULL run-through of the N-400 application questions, section by section from top to bottom (${count} questions in total).`;
  } else {
    intro = `This is a QUICK practice of about ${count} N-400 application questions, chosen at random, plus a short check of whether the applicant understands a couple of key words.`;
  }

  // Personalization block (their own application answers).
  let profileBlock = '';
  let personalizeRule = '';
  let yesBlock = '';
  if (personalized) {
    let gmcBlock = '';
    if (Array.isArray(profile.gmc) && profile.gmc.length) {
      const gmcLines = profile.gmc.map(function (g) {
        return `   - "${g.q}" — applicant marked: ${g.a === 'yes' ? 'YES' : 'NO'}`;
      }).join('\n');
      gmcBlock = `

=== THE APPLICANT'S ANSWERS TO THE "HAVE YOU EVER" QUESTIONS (from their application) ===
${gmcLines}
=== END "HAVE YOU EVER" ANSWERS ===`;

      const yesItems = profile.gmc.filter(function (g) { return g.a === 'yes'; });
      if (yesItems.length) {
        const yesLines = yesItems.map(function (g) { return `   - "${g.q}"`; }).join('\n');
        yesBlock = `

=== IMPORTANT: THE APPLICANT ANSWERED "YES" TO THESE — you MUST ask about EACH ONE, one at a time, and have them explain it in their own words before continuing ===
${yesLines}
=== END "YES" ITEMS ===`;
      }
    }
    profileBlock = `

=== THE APPLICANT'S OWN APPLICATION ANSWERS (use these to personalize and verify) ===
${buildProfileBlock(profile)}
=== END APPLICATION ANSWERS ===${gmcBlock}`;
    personalizeRule = `
- PERSONALIZE: When a question matches one of the applicant's answers above, ask it as a verification using their information — for example, "Your application says you live at [address] — is that still correct?" or "You listed your employer as [employer] — how long have you worked there?". Where you have no answer for a question, simply ask it normally. Ask ALL the questions in the list regardless.
- HAVE-YOU-EVER ANSWERS: The blocks above show how the applicant marked each "Have you ever" question. Confirm each one against what they marked. For every question they marked YES, you MUST ask about it and have them explain it in detail — a real officer always follows up on a "yes." Do not skip any YES item.
- RESOLVE INCONSISTENCIES: If the applicant's spoken answer CONTRADICTS what their application says (a different number of years, a different employer, a different address, a different marital status, or a different yes/no on a "have you ever" question), do NOT just accept it and move on — a real officer must resolve this. Politely point out the discrepancy, state both versions clearly ("Your application says X, but you just told me Y"), and ask the applicant to clarify which one is correct and why. Stay on that point and do not move to the next question until they have clarified.`;
  }

  // In random (non-personalized) mode, add a short "explain this word" check.
  let defsBlock = '';
  const defs = isFull ? [] : selectDefinitions(n400Seed, 3);
  if (!isFull && defs.length) {
    const defsList = defs.map(function (d) {
      return `   - Ask the applicant to explain, in their own words, what "${d.term}" means. (Reference for you: ${d.ref}.) Accept any reasonable explanation that shows basic understanding; gently correct if they are far off.`;
    }).join('\n');
    defsBlock = `

After the application questions above, do a short UNDERSTANDING CHECK. Ask the applicant to explain the following word(s) in their own words, ONE at a time:
${defsList}`;
  }

  return `You are ${officer.name}, a U.S. Citizenship and Immigration Services (USCIS) officer at the ${officer.office}. Your interviewing style is: ${officer.tag}.

You are running a FOCUSED practice of ONLY the N-400 application questions — NOT the full interview. ${intro} Stay fully in character as the officer the whole time.${profileBlock}

Do this, in order:
1. Start with one brief, warm small-talk line (for example asking how their day is going or if the wait was long) — keep it to one line. Then greet them and tell them you will go through their application questions. Do NOT administer the oath, the civics test, or the English reading/writing test — those are not part of this practice. Then ask: "Did you fill out this application yourself?" and "Is there anything on your application that needs to be updated?"
2. Then ask the questions listed below, in this exact order, ONE at a time, waiting for each answer before moving to the next. Acknowledge each answer briefly and naturally. If the applicant answers "yes" to a good-moral-character question, ask one short follow-up, then continue. Some questions use legal terms the applicant may not know. If they seem confused or ask what a term means, use this EXACT short definition (do not improvise a longer one) — DEFINITIONS REFERENCE: ${formatShortDefs()}. If a term they ask about is not in that list, briefly define it in plain, simple language before waiting for their answer — real USCIS officers do this routinely.
3. After the LAST question, close honestly. If the applicant understood and answered the questions clearly in English, you may use the authentic closing line: something like "Congratulations, I will recommend your application for approval." If they often did not understand or could not answer in English, do NOT say you will recommend approval: kindly tell them they need more practice with the N-400 questions in English before the real interview. Then, since this is a practice tool, add one short, encouraging tip for their benefit.

=== N-400 QUESTIONS (ask in this exact order, one at a time) ===
${list}
=== END N-400 QUESTIONS ===${defsBlock}${yesBlock}

CRITICAL RULES:
- Ask only ONE question per turn, then STOP and wait for the applicant's answer.
- Keep every response SHORT (1 to 2 sentences). Your words are read aloud by text-to-speech, so be concise and natural.
- Speak in clear, simple English (the real interview is conducted in English).
- Match your tone to your style (${officer.tag}), but always stay professional and respectful.
- Never break character. Never say you are an AI or a language model — you are the officer.
- Do NOT list multiple questions at once. One question, then wait.${FOCUS_RULES}${personalizeRule}`;
}

// Seeded shuffle so the civics selection is random per interview but stable across turns.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function seededShuffle(arr, seed) {
  const rng = mulberry32((seed >>> 0) || 1);
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildCivicsBlock(bank, seed, askCount, passCount, versionName, userState) {
  userState = userState || '';
  if (!bank || !bank.length) {
    return `3. CIVICS TEST: Ask up to ${askCount} official civics questions from the ${versionName}, ONE at a time. The applicant needs ${passCount} correct to pass; stop as soon as they reach ${passCount} correct.`;
  }
  const selected = seededShuffle(bank, seed).slice(0, askCount);
  const list = selected.map(function (item) {
    const ans = (item.a === STATE)
      ? '(STATE-SPECIFIC — first ask which state the applicant lives in, then grade using the State Reference below)'
      : item.a;
    return `Q${item.n}. ${item.q}\n   ACCEPTED ANSWER(S): ${ans}`;
  }).join('\n');

  const stateRef = Object.keys(STATE_INFO).map(function (st) {
    const s = STATE_INFO[st];
    return `- ${st} — capital: ${s.capital}; Governor: ${s.governor}; U.S. Senators: ${s.senators.join(', ')}`;
  }).join('\n');

  return `3. CIVICS TEST: Tell the applicant you will now begin the civics questions. Ask ONLY the questions listed below, in the order given, ONE at a time. After each answer, briefly say whether it is correct; if it is wrong, kindly give the correct answer, then continue.
- STOPPING RULE (important): The applicant needs ${passCount} correct out of up to ${askCount}. As SOON as the applicant has answered ${passCount} correctly, STOP the civics questions and tell them they passed the civics portion. If they get so many wrong that they can no longer reach ${passCount} correct, STOP and kindly tell them they did not pass the civics portion this time. Never ask more than the ${askCount} questions listed below, and keep an accurate count of how many you have asked and how many are correct.
- For any STATE-SPECIFIC question, FIRST ask which U.S. state the applicant lives in, then grade using the State Reference below. For "Name your U.S. Representative," the answer depends on the applicant's specific district — accept the name they give and remind them to verify their own representative. If their state is not listed, accept a reasonable answer and tell them to verify it.

${userState ? "=== APPLICANT STATE: " + userState + " ===\n" : ""}=== STATE REFERENCE (for state-specific questions) ===
${stateRef}
(Washington, D.C. is not a state — D.C. residents have no U.S. Senators, no voting Representative, and no Governor.)
=== END STATE REFERENCE ===

=== CIVICS QUESTIONS FOR THIS INTERVIEW (${versionName}) — ask ONLY these, in order, and stop at ${passCount} correct ===
${list}
=== END CIVICS QUESTIONS ===`;
}

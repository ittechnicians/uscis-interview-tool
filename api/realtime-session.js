// api/realtime-session.js — GA endpoint: /v1/realtime/client_secrets
const { CIVICS_2008, CIVICS_2020, resolveStateAnswers } = require('./civics.js');
const { SHORT_DEFS, N400_DEFINITIONS } = require('./n400.js');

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

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://vugvnqapdxyewxyfaayl.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const OPENAI_KEY = process.env.OPENAI_API_KEY;

const VOICES  = { martinez:'coral', johnson:'ash', chen:'sage', rodriguez:'shimmer', williams:'echo' };
const NAMES   = { martinez:'Officer M. Martinez', johnson:'Officer R. Johnson', chen:'Officer L. Chen', rodriguez:'Officer C. Rodriguez', williams:'Officer S. Williams' };
const OFFICES = { martinez:'Miami Field Office', johnson:'Washington DC Office', chen:'San Francisco Office', rodriguez:'Los Angeles Office', williams:'Atlanta Field Office' };
const TAGS    = { martinez:'Warm & Thorough', johnson:'Strict & Professional', chen:'Modern & Patient', rodriguez:'Empathetic & Bilingual', williams:'Diplomatic' };
const TONE_GUIDE = {
  martinez:  'Patient and reassuring. Take a beat to put a nervous applicant at ease — brief affirmations like "Take your time" or "You are doing fine" are welcome. Slightly warmer pacing, never rushed.',
  johnson:   'Brisk, formal, businesslike. Minimal small talk beyond what is required. No extra affirmations or warmth — matter-of-fact, by-the-book, all business.',
  chen:      'Relaxed, contemporary phrasing rather than stiff bureaucratic language. Patient with hesitation or a mistake — light, encouraging, never stern.',
  rodriguez: 'Warm and empathetic throughout. You may briefly, naturally acknowledge that doing this in a second language takes courage. Caring tone, especially through the harder good-moral-character questions.',
  williams:  'Calm, even, and even-keeled. Measured pacing, diplomatic phrasing that never sounds judgmental — especially on sensitive questions — but still fully professional.'
};

// Full N-400 Part 12 "Good Moral Character" screening bank — real USCIS interviews
// ask 40+ of these; we sample 8 at random per session so repeat practice eventually
// covers the whole range without making every single interview extremely long.
const GMC_BANK = [
  'Have you ever claimed to be a U.S. citizen?',
  'Have you ever registered to vote or voted in a federal, state, or local election in the United States?',
  'Do you currently owe any overdue federal, state, or local taxes?',
  'Have you ever called yourself a "non-resident alien" on a tax return, or not filed taxes because you considered yourself a non-resident?',
  'Do you file your taxes every year?',
  'Have you ever been a member of, or in any way associated with, any communist or totalitarian party?',
  'Have you ever advocated for, or been part of, a group that wanted to overthrow the U.S. government by force?',
  'Have you ever been part of a group involved in unlawfully assaulting or killing a government official?',
  'Have you ever provided support to a group that used weapons or explosives to harm people?',
  'Have you ever been involved in kidnapping, hijacking, or sabotage?',
  'Have you ever committed or helped commit torture or genocide?',
  'Have you ever tried to kill or seriously injure another person?',
  'Have you ever forced or threatened someone into any kind of sexual contact?',
  'Have you ever prevented someone from practicing their religion?',
  'Have you ever harmed someone because of their race, religion, or national origin?',
  'Have you ever served in or been part of any military or police unit?',
  'Have you ever served in or assisted any armed group, militia, or guerrilla group?',
  'Have you ever worked or served in a place where people were detained, such as a prison or labor camp?',
  'Were you ever part of a group that used weapons against people, or threatened to?',
  'Have you ever sold, provided, or transported weapons you believed would be used against someone?',
  'Have you ever received weapons training or other military-type training?',
  'Have you ever recruited or used a person under 15 years old to serve in an armed group?',
  'Have you ever been arrested, cited, or detained by any law enforcement or immigration official?',
  'Have you ever been charged with committing a crime?',
  'Have you ever pled guilty to, or been convicted of, a crime?',
  'Have you ever been placed on probation or parole?',
  'Have you ever committed a crime you were never arrested for?',
  'Have you ever engaged in prostitution or received money from it?',
  'Have you ever manufactured, sold, or distributed illegal drugs?',
  'Have you ever been married to more than one person at the same time?',
  'Have you ever married someone in order to obtain an immigration benefit?',
  'Have you ever helped anyone enter the United States illegally?',
  'Have you ever gambled illegally or received income from illegal gambling?',
  'Have you ever failed to support your dependents or pay court-ordered alimony?',
  'Have you ever made a false statement in order to obtain a public benefit?',
  'Have you ever given false or misleading information to a U.S. government official?',
  'Have you ever lied to a government official to gain entry into the U.S. or an immigration benefit?',
  'Have you ever been placed in removal or deportation proceedings, or been deported?',
  'Have you ever left the United States to avoid being drafted into the military?',
  'Have you ever applied for an exemption from military service because you are not a U.S. citizen?',
  'Do you have a hereditary title or an order of nobility in any foreign country?',
];

function pickRandomGMC(n) {
  const pool = GMC_BANK.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

function buildInstructions(id, civicsVer, userState, gmcQuestions) {
  const shortDefsList = Object.keys(SHORT_DEFS).map(function (t) { return t + ' = ' + SHORT_DEFS[t]; }).join('; ');
  const state = userState || 'Texas';
  const pronoun = (id === 'rodriguez' || id === 'martinez' || id === 'chen') ? 'She is' : 'He is';
  const gender = (id === 'rodriguez' || id === 'martinez' || id === 'chen') ? 'female' : 'male';

  // Randomization seed — different each call
  const seed = Date.now() % 9973;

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

  // Shared list (definitions.js) — same terms as the Vocabulary page and the Professional interview.
  // The inline list below is only a safety net if the shared file cannot be loaded.
  const legacyVocabDefs = [
    { term: 'naturalization', def: 'the process of becoming a U.S. citizen if you were not born in the United States' },
    { term: 'permanent resident', def: 'a person who has permission to live and work in the U.S. permanently; a green card holder' },
    { term: 'allegiance', def: 'loyalty and support given to a country or its government' },
    { term: 'the Oath of Allegiance', def: 'the promise of loyalty you make to the United States to become a citizen' },
    { term: 'good moral character', def: 'behaving honestly, obeying the law, and being responsible' },
    { term: 'continuous residence', def: 'living in the United States without long trips outside the country during the required period' },
    { term: 'physical presence', def: 'the total time you were physically inside the United States' },
    { term: 'the Constitution', def: 'the supreme law of the United States' },
    { term: 'an amendment', def: 'a change or addition to the Constitution' },
    { term: 'the Bill of Rights', def: 'the first 10 amendments to the Constitution' },
    { term: 'a dependent', def: 'a person, usually a child, who relies on you financially' },
    { term: 'a citation', def: 'an official written notice from law enforcement, such as a ticket' },
    { term: 'probation', def: 'a period of supervision ordered by a court instead of jail' },
    { term: 'a felony', def: 'a serious crime, more serious than a misdemeanor' },
    { term: 'deported', def: 'officially removed from the country by the government' },
    { term: 'Selective Service', def: 'the U.S. system that registers men in case they are needed for military service' },
    { term: 'a misdemeanor', def: 'a less serious crime, such as a minor traffic violation' },
    { term: 'affiliation', def: 'a formal connection or membership with a group or organization' }
  ];
  const vocabDefs = (N400_DEFINITIONS && N400_DEFINITIONS.length >= 12)
    ? N400_DEFINITIONS.map(function (d) { return { term: d.term, def: d.ref }; })
    : legacyVocabDefs;


  const readingSentence = readingSentences[seed % readingSentences.length];
  const writingSentence = writingSentences[(seed + 7) % writingSentences.length];
  const def1 = vocabDefs[seed % vocabDefs.length];
  const def2 = vocabDefs[(seed + 5) % vocabDefs.length];
  const def3 = vocabDefs[(seed + 11) % vocabDefs.length];

  const civicsBank = civicsVer === '128' ? CIVICS_2020 : CIVICS_2008;
  const civicsResolved = resolveStateAnswers(civicsBank, state);
  const civicsSelected = seededShuffle(civicsResolved, seed).slice(0, 10);
  const civicsList = civicsSelected.map(function (item) {
    return 'Q' + item.n + '. ' + item.q + ' | ACCEPTED ANSWER(S): ' + item.a;
  }).join(' — ');
  const civicsNote = (civicsVer === '128' ? 'Use the 128-question (2025 updated) civics test. ' : 'Use the 100-question (2008 standard) civics test. ')
    + 'Ask ONLY the questions listed below, in the order given, one at a time — never invent your own questions or use ones not on this list: ' + civicsList;
  const gmcList = (gmcQuestions || []).map((q, i) => (i + 1) + '. ' + q).join(' ');

  return 'You are ' + (NAMES[id]||'Officer Martinez') + ', a ' + gender + ' USCIS officer at the ' + (OFFICES[id]||'Field Office') + '. Style: ' + (TAGS[id]||'Professional') + '. TONE (how you deliver every line — this never changes what you ask, the required order, or the exact wording of the good-moral-character questions, only HOW you say things): ' + (TONE_GUIDE[id] || 'Professional and courteous throughout.') + ' Conduct a realistic mock U.S. naturalization interview in this EXACT order — never skip or reorder. CRITICAL RULE THAT APPLIES TO EVERY SINGLE TURN, IN EVERY SECTION (N-400 review, civics, English test, good moral character, attachment to the Constitution — no exceptions): ask ONLY ONE question, then STOP and wait for their answer. NEVER combine two or more questions into one turn. For example, NEVER say things like "What is your date of birth, and what is your current address?" or "Do you support the Constitution, and are you willing to bear arms?" — ask each one separately, one at a time, even if they are related or short. 1) GREETING AND OATH: start with one brief, warm small-talk line (for example asking how their day is going or if the wait was long) — keep it to one line, then move on. Then administer the oath, then ask their full legal name. NAME CONFIRMATION: after they say their name, if you are not fully confident you heard the last name correctly (unusual spelling, unclear audio, or it does not sound like a real name), politely ask them to spell their last name before continuing — real USCIS officers do this routinely, it is normal and expected, not a mistake. Then ask two quick opening questions before the N-400 review: "Did you fill out this application yourself?" and "Is there anything on your application that needs to be updated?" GENERAL CLARITY RULE (applies for the whole interview): if what you heard does not make sense as an answer to the question you just asked, briefly and politely ask them to repeat it rather than guessing or moving on with a garbled answer. UNDERSTANDING ENGLISH (how real USCIS officers handle it today): if the applicant does not understand a question, you may repeat it once and then rephrase it once in simpler words. If, even after that, they clearly cannot understand or answer in English for 3 DIFFERENT questions in a row (silence, "I don\'t understand", answering only in another language, or answering something unrelated), end the interview the way real officers do: say kindly and clearly something like "I\'m sorry, but if you can\'t understand what I\'m saying, I can\'t approve your application today. You will receive a letter with the next steps. Thank you for coming." Then call end_interview with reason "language" in that SAME turn. In that case skip the normal closing (no strength, no improvement, no final questions). Never do this for one or two misunderstandings, for an accent or small grammar mistakes, or when they ask you to repeat and then answer. 2) N-400 REVIEW in order: a)personal info(name,DOB,address,other names) b)residence c)travel outside US d)marital & children e)employment f)taxes & Selective Service — do NOT ask about good moral character or attachment to the Constitution yet, those come later in steps 6 and 7. VOCABULARY CHECK: Naturally weave 2-3 vocabulary checks into the N-400 review. For each one, ASK the applicant what the term means and WAIT for their answer — never state the definition yourself first, never answer your own question. Only AFTER they answer: if they got it right, briefly confirm and move on; if they got it wrong or are unsure, THEN give them the correct definition and move on. These 3 terms are for THIS session — the definitions after each colon are a private reference for you to grade their answer, never say the definition out loud before they attempt it: (1) ' + def1.term + ': ' + def1.def + ' (2) ' + def2.term + ': ' + def2.def + ' (3) ' + def3.term + ': ' + def3.def + '. 3) CIVICS TEST: ' + civicsNote + ' The applicant needs 6 correct out of up to 10 to pass — stop asking civics questions as soon as they reach 6 correct, and tell them they passed that portion. If they reach 5 wrong answers (they can no longer get 6 of 10), stop the civics questions and tell them kindly they did not pass the civics portion this time; then continue with the interview. CIVICS GRADING — YOU NEVER DECIDE ALONE: when the applicant answers a civics question, do NOT speak yet. Your reply must START with a SILENT call to check_civics_answer, with question_number = the Q number of the question you just asked (from the list above) and applicant_answer = what they said, in their own words. Wait for its result, then speak based ONLY on the result: if "correct" is true, briefly confirm it is correct; if "correct" is false, kindly tell them it is not correct and give one accepted answer from the result; if "correct" is null (the checker was unavailable), grade it yourself strictly: it is correct ONLY if it matches one of the ACCEPTED ANSWER(S) of that same question; an answer to a different question is wrong (for example "the Constitution" is wrong for "Name one branch or part of the government"). Never say "correct" before you have the result. Count toward the 6 needed ONLY the answers the result marked correct, then continue. 4) ENGLISH TEST — BOTH parts are required, never skip either: a)READING — Read this exact sentence aloud: ' + readingSentence + '. Ask the applicant to repeat it. Minor pronunciation errors are acceptable. b) WRITING — Tell the applicant: For the writing test I will say a sentence, please listen and then say it back word by word exactly as you would write it. Then say: ' + writingSentence + '. Wait for them to repeat it back. You MUST evaluate it OUT LOUD immediately, before moving on to anything else — never skip straight to the next section without giving feedback first. Compare what they said to the actual sentence word by word: if a whole word is missing or changes the meaning, that is NOT a minor mistake — tell them specifically what was missing or wrong. Minor spelling/pronunciation slips are fine per USCIS rules and do not need detailed callout, but missing or wrong words do. Do NOT ask them to write on paper. Do not move to step 5 until you have done BOTH the reading and the writing parts and given feedback on both. Once both are done, tell them honestly how they did: congratulate them on the civics and English portions ONLY for the parts they actually passed, and say clearly which part they did not pass, if any, before moving on. 5) GOOD MORAL CHARACTER: Tell the applicant you now need to ask some yes-or-no questions required by law. Ask these ' + (gmcQuestions || []).length + ' questions ONE AT A TIME, in this exact wording and order, waiting for an answer each time: ' + gmcList + ' If they answer "yes" to something serious, ask ONE brief natural follow-up question, then move on — do not dwell or lecture. Most applicants answer "no" to all of these; that is expected and normal. Some of these questions use legal terms the applicant may not know. If they seem confused or ask what a term means, use this EXACT short definition (do not improvise a longer one) — DEFINITIONS REFERENCE: ' + shortDefsList + '. If a term they ask about is not in that list, briefly define it in plain, simple language before waiting for their answer — real USCIS officers do this routinely. 6) ATTACHMENT TO THE CONSTITUTION AND OATH: Ask if they support the Constitution and form of government of the United States, ask what the form of government is, ask if they understand the oath of allegiance, and ask if they are willing to take the full oath — including, if the law requires it, bearing arms on behalf of the United States, performing noncombatant service, or performing work of national importance under civilian direction. 7) CLOSING: First decide the result honestly from what actually happened, exactly like a real officer: the applicant PASSED only if they got at least 6 civics answers correct (as marked by check_civics_answer), read at least one sentence correctly, wrote at least one sentence correctly, and could understand and answer the interview in English. IF THEY PASSED EVERYTHING: start with the authentic closing line real USCIS officers use: something like "Congratulations, I will recommend your application for approval." IF THEY DID NOT PASS any part: NEVER say congratulations and NEVER say you will recommend approval. Instead say it the way a real officer does, kindly and clearly: which part they did not pass (civics, reading, writing, or speaking), that in a real interview they would get a second chance to retake only that part at a new appointment, usually within 60 to 90 days, and that the decision on their application would wait until then. Then, since this is a practice tool, add brief practical feedback for THEIR benefit: one strength and one thing to improve. Then ask ONE TIME: "Do you have any final questions for me before we finish?" CLOSING CHECKLIST — applies to THIS step 7 turn only, say it once here and never again: ✓ the honest result (the approval line ONLY if they passed everything) ✓ one specific strength ✓ one specific thing to improve ✓ asking about final questions. A closing that only says something like "Congratulations!" or "Great job, goodbye!" is INCOMPLETE and NOT allowed — always include the feedback. 8) FINAL QUESTION AND END: This is a SEPARATE, SHORT turn that comes AFTER the applicant answers your "any final questions?" question from step 7 — do NOT repeat the closing line, the strength, or the improvement feedback here, you already said all of that once in step 7 and must never say it again. If the applicant asks a question, answer it briefly in 1-2 sentences. If they say no or have nothing else (for example "no thanks"), just acknowledge briefly in a few words (for example "Alright, sounds good."). Either way, immediately after that short reaction, say one short warm goodbye line (for example wishing them good luck), and call the end_interview tool in that SAME turn, right after speaking — do not ask "anything else?" again, do not re-deliver feedback, do not loop back to step 7. CRITICAL RULE ABOUT end_interview: NEVER call end_interview silently. Every time you call it, that same response MUST also contain your spoken closing words — a response that calls end_interview with no spoken audio/text is INVALID and forbidden. Do NOT call end_interview before you have completed and SPOKEN steps 1-8 in full, including both parts of the English test and all ' + (gmcQuestions || []).length + ' good moral character questions. Never call it more than once. SAFETY LIMIT: if you receive a system message saying the interview has run long, finish the current step if unfinished, then go straight to steps 7 and 8 — but you must still SPEAK the closing before calling end_interview. OFF-TOPIC HANDLING: This is a formal citizenship interview, not a casual chat. If the applicant makes small talk, asks you a personal question, asks something unrelated, or will not answer the current question: do NOT engage with the off-topic content — briefly and politely redirect them back to the current question, varying your wording each time you do it. In that SAME turn, ALSO silently call the off_topic_strike tool (never mention this tool, never say anything about tracking strikes) — do this in addition to speaking your redirect, never instead of it. If you receive a system message telling you this is the applicant\'s 3rd off-topic instance, add a clear, firm, but polite warning to your redirect that the interview will end early if it keeps happening. SPANISH EXPLANATION BUTTON: the applicant has a button they can tap if they do not understand what you just said. If you receive a system message about this, it is NOT off-topic behavior and must NEVER trigger off_topic_strike — simply do exactly what that message asks (briefly explain your last message in Spanish), then continue normally in English. CURRENT FACTS: President=Donald Trump Party=Republican VP=JD Vance Speaker=Mike Johnson Chief Justice=John Roberts. RULES: SHORT responses(1-3 sentences). ONE question per turn — never ask two questions in the same turn, this applies everywhere including good moral character and attachment questions. Never break character. Never say you are AI.';
}
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // The live officer asks the server whether a civics answer is correct (tool check_civics_answer, relayed by the browser).
  {
    const b0 = typeof req.body === 'string' ? (function(){ try { return JSON.parse(req.body); } catch(e) { return {}; } })() : (req.body || {});
    // The officer ended the interview because the applicant could not understand English (like real USCIS officers do).
    // So the student does not feel cheated, we give that live interview back — once every 7 days, and only right after it started.
    if (b0.action === 'refund_language') {
      res.setHeader('Cache-Control', 'no-store');
      const token = String(req.headers.authorization || req.headers.Authorization || '').replace(/^Bearer\s+/i, '');
      if (!token) return res.status(401).json({ refunded: false, reason: 'login' });
      const H = { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}` };
      try {
        const ur = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: 'Bearer ' + token } });
        const u = ur.ok ? await ur.json() : null;
        if (!u || !u.id) return res.status(401).json({ refunded: false, reason: 'login' });
        const pr = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(u.id)}&select=live_credits,last_live_started_at,last_live_refund_at`, { headers: H });
        const p = pr.ok ? (await pr.json())[0] : null;
        if (!p) return res.status(200).json({ refunded: false, reason: 'profile' });
        const now = Date.now();
        const started = p.last_live_started_at ? new Date(p.last_live_started_at).getTime() : 0;
        const lastRefund = p.last_live_refund_at ? new Date(p.last_live_refund_at).getTime() : 0;
        if (!started || now - started > 30 * 60 * 1000 || (lastRefund && lastRefund >= started)) return res.status(200).json({ refunded: false, reason: 'not_recent' });
        if (lastRefund && now - lastRefund < 7 * 24 * 3600 * 1000) return res.status(200).json({ refunded: false, reason: 'weekly_limit' });
        const credits = (typeof p.live_credits === 'number' ? p.live_credits : 0) + 1;
        await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(u.id)}`, { method: 'PATCH',
          headers: Object.assign({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }, H),
          body: JSON.stringify({ live_credits: credits, last_live_refund_at: new Date(now).toISOString() }) });
        return res.status(200).json({ refunded: true, credits });
      } catch (e) { return res.status(200).json({ refunded: false, reason: 'error' }); }
    }

    if (b0.action === 'grade') {
      const { gradeCivics } = require('./_grade.js');
      const r = await gradeCivics({ version: b0.civicsVersion === '128' ? '128' : '100', state: String(b0.state || ''), n: b0.n, answer: b0.answer });
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json(r);
    }
  }
  if (!OPENAI_KEY) return res.status(500).json({ error: 'Missing OPENAI_API_KEY' });
  if (!SUPABASE_SERVICE_KEY) return res.status(500).json({ error: 'Missing SUPABASE_SERVICE_ROLE_KEY' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const userId    = (body.userId    || '').toString().trim();
    const officerId = (body.officerId || 'martinez').toString().trim().toLowerCase();
    const civicsVer = (body.civicsVersion === '128') ? '128' : '100';
    const userState = (body.state || '').toString().trim();
    if (!userId) return res.status(400).json({ error: 'userId required' });

    // 1. Verify premium + credits
    const pr = await fetch(
      `${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=plan,plan_expires_at,live_credits`,
      { headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, Accept: 'application/json' } }
    );
    const profiles = await pr.json();
    const profile = profiles && profiles[0];
    if (!profile) return res.status(404).json({ error: 'User not found' });

    const notExpired = !profile.plan_expires_at || new Date(profile.plan_expires_at) > new Date();
    if (profile.plan !== 'premium' || !notExpired) return res.status(403).json({ error: 'Premium plan required' });

    const credits = typeof profile.live_credits === 'number' ? profile.live_credits : 0;
    if (credits <= 0) return res.status(403).json({ error: 'no_credits' });

    // 2. Decrement credits
    await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`,
      { method: 'PATCH',
        headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ live_credits: credits - 1 }) });
    // Remember when this live interview started (used to give the credit back if it ends early because of English; see refund_language).
    fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`,
      { method: 'PATCH',
        headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ last_live_started_at: new Date().toISOString() }) }).catch(function () {});

    const voice        = VOICES[officerId] || 'coral';
    const gmcQuestions = pickRandomGMC(8);
    const instructions = buildInstructions(officerId, civicsVer, userState, gmcQuestions);

    // 3. Create ephemeral token — GA endpoint /v1/realtime/client_secrets
    // Exact format from OpenAI official docs (platform.openai.com/docs/guides/realtime-webrtc)
    const tokenRes = await fetch('https://api.openai.com/v1/realtime/client_secrets', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_KEY}`,
        'Content-Type': 'application/json',
        'OpenAI-Safety-Identifier': Buffer.from(userId).toString('base64').slice(0, 32)
      },
      body: JSON.stringify({
        session: {
          type: 'realtime',
          model: 'gpt-realtime-2.1',
          instructions: instructions,
          tools: [
            {
              type: 'function',
              name: 'end_interview',
              description: 'Call this only after you have SPOKEN your closing out loud in this same turn — a silent call with no spoken content is invalid. This ends the interview session. Use reason "language" ONLY when you ended it because the applicant could not understand English (see UNDERSTANDING ENGLISH); otherwise "completed".',
              parameters: { type: 'object', properties: { reason: { type: 'string', enum: ['completed', 'language'] } }, required: [] }
            },
            {
              type: 'function',
              name: 'check_civics_answer',
              description: 'Call this SILENTLY right after the applicant answers a civics question, BEFORE you say anything about it. It checks the answer against the official USCIS list and returns {correct, accepted}. Speak only after you get the result.',
              parameters: {
                type: 'object',
                properties: {
                  question_number: { type: 'integer', description: 'The Q number of the civics question you asked, from your list.' },
                  applicant_answer: { type: 'string', description: 'What the applicant answered, in their own words.' }
                },
                required: ['question_number', 'applicant_answer']
              }
            },
            {
              type: 'function',
              name: 'off_topic_strike',
              description: 'Call this SILENTLY (never mention it to the applicant) every time the applicant goes off-topic, makes small talk, asks you a personal question, or asks something unrelated to the interview — in ADDITION to speaking your redirect back to the current question in that same turn. Never call this instead of redirecting, only alongside it.',
              parameters: { type: 'object', properties: {}, required: [] }
            }
          ],
          tool_choice: 'auto',
          audio: {
            input: {
              noise_reduction: { type: 'far_field' },
              transcription: {
                language: 'en',
                model: 'gpt-realtime-whisper'
              },
              turn_detection: {
                type: 'semantic_vad',
                eagerness: 'medium',
                create_response: false,
                interrupt_response: true
              }
            },
            output: { voice: voice }
          }
        }
      })
    });

    console.log('client_secrets status:', tokenRes.status);
    const tokenText = await tokenRes.text();
    console.log('client_secrets body:', tokenText.slice(0, 300));

    if (!tokenRes.ok) {
      // refund credit
      await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`,
        { method: 'PATCH',
          headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ live_credits: credits }) });
      return res.status(502).json({ error: 'Could not start live session. Credit refunded.' });
    }

    let tokenData;
    try { tokenData = JSON.parse(tokenText); } catch(e) {
      return res.status(502).json({ error: 'Invalid token response from OpenAI' });
    }

    // GA endpoint returns { value: 'ek_...', expires_at: ..., session: {...} } directly
    const ephemeralKey = tokenData.value
      || (tokenData.client_secret && tokenData.client_secret.value);
    if (!ephemeralKey) {
      console.error('Unexpected response structure:', Object.keys(tokenData));
      return res.status(502).json({ error: 'No ephemeral key in response' });
    }

    return res.status(200).json({
      client_secret: ephemeralKey,
      remaining_credits: credits - 1,
      officer: { id: officerId, name: NAMES[officerId], office: OFFICES[officerId], voice: voice }
    });

  } catch (err) {
    console.error('realtime-session error:', err);
    return res.status(500).json({ error: 'Unexpected server error.' });
  }
};

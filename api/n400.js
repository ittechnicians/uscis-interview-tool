// api/n400.js
// Question bank for the N-400 portion of the mock interview, organized by the
// same sections a real USCIS officer reviews. Grounded in the official N-400 form.
//
// selectN400(seed) returns a VARIED subset each interview: it picks a few questions
// per section using a seeded random generator, so the questions differ between
// interviews but stay STABLE across the many turns of a single interview (the
// browser sends the same seed with every request during one interview).

const N400_SECTIONS = [
  {
    title: 'Identity',
    pick: 2,
    questions: [
      'What is your date of birth?',
      'Where were you born — what is your country of birth?',
      'What is your country of citizenship or nationality?',
      'Have you ever used any other names, such as a maiden name or a nickname?',
      'Do you want to legally change your name when you become a citizen?'
    ]
  },
  {
    // New on the 01/30/26 edition of Form N-400 (Part 2): passports/IDs, phone and email history, social media.
    title: 'Passports, contact information and social media',
    pick: 1,
    questions: [
      'Do you have a passport? Which country issued it?',
      'Besides your current nationality, have you ever been a citizen of any other country?',
      'What phone numbers have you used in the past five years?',
      'What email addresses have you used?',
      'Have you used any social media accounts in the past five years, such as Facebook, Instagram, or X? Which ones?'
    ]
  },
  {
    title: 'Address',
    pick: 1,
    questions: [
      'What is your current home address?',
      'How long have you lived at your current address?',
      'What was your previous address before this one?',
      'Do you live in a house or an apartment?'
    ]
  },
  {
    title: 'Residence and time as a permanent resident',
    pick: 2,
    questions: [
      'How long have you been a lawful permanent resident?',
      'When did you become a permanent resident?',
      'Are you applying based on five years as a permanent resident, or three years married to a U.S. citizen?',
      'Have you lived in this state or district for at least three months?',
      'Since becoming a permanent resident, have you spent most of your time living in the United States?'
    ]
  },
  {
    title: 'Marital history',
    pick: 1,
    questions: [
      'What is your current marital status — single, married, divorced, or widowed?',
      'What is your spouse\'s full name?',
      'Is your spouse a U.S. citizen?',
      'How many times have you been married?',
      'When and where did you get married?'
    ]
  },
  {
    title: 'Children',
    pick: 1,
    questions: [
      'Do you have any children?',
      'How many children do you have, and where do they live?'
    ]
  },
  {
    // New on the 01/30/26 edition of Form N-400: separate parts for parents and for siblings.
    title: 'Parents and siblings',
    pick: 1,
    questions: [
      'What are your parents\' full names?',
      'Where were your parents born?',
      'Where do your parents live now?',
      'Do you have any brothers or sisters? Where do they live?'
    ]
  },
  {
    title: 'Employment',
    pick: 1,
    questions: [
      'What is your current job or occupation?',
      'Where do you currently work?',
      'Who has been your employer over the last five years?',
      'Are you currently working, studying, or retired?',
      'Have you attended any school in the last five years?'
    ]
  },
  {
    title: 'Travel outside the United States',
    pick: 1,
    questions: [
      'How many trips have you taken outside the United States in the last five years?',
      'What was the longest trip you took outside the United States?',
      'Since becoming a permanent resident, have you taken any trip outside the U.S. that lasted six months or longer?',
      'In total, about how many days have you spent outside the United States in the last five years?'
    ]
  },
  {
    title: 'Taxes and registration',
    pick: 1,
    questions: [
      'Have you filed your federal income taxes every year?',
      'Do you owe any overdue federal, state, or local taxes?',
      'Have you ever failed to file a required tax return?',
      'If you are a man who lived in the U.S. between ages 18 and 26, did you register for the Selective Service?'
    ]
  },
  {
    title: 'Good moral character (the "Have you ever..." questions)',
    pick: 8,
    questions: [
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
      'Have you ever applied for any kind of exemption from military service in the U.S. armed forces?',
      'Have you ever deserted from the U.S. armed forces?',
      'Do you have a hereditary title or an order of nobility in any foreign country?'
    ]
  },
  {
    title: 'Attachment to the Constitution and the Oath',
    pick: 6,
    questions: [
      'Do you support the Constitution and form of government of the United States?',
      'Do you understand the full Oath of Allegiance to the United States?',
      'Are you willing to take the full Oath of Allegiance to the United States?',
      'If the law requires it, are you willing to bear arms on behalf of the United States?',
      'If the law requires it, are you willing to perform noncombatant service in the U.S. armed forces?',
      'If the law requires it, are you willing to perform work of national importance under civilian direction?'
    ]
  }
];

// Small seeded RNG (mulberry32) so a given seed always produces the same selection.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWith(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function selectN400(seed) {
  const rng = mulberry32((seed >>> 0) || 1);
  return N400_SECTIONS.map(function (sec) {
    const required = sec.required ? sec.required.slice() : [];
    const optional = shuffleWith(sec.questions.slice(), rng);
    const pickExtra = Math.min(sec.pick, sec.questions.length) - required.length;
    const picked = required.concat(optional.slice(0, Math.max(0, pickExtra)));
    return { title: sec.title, questions: picked };
  });
}

// Every question, every section, in order (top to bottom) — for the "full form" practice.
function allN400() {
  return N400_SECTIONS.map(function (sec) {
    const required = sec.required ? sec.required.slice() : [];
    const rest = sec.questions.filter(function(q) { return required.indexOf(q) === -1; });
    return { title: sec.title, questions: required.concat(rest) };
  });
}

// A random subset of about `total` questions, spread across sections,
// kept in section order — for the "quick random" practice.
function selectN400Random(seed, total) {
  const rng = mulberry32((seed >>> 0) || 1);
  const flat = [];
  N400_SECTIONS.forEach(function (sec, si) {
    sec.questions.forEach(function (q) { flat.push({ si: si, q: q }); });
  });
  const picked = shuffleWith(flat, rng).slice(0, Math.min(total, flat.length));
  const bySection = {};
  picked.forEach(function (item) {
    if (!bySection[item.si]) bySection[item.si] = { title: N400_SECTIONS[item.si].title, questions: [] };
    bySection[item.si].questions.push(item.q);
  });
  return N400_SECTIONS.map(function (sec, si) { return bySection[si]; }).filter(Boolean);
}

// Key N-400 words an officer may ask the applicant to EXPLAIN (used in random mode),
// and the short definitions the officer gives if the applicant asks what a term means.
// Both now come from ONE shared file, /definitions.js (same data as the Vocabulary page),
// so the quiz, the Professional interview and the Premium live interview always agree.
let DEFINITIONS = [];
try {
  DEFINITIONS = require('../definitions.js');
} catch (e) {
  console.error('definitions.js could not be loaded; definition checks are disabled:', e && e.message);
}

// { term, ref } — "ref" is the official definition so the officer can judge an explanation.
const N400_DEFINITIONS = DEFINITIONS
  .filter(function (d) { return d.interview; })
  .map(function (d) { return { term: d.term, ref: d.official.en }; });

function selectDefinitions(seed, count) {
  const rng = mulberry32(((seed >>> 0) + 999) || 1);
  return shuffleWith(N400_DEFINITIONS, rng).slice(0, Math.min(count, N400_DEFINITIONS.length));
}

// Short, simple definitions — same wording used in the Vocabulary practice tool,
// reused so the officer gives the EXACT SAME short definition during an interview
// instead of improvising a longer one on the spot. Keys are lowercase terms + aliases.
const SHORT_DEFS = {};
DEFINITIONS.forEach(function (d) {
  if (!d.gmc) return;
  const text = String(d.short.en).replace(/\.$/, '');
  const value = text.charAt(0).toLowerCase() + text.slice(1);
  [d.term].concat(d.aliases || []).forEach(function (k) {
    if (k.indexOf(' / ') !== -1) return;
    SHORT_DEFS[k.toLowerCase()] = value;
  });
});

module.exports = { N400_SECTIONS, selectN400, allN400, selectN400Random, selectDefinitions, N400_DEFINITIONS, SHORT_DEFS };

// api/tts.js
// Vercel serverless function — turns the officer's text into natural speech
// using OpenAI Text-to-Speech. The OpenAI key is read from the server
// environment (OPENAI_API_KEY in Vercel) and is NEVER sent to the browser.
//
// The browser sends { text, officer } and gets back { audio (base64), mime }, which it plays.
// If anything fails, the browser falls back to its own voice.
//
// Voice model: gpt-realtime-2.1-mini through the Realtime API (see api/_speak.js), because tts-1 shuts down on
// Jan 6, 2027. Until that date, tts-1 stays as a backup if the new voice ever fails.
const TTS_MODEL = 'tts-1';
const { speak } = require('./_speak.js');

// Each officer gets the SAME voice as in the live interview (realtime voices: alloy, ash, ballad, coral, echo, sage, shimmer, verse, marin, cedar).
const OFFICER_VOICES = {
  martinez:  'coral',   // Warm & thorough  (Miami) — female
  johnson:   'ash',     // Strict           (Washington DC) — male
  chen:      'sage',    // Modern & patient (San Francisco) — female
  rodriguez: 'shimmer', // Empathetic & Bilingual (Los Angeles) — female
  williams:  'echo'     // Diplomatic       (Atlanta) — male
};
const TTS1_VOICE = { ash: 'onyx', sage: 'nova' };   // tts-1 backup: closest voices it has
const DEFAULT_VOICE = 'alloy';

function pickVoice(officer) {
  if (!officer) return DEFAULT_VOICE;
  // officer may be the whole object { id, ... } or just an id string
  const id = (typeof officer === 'string') ? officer : officer.id;
  return OFFICER_VOICES[id] || DEFAULT_VOICE;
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
    const text = (body.text || '').toString().trim();
    if (!text) {
      return res.status(400).json({ error: 'No text to speak.' });
    }

    const voice = pickVoice(body.officer);

    // tts-1 accepts up to 4,096 characters per request; keep a safe margin.
    const input = text.slice(0, 4000);

    // 1) New voice (Realtime API).
    const sp = await speak(input, voice, 15000);
    if (sp.ok) return res.status(200).json({ audio: sp.wav.toString('base64'), mime: 'audio/wav', voice: voice });
    console.error('Realtime speech failed, trying tts-1:', sp.error);

    // 2) Backup until Jan 6, 2027: the old speech endpoint.
    const ttsRes = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: TTS_MODEL,
        voice: TTS1_VOICE[voice] || voice,
        input: input,
        response_format: 'mp3',
        speed: 1.0
      })
    });

    if (!ttsRes.ok) {
      let detail = '';
      try { detail = await ttsRes.text(); } catch (e) {}
      console.error('OpenAI TTS error:', ttsRes.status, detail);
      return res.status(502).json({ error: 'The voice service had a problem.' });
    }

    const arrayBuf = await ttsRes.arrayBuffer();
    const base64 = Buffer.from(arrayBuf).toString('base64');

    return res.status(200).json({ audio: base64, mime: 'audio/mp3', voice: voice });
  } catch (err) {
    console.error('TTS handler error:', err);
    return res.status(500).json({ error: 'Unexpected server error.' });
  }
};

// api/_speak.js — turns text into speech with gpt-realtime-2.1-mini (helper, not an endpoint).
//
// Why: tts-1 and gpt-4o-mini-tts (the /v1/audio/speech models) shut down on Jan 6, 2027. OpenAI's replacement,
// gpt-realtime-2.1-mini, only speaks through the Realtime API, so the server opens a short WebSocket, asks it to read
// the text word for word, collects the audio and returns it as a WAV file. The OpenAI key never leaves the server.
const MODEL = process.env.OPENAI_SPEECH_MODEL || 'gpt-realtime-2.1-mini';
const RATE = 24000;   // the Realtime API sends 24 kHz, 16-bit, mono PCM

function wavFromPcm(pcm) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

// speak(text, voice) -> Promise<{ ok, wav (Buffer), error }>
function speak(text, voice, timeoutMs) {
  return new Promise(resolve => {
    const key = process.env.OPENAI_API_KEY;
    if (!key) return resolve({ ok: false, error: 'missing key' });
    if (typeof WebSocket === 'undefined') return resolve({ ok: false, error: 'no WebSocket in this Node version' });
    let ws, done = false;
    const chunks = [];
    const finish = r => { if (done) return; done = true; clearTimeout(timer); try { ws && ws.close(); } catch (e) {} resolve(r); };
    const timer = setTimeout(() => finish({ ok: false, error: 'timeout' }), timeoutMs || 15000);
    try {
      // Server-side connection: the API key goes in the WebSocket subprotocol (standard WebSocket has no custom headers).
      ws = new WebSocket('wss://api.openai.com/v1/realtime?model=' + encodeURIComponent(MODEL), ['realtime', 'openai-insecure-api-key.' + key]);
    } catch (e) { return finish({ ok: false, error: String(e && e.message || e) }); }
    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'session.update', session: {
        type: 'realtime',
        output_modalities: ['audio'],
        instructions: 'You are a text-to-speech voice for a U.S. immigration officer. Read the user message aloud EXACTLY as written, word for word, ' +
          'in clear, natural American English at a calm, normal interview pace. Do not add, remove, translate or change any word. ' +
          'Do not answer it, do not comment on it, do not greet. Just read it.',
        audio: { output: { voice: voice || 'coral', format: { type: 'audio/pcm', rate: RATE } } }
      } }));
      ws.send(JSON.stringify({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text: String(text) }] } }));
      ws.send(JSON.stringify({ type: 'response.create' }));
    };
    ws.onmessage = ev => {
      let m; try { m = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString()); } catch (e) { return; }
      if ((m.type === 'response.output_audio.delta' || m.type === 'response.audio.delta') && m.delta) chunks.push(Buffer.from(m.delta, 'base64'));
      else if (m.type === 'response.done') {
        const pcm = Buffer.concat(chunks);
        finish(pcm.length ? { ok: true, wav: wavFromPcm(pcm) } : { ok: false, error: 'no audio: ' + JSON.stringify((m.response && m.response.status_details) || {}).slice(0, 200) });
      } else if (m.type === 'error') finish({ ok: false, error: JSON.stringify(m.error || m).slice(0, 300) });
    };
    ws.onerror = e => finish({ ok: false, error: 'websocket error' + (e && e.message ? ': ' + e.message : '') });
    ws.onclose = () => finish({ ok: false, error: 'closed before the audio finished' });
  });
}

module.exports = { speak, wavFromPcm, MODEL };

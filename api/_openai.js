// api/_openai.js — one place to call OpenAI's text models (not an endpoint: files starting with "_" are helpers).
//
// gpt-4.1-mini shuts down on Jan 14, 2027. The replacement is gpt-6-luna (cheaper, and a reasoning model).
// To keep answers fast we call it with reasoning_effort "none". If the new model ever refuses a request
// (unknown model or an unsupported setting), we retry once with the next model in the list, so the site keeps
// working. Change the model without touching code with the Vercel variable OPENAI_TEXT_MODEL.
const MODELS = [process.env.OPENAI_TEXT_MODEL || 'gpt-6-luna', 'gpt-4.1-mini'].filter((m, i, a) => a.indexOf(m) === i);

function payloadFor(model, o, plain) {
  const p = { model, messages: o.messages };
  const reasoning = /^gpt-(5|6)|^o\d/.test(model);
  if (reasoning) {
    if (!plain) p.reasoning_effort = 'none';
    p.max_completion_tokens = o.maxTokens || 500;
  } else {
    p.max_tokens = o.maxTokens || 500;
    if (typeof o.temperature === 'number') p.temperature = o.temperature;
  }
  if (o.json) p.response_format = { type: 'json_object' };
  return p;
}

// chat({ messages, maxTokens, temperature, json, timeoutMs }) -> { ok, text, model, error }
async function chat(o) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return { ok: false, error: 'Server is missing OPENAI_API_KEY.' };
  let lastErr = '';
  for (const model of MODELS) {
    // second try on the same model without optional settings, in case one of them is not accepted
    for (const plain of [false, true]) {
      try {
        const ctl = o.timeoutMs ? new AbortController() : null;
        const timer = ctl ? setTimeout(() => ctl.abort(), o.timeoutMs) : null;
        const r = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST', signal: ctl ? ctl.signal : undefined,
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
          body: JSON.stringify(payloadFor(model, o, plain))
        }).finally(() => { if (timer) clearTimeout(timer); });
        if (r.ok) {
          const d = await r.json();
          const text = (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || '';
          if (model !== MODELS[0]) console.warn('OpenAI: used fallback model', model, 'because', lastErr.slice(0, 200));
          return { ok: true, text: String(text).trim(), model };
        }
        lastErr = r.status + ' ' + (await r.text());
        console.error('OpenAI error (' + model + (plain ? ', plain' : '') + '):', lastErr.slice(0, 300));
        if (r.status >= 500 || r.status === 429) break;            // service problem: try the next model
        if (!/reasoning|param|unsupported/i.test(lastErr)) break;  // not a settings problem: next model
      } catch (e) { lastErr = String(e && e.message || e); break; }
    }
  }
  return { ok: false, error: lastErr };
}

module.exports = { chat, MODELS };

// voices.js — "Voz del oficial": lets the student hear the course recordings in 3 voices.
//   Voz 1 = the original recordings in /audio (female, neutral American English).
//   Voz 2 / Voz 3 = the same phrases recorded with other voices, stored in Supabase Storage (bucket "audio", folders v2/ and v3/).
//   "Variar" mixes the 3 voices, so the ear gets used to different officers.
// If a phrase is not recorded in the chosen voice, Voz 1 plays instead, so nothing is ever silent.
(function () {
  var BASE = 'https://vugvnqapdxyewxyfaayl.supabase.co/storage/v1/object/public/audio/';
  var KEY = 'officerVoice';
  var LIST = [
    { id: '1', es: 'Voz 1', en: 'Voice 1', note_es: 'Mujer · americana', note_en: 'Woman · American' },
    { id: '2', es: 'Voz 2', en: 'Voice 2', note_es: 'Hombre · acento del sur', note_en: 'Man · Southern accent' },
    { id: '3', es: 'Voz 3', en: 'Voice 3', note_es: 'Mujer · acento extranjero', note_en: 'Woman · foreign accent' },
    { id: 'mix', es: '🔀 Variar', en: '🔀 Mix', note_es: 'Una voz distinta en cada frase', note_en: 'A different voice each phrase' }
  ];
  var available = { '2': null, '3': null };   // sets of files recorded in each voice (loaded on demand)
  var seed = Math.floor(Math.random() * 1000);
  var forced = null;   // set during a simulacro: each simulacro is a different officer (voices 1, 2, 3 in turn)

  function get() { try { var v = localStorage.getItem(KEY); return /^(1|2|3|mix)$/.test(v || '') ? v : '1'; } catch (e) { return '1'; } }
  function load(v) {
    if (available[v] !== null) return;
    available[v] = {};
    fetch(BASE + 'v' + v + '/files.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (arr) { var s = {}; (arr || []).forEach(function (f) { s[f] = 1; }); available[v] = s; })
      .catch(function () {});
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function set(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    if (v === '2' || v === 'mix') load('2');
    if (v === '3' || v === 'mix') load('3');
    document.querySelectorAll('[data-voice-pick]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-voice-pick') === v); });
  }
  // URL for a recording (file name from /audio/manifest.json) in the student's chosen voice.
  function url(file) {
    var v = forced || get();
    if (v === 'mix') v = String(['1', '2', '3'][(hash(file) + seed) % 3]);
    if (v !== '1' && available[v] && available[v][file]) return BASE + 'v' + v + '/' + file;
    return '/audio/' + file;
  }
  // Draws the 4 buttons inside an element: OfficerVoice.picker(el, 'es').
  function picker(el, lang) {
    if (!el) return;
    lang = lang === 'en' ? 'en' : 'es';
    var cur = get();
    el.innerHTML = '<div style="font-weight:800;font-size:14px;margin-bottom:6px">' + (lang === 'es' ? '🎧 Voz del oficial' : '🎧 Officer voice') + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">' + LIST.map(function (o) {
        return '<button type="button" data-voice-pick="' + o.id + '" class="' + (o.id === cur ? 'on' : '') + '" style="text-align:left;border:2px solid #e2e8f0;border-radius:12px;padding:8px 10px;background:#fff;cursor:pointer;font:inherit">' +
          '<b style="display:block;font-size:14px">' + o[lang] + '</b><span style="font-size:12px;color:#64748b">' + o['note_' + lang] + '</span></button>';
      }).join('') + '</div>';
    if (!document.getElementById('voicePickCss')) {
      var st = document.createElement('style'); st.id = 'voicePickCss';
      st.textContent = '[data-voice-pick].on{border-color:#1e40af!important;background:#eff6ff!important}';
      document.head.appendChild(st);
    }
    el.querySelectorAll('[data-voice-pick]').forEach(function (b) {
      b.onclick = function () {
        set(b.getAttribute('data-voice-pick'));
        if (window.OfficerVoice.onchange) window.OfficerVoice.onchange();
      };
    });
  }
  function force(v) { forced = /^(1|2|3)$/.test(v || '') ? v : null; if (forced) load(forced); }
  // Voice of simulacro number n (1 -> Voz 1, 2 -> Voz 2, 3 -> Voz 3, 4 -> Voz 1 ...)
  function forSim(n) { return String(((Math.max(1, n || 1) - 1) % 3) + 1); }
  var NOTES = { '1': 'mujer, americana', '2': 'hombre, acento del sur', '3': 'mujer, acento extranjero' };
  window.OfficerVoice = { get: get, set: set, url: url, picker: picker, onchange: null, force: force, forSim: forSim, note: function (v) { return NOTES[v] || ''; } };
  set(get());
  // Load both lists right away: the simulacro switches officer voice and the first question must already sound in it.
  load('2'); load('3');
})();

// pwa.js — installs the site as the "Immigration AI" app (service worker) and shows an "Instala la app" card
// wherever the page has <div id="installCard"></div> (the Hub). Android/Chrome: one tap. iPhone: short instructions.
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  var ua = navigator.userAgent || '';
  var isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isMobile = isIOS || /android/i.test(ua);
  var deferred = null;
  function dismissed() { try { return Number(localStorage.getItem('installDismissed') || 0) > Date.now(); } catch (e) { return false; } }
  function dismiss(days) { try { localStorage.setItem('installDismissed', String(Date.now() + days * 864e5)); } catch (e) {} }

  function card(html) {
    var el = document.getElementById('installCard');
    if (!el || standalone || dismissed()) return;
    el.innerHTML = '<div style="display:flex;gap:14px;align-items:center;background:#fff;border:2px solid #bfdbfe;border-radius:16px;padding:14px 16px;margin:0 0 1.5rem;box-shadow:0 6px 18px rgba(30,64,175,.08)">' +
      '<img src="/icon-192.png" alt="" style="width:52px;height:52px;border-radius:50%;flex:none">' +
      '<div style="flex:1;min-width:0">' + html + '</div>' +
      '<button type="button" id="installX" aria-label="Cerrar" style="border:0;background:none;font-size:22px;color:#94a3b8;cursor:pointer;align-self:flex-start">×</button></div>';
    el.hidden = false;
    document.getElementById('installX').onclick = function () { dismiss(14); el.hidden = true; el.innerHTML = ''; };
  }
  function showAndroid() {
    card('<b style="display:block;color:#0f172a">📲 Instala la app Immigration AI</b><span style="font-size:14px;color:#475569">' + (isMobile
        ? 'Practica desde la pantalla de inicio de tu celular, como cualquier app.'
        : 'Instálala en tu computadora y ábrela con un clic desde el escritorio, sin buscar la página. También la puedes instalar en tu celular.') + '</span>' +
      '<button type="button" id="installBtn" style="display:block;margin-top:8px;background:#ea580c;color:#fff;border:0;border-radius:10px;padding:9px 14px;font-weight:800;cursor:pointer">' + (isMobile ? 'Instalar gratis' : 'Instalar en esta computadora') + '</button>');
    var b = document.getElementById('installBtn');
    if (b) b.onclick = function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.finally(function () { deferred = null; var el = document.getElementById('installCard'); if (el) el.hidden = true; }); };
  }
  function showIOS() {
    // Safari, Chrome and Edge on iPhone can all add the app (iOS 16.4+); the Share button is in a different place in each.
    var where = /CriOS/i.test(ua) ? 'En Chrome toca <b>Compartir</b> <span style="font-size:16px">⬆️</span> (arriba, junto a la dirección) y luego <b>"Agregar a la pantalla de inicio"</b>.'
      : /EdgiOS|FxiOS/i.test(ua) ? 'Toca el menú del navegador, luego <b>Compartir</b> <span style="font-size:16px">⬆️</span> y <b>"Agregar a la pantalla de inicio"</b>.'
      : 'En Safari toca <b>Compartir</b> <span style="font-size:16px">⬆️</span> (abajo) y luego <b>"Agregar a inicio"</b>.';
    card('<b style="display:block;color:#0f172a">📲 Instala la app Immigration AI</b><span style="font-size:14px;color:#475569">' + where + ' Te queda el ícono en tu pantalla.</span>');
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (document.readyState !== 'loading') showAndroid(); else document.addEventListener('DOMContentLoaded', showAndroid); });
  window.addEventListener('appinstalled', function () { var el = document.getElementById('installCard'); if (el) el.hidden = true; });
  if (isIOS && isMobile && !standalone) {
    if (document.readyState !== 'loading') showIOS(); else document.addEventListener('DOMContentLoaded', showIOS);
  }
})();

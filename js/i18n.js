/* Romanian / English switch. Every visible string carries data-ro and data-en;
   image alt text uses data-alt-ro / data-alt-en. The choice is remembered. */
(function () {
  'use strict';
  var KEY = 'agape-lang';
  var current = 'ro';

  function apply(lang) {
    current = lang === 'en' ? 'en' : 'ro';
    document.documentElement.lang = current;
    var nodes = document.querySelectorAll('[data-ro][data-en]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i], value = el.getAttribute('data-' + current);
      if (el.tagName === 'META') el.setAttribute('content', value);
      else if (el.tagName === 'TITLE') document.title = value;
      else el.innerHTML = value;
    }
    var imgs = document.querySelectorAll('[data-alt-ro]');
    for (var j = 0; j < imgs.length; j++) imgs[j].alt = imgs[j].getAttribute('data-alt-' + current);
    var labelled = document.querySelectorAll('[data-label-ro]');
    for (var l = 0; l < labelled.length; l++) labelled[l].setAttribute('aria-label', labelled[l].getAttribute('data-label-' + current));
    var toggles = document.querySelectorAll('.lang-toggle');
    for (var k = 0; k < toggles.length; k++) {
      toggles[k].textContent = current === 'ro' ? 'EN' : 'RO';
      toggles[k].setAttribute('aria-label', current === 'ro' ? 'Switch to English' : 'Schimbă în română');
    }
    try { localStorage.setItem(KEY, current); } catch (e) { /* private mode */ }
    document.dispatchEvent(new CustomEvent('agape:lang', { detail: { lang: current } }));
  }

  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) { /* ignore */ }
  apply(stored === 'en' ? 'en' : 'ro');

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.lang-toggle');
    if (t) apply(current === 'ro' ? 'en' : 'ro');
  });

  window.AgapeI18n = { setLanguage: apply, current: function () { return current; } };
})();

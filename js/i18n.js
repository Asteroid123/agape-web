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
    keepLastWordsTogether();
    try { localStorage.setItem(KEY, current); } catch (e) { /* private mode */ }
    document.dispatchEvent(new CustomEvent('agape:lang', { detail: { lang: current } }));
  }

  // No word left alone on the last line: the last space of each sentence block becomes a no-break space.
  // Only running text; labels, headings and links are short and stay as written.
  var GLUE = '.lead, .welcome-copy > p:not(.charity-id), .section-head-split > p, .time-name, .time-note, .ministry p, .belief-list p, .expect p, .verse-text, .contact-hint, .page-lead, .legal p, .facts dd, .plain-list li, .ministry-row p';
  function keepLastWordsTogether() {
    var els = document.querySelectorAll(GLUE);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (/\u00a0\S+\s*$/.test(el.textContent)) continue; // already together
      var nodes = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) nodes.push(n);
      var seenWord = false;
      outer: for (var k = nodes.length - 1; k >= 0; k--) {
        var d = nodes[k].data;
        for (var c = d.length - 1; c >= 0; c--) {
          if (d[c] === ' ' && seenWord) { nodes[k].data = d.slice(0, c) + '\u00a0' + d.slice(c + 1); break outer; }
          if (/\S/.test(d[c])) seenWord = true;
        }
      }
    }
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

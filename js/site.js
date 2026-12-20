/* Page behaviour: header, mobile menu, reveal-on-scroll, next-gathering line, beliefs, year. */
(function () {
  'use strict';
  var root = document.documentElement;
  var body = document.body;
  var header = document.querySelector('.site-header');
  var menuBtn = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');

  if (root.classList.contains('no-intro') || !document.getElementById('sanctuary')) body.classList.add('is-inside');

  // Header shows once the visitor is "inside" the church; turns solid after scrolling.
  function syncHeader() {
    if (!header) return;
    header.classList.toggle('is-visible', body.classList.contains('is-inside'));
    header.classList.toggle('is-solid', window.scrollY > 40 && body.classList.contains('is-inside'));
  }
  new MutationObserver(syncHeader).observe(body, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  // Mobile menu.
  function setMenu(open) {
    if (!menuBtn) return;
    body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!body.classList.contains('menu-open')); });
  if (nav) nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && body.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); }
  });

  // Reveal on scroll.
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Next gathering line.
  var DAY = { fri: { ro: 'Vineri', en: 'Friday' }, sun: { ro: 'Duminică', en: 'Sunday' } };
  var nextEl = document.getElementById('next-gathering');
  function renderNext() {
    if (!nextEl || !window.AgapeGatherings) return;
    var lang = window.AgapeI18n ? window.AgapeI18n.current() : 'ro';
    var now = new Date();
    var g = window.AgapeGatherings.nextGathering(now);
    var time = window.AgapeGatherings.GATHERINGS.filter(function (x) { return x.id === g.id; })[0].start;
    var label = lang === 'ro' ? 'Următoarea întâlnire' : 'Next gathering';
    var when = window.AgapeGatherings.formatCountdown(g.live ? 0 : g.start - now, lang);
    nextEl.innerHTML = '<span class="ess-label"><i class="live-dot" aria-hidden="true"></i>' + label + '</span> ' +
      '<span class="ess-value">' + DAY[g.id][lang] + ', ' + time + '</span> <span class="ess-when">' + when + '</span>';
    nextEl.parentNode.classList.toggle('is-live', g.live);
    var cards = document.querySelectorAll('[data-gathering]');
    for (var i = 0; i < cards.length; i++) cards[i].classList.toggle('is-next', cards[i].getAttribute('data-gathering') === g.id);
  }
  renderNext();
  setInterval(renderNext, 30000);
  document.addEventListener('agape:lang', renderNext);

  // What we believe: open on desktop, tap a title to open it on phones (all open without JS).
  var beliefs = document.querySelectorAll('#beliefs details');
  var phone = window.matchMedia('(max-width: 760px)');
  function syncBeliefs() {
    for (var b = 0; b < beliefs.length; b++) {
      beliefs[b].open = !phone.matches;
      beliefs[b].querySelector('summary').tabIndex = phone.matches ? 0 : -1;
    }
  }
  for (var s = 0; s < beliefs.length; s++) {
    beliefs[s].querySelector('summary').addEventListener('click', function (e) { if (!phone.matches) e.preventDefault(); });
  }
  syncBeliefs();
  if (phone.addEventListener) phone.addEventListener('change', syncBeliefs); else phone.addListener(syncBeliefs);

  var years = document.querySelectorAll('.year');
  for (var y = 0; y < years.length; y++) years[y].textContent = new Date().getFullYear();
})();

/* The sanctuary intro: scroll through #sanctuary to walk up to the church,
   open its doors and step into the light. Scroll position drives a few inline styles. */
(function () {
  'use strict';
  var root = document.documentElement;
  var body = document.body;
  var sec = document.getElementById('sanctuary');
  if (!sec || root.classList.contains('no-intro')) return;

  var stage = sec.querySelector('.sanctuary-stage');
  var scene = sec.querySelector('.scene');
  var skip = sec.querySelector('.skip-intro');
  var doorL = sec.querySelector('.door-left');
  var doorR = sec.querySelector('.door-right');
  var light = sec.querySelector('.light');
  var fades = sec.querySelectorAll('.dust, .sanctuary-wordmark, .scroll-cue');
  // The dust and the scroll cue loop forever; once faded out they are switched off, or their
  // animations would keep the browser restyling them on every frame for the rest of the walk.
  var loops = sec.querySelectorAll('.dust, .scroll-cue');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(p, a, b) { return clamp((p - a) / (b - a)); }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeIn(t) { return t * t * t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  // Doorway is 11.2% x 23.4% of the scene (see make_sanctuary.py). Zoom until it covers the screen.
  var targetScale = 8;
  function measure() {
    var dw = scene.offsetWidth * 0.112, dh = scene.offsetHeight * 0.234;
    targetScale = Math.max(window.innerWidth / dw, window.innerHeight / dh) * 1.1;
  }

  // Each value goes straight onto the one element that uses it, and only when it changes.
  // (Variables set on the stage are inherited by every element in the intro, which made the
  //  browser restyle all of them, animated dust included, on every frame.)
  var written = [];
  function put(el, prop, value) {
    var key = prop + ':' + value;
    if (el['_agape_' + prop] === key) return;
    el['_agape_' + prop] = key;
    el.style[prop] = value;
    written.push(el);
  }
  function clear() {
    for (var i = 0; i < written.length; i++) {
      var s = written[i].style; s.transform = s.opacity = s.display = '';
      written[i]._agape_transform = written[i]._agape_opacity = written[i]._agape_display = null;
    }
    written = [];
  }

  var queued = false;
  function update() {
    queued = false;
    if (reduce.matches) { clear(); body.classList.add('is-inside'); return; }
    var r = sec.getBoundingClientRect();
    var travel = r.height - window.innerHeight;
    var p = travel > 0 ? clamp(-r.top / travel) : 1;
    var fade = (1 - seg(p, 0, 0.15)).toFixed(3);
    var door = easeInOut(seg(p, 0.30, 0.75));
    put(scene, 'transform', 'scale(' + (1 + (targetScale - 1) * easeIn(seg(p, 0.10, 0.75))).toFixed(4) + ')');
    put(doorL, 'transform', 'rotateY(' + (door * -104).toFixed(2) + 'deg)');
    put(doorR, 'transform', 'rotateY(' + (door * 104).toFixed(2) + 'deg)');
    put(light, 'opacity', easeOut(seg(p, 0.55, 0.90)).toFixed(3));
    put(stage, 'opacity', (1 - seg(p, 0.85, 1)).toFixed(3));
    for (var i = 0; i < fades.length; i++) put(fades[i], 'opacity', fade);
    for (var j = 0; j < loops.length; j++) put(loops[j], 'display', +fade > 0 ? '' : 'none');
    body.classList.toggle('is-inside', p >= 0.92);
  }
  function queue() { if (!queued) { queued = true; window.requestAnimationFrame(update); } }

  measure();
  update();
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', function () { measure(); queue(); });
  window.addEventListener('load', queue);
  if (reduce.addEventListener) reduce.addEventListener('change', queue);

  skip.addEventListener('click', function () {
    var welcome = document.getElementById('welcome');
    var top = welcome.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top, behavior: reduce.matches ? 'auto' : 'smooth' });
  });
})();

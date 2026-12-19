/* Weekly gatherings and the "next gathering" countdown.
   All times are London wall-clock times, whatever the visitor's own time zone. */
(function (root) {
  'use strict';

  var GATHERINGS = [
    { id: 'fri', weekday: 5, start: '20:00', end: '21:30' },
    { id: 'sun', weekday: 0, start: '17:30', end: '20:00' }
  ];

  var londonParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London', hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric'
  });

  // London wall-clock fields for an instant.
  function londonWall(date) {
    var p = {};
    londonParts.formatToParts(date).forEach(function (x) { p[x.type] = +x.value; });
    return p;
  }

  // Offset of London from UTC (ms) at an instant.
  function londonOffset(ms) {
    var p = londonWall(new Date(ms));
    var asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    return Math.round((asUtc - ms) / 60000) * 60000;
  }

  // UTC instant for a London wall-clock time.
  function londonToInstant(y, m, d, hh, mm) {
    var guess = Date.UTC(y, m, d, hh, mm);
    var t = guess - londonOffset(guess);
    var again = guess - londonOffset(t);
    return new Date(again);
  }

  function hm(s) { var a = s.split(':'); return [+a[0], +a[1]]; }

  function nextGathering(now) {
    var w = londonWall(now);
    var best = null;
    for (var off = 0; off <= 7 && !best; off++) {
      var day = new Date(Date.UTC(w.year, w.month - 1, w.day + off));
      var y = day.getUTCFullYear(), m = day.getUTCMonth(), d = day.getUTCDate();
      var todays = GATHERINGS.filter(function (g) { return g.weekday === day.getUTCDay(); });
      for (var i = 0; i < todays.length; i++) {
        var s = hm(todays[i].start), e = hm(todays[i].end);
        var start = londonToInstant(y, m, d, s[0], s[1]);
        var end = londonToInstant(y, m, d, e[0], e[1]);
        if (now < end) {
          best = { id: todays[i].id, start: start, end: end, live: now >= start };
          break;
        }
      }
    }
    return best;
  }

  function roUnit(n, one, many) {
    return n === 1 ? '1 ' + one : n + (n >= 20 ? ' de ' : ' ') + many;
  }
  function enUnit(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  function formatCountdown(msUntil, lang) {
    var ro = lang === 'ro';
    if (msUntil <= 0) return ro ? 'Acum, în desfășurare' : 'Happening now';
    var total = Math.ceil(msUntil / 60000);
    var d = Math.floor(total / 1440), h = Math.floor((total % 1440) / 60), mi = total % 60;
    var parts = [];
    if (d > 0) {
      parts.push(ro ? roUnit(d, 'zi', 'zile') : enUnit(d, 'day', 'days'));
      if (h > 0) parts.push(ro ? roUnit(h, 'oră', 'ore') : enUnit(h, 'hour', 'hours'));
    } else if (h > 0) {
      parts.push(ro ? roUnit(h, 'oră', 'ore') : enUnit(h, 'hour', 'hours'));
      if (mi > 0) parts.push(ro ? roUnit(mi, 'minut', 'minute') : enUnit(mi, 'minute', 'minutes'));
    } else {
      if (ro && mi === 1) return 'într-un minut';
      parts.push(ro ? roUnit(mi, 'minut', 'minute') : enUnit(mi, 'minute', 'minutes'));
    }
    return (ro ? 'în ' : 'in ') + parts.join(', ');
  }

  var api = { GATHERINGS: GATHERINGS, nextGathering: nextGathering, formatCountdown: formatCountdown };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AgapeGatherings = api;
})(this);

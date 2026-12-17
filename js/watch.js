/* YouTube on click: nothing from YouTube loads (and no YouTube cookies are set)
   until the visitor presses play. Then the channel's uploads playlist is embedded. */
(function () {
  'use strict';
  var PLAYLIST = 'UUlFYlW3c7uO2LqWqo_VTHJw'; // uploads of youtube.com/@bisericaagapelondrauk
  var player = document.getElementById('watch-player');
  if (!player) return;
  var facade = player.querySelector('.watch-facade');
  if (!facade) return;
  facade.addEventListener('click', function () {
    var lang = window.AgapeI18n ? window.AgapeI18n.current() : 'ro';
    var iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/videoseries?list=' + PLAYLIST + '&autoplay=1&rel=0&hl=' + lang;
    iframe.title = lang === 'ro' ? 'Slujbele Bisericii Agape pe YouTube' : 'Agape Church services on YouTube';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    player.replaceChild(iframe, facade);
    iframe.focus();
  });
})();

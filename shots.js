(function () {
  var video = document.getElementById('film');
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  if (!video || !shots.length) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var pendingTime = null;

  function setCurrent(index) {
    shots.forEach(function (shot, i) {
      if (i === index) {
        shot.setAttribute('aria-current', 'true');
      } else {
        shot.removeAttribute('aria-current');
      }
    });
  }

  function currentIndex() {
    var t = video.currentTime;
    var found = -1;
    shots.forEach(function (shot, i) {
      if (parseFloat(shot.getAttribute('data-time')) <= t + 0.05) found = i;
    });
    return found;
  }

  function seekTo(t) {
    if (video.readyState >= 1) {
      video.currentTime = t;
    } else {
      pendingTime = t;
    }
  }

  video.addEventListener('loadedmetadata', function () {
    if (pendingTime !== null) {
      video.currentTime = pendingTime;
      pendingTime = null;
    }
  });

  video.addEventListener('timeupdate', function () {
    var i = currentIndex();
    if (i >= 0) setCurrent(i);
  });

  function playerOnScreen() {
    var r = video.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= window.innerHeight;
  }

  shots.forEach(function (shot, i) {
    shot.addEventListener('click', function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();

      seekTo(parseFloat(shot.getAttribute('data-time')));
      setCurrent(i);

      if (!playerOnScreen()) {
        video.scrollIntoView({
          block: 'center',
          behavior: reduceMotion.matches ? 'auto' : 'smooth'
        });
      }

      var playing = video.play();
      if (playing && typeof playing.catch === 'function') playing.catch(function () {});
    });
  });
})();


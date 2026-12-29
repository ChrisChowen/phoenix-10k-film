/* The race drawn from its finish times.

   TIMES is the first 250 finish times in the race's results, in seconds, in the order people finished.
   They come from Run Britain's results page as the Internet Archive saved it on 2 August 2021. There was a second page
   of results that the archive didn't keep, so the last few people home aren't here. No names are kept with the times.

   The drawing has everybody start together and run at one steady pace, out for half their time and back for the other
   half. That isn't how it went, and the page says so. */
(function () {
  var TIMES = [
    1844, 1906, 1960, 1974, 2006, 2027, 2033, 2047, 2056, 2062, 2066, 2073, 2093, 2101, 2102, 2106, 2117, 2153,
    2159, 2162, 2169, 2170, 2179, 2182, 2195, 2201, 2203, 2205, 2209, 2209, 2211, 2211, 2215, 2215, 2223, 2232,
    2235, 2238, 2245, 2249, 2254, 2256, 2262, 2271, 2273, 2274, 2278, 2296, 2298, 2302, 2313, 2336, 2340, 2344,
    2348, 2348, 2363, 2367, 2370, 2372, 2375, 2377, 2382, 2382, 2387, 2397, 2398, 2408, 2412, 2416, 2420, 2427,
    2432, 2437, 2437, 2444, 2445, 2446, 2450, 2450, 2452, 2456, 2468, 2474, 2475, 2477, 2490, 2496, 2500, 2505,
    2506, 2518, 2534, 2535, 2544, 2555, 2559, 2569, 2579, 2583, 2586, 2593, 2595, 2603, 2605, 2615, 2617, 2620,
    2622, 2627, 2641, 2641, 2641, 2642, 2646, 2647, 2648, 2649, 2655, 2655, 2657, 2659, 2661, 2668, 2670, 2671,
    2672, 2676, 2678, 2678, 2679, 2682, 2690, 2692, 2696, 2714, 2715, 2727, 2728, 2739, 2741, 2745, 2750, 2751,
    2755, 2760, 2773, 2786, 2789, 2796, 2799, 2804, 2805, 2807, 2820, 2822, 2840, 2840, 2845, 2852, 2862, 2862,
    2865, 2866, 2870, 2872, 2875, 2879, 2880, 2882, 2894, 2901, 2901, 2918, 2919, 2920, 2927, 2927, 2927, 2927,
    2928, 2931, 2931, 2931, 2943, 2959, 2963, 2968, 2970, 2987, 2992, 2994, 3000, 3005, 3007, 3014, 3015, 3023,
    3027, 3039, 3041, 3061, 3066, 3070, 3073, 3075, 3083, 3092, 3098, 3105, 3117, 3123, 3128, 3133, 3135, 3138,
    3164, 3171, 3189, 3193, 3196, 3202, 3206, 3210, 3220, 3236, 3238, 3240, 3245, 3249, 3250, 3253, 3257, 3275,
    3304, 3311, 3327, 3344, 3365, 3383, 3394, 3407, 3414, 3415, 3423, 3445, 3454, 3467, 3472, 3473
  ];
  var LAST = 58 * 60;            // the drawing stops at 58 minutes, just after the last time in the list
  var SPEED = 110;               // seconds of race for each second on the screen
  var COLOURS = ['#fdf3df', '#46b9c4', '#ff6b57', '#ffd66b', '#a9d3bd', '#f0a6b9'];

  var canvas = document.getElementById('field');
  var slider = document.getElementById('minute');
  var button = document.getElementById('run');
  var clock = document.getElementById('clock');
  if (!canvas || !canvas.getContext) return;
  var pen = canvas.getContext('2d');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var t = 0, playing = false, before = 0, W = 0, H = 0;
  var untouched = true;          // it opens part way through, and the first press goes back to the start

  // each runner keeps the same place across the promenade, the same colour, and the same place in the pile
  var pile = {}, tallest = 0;
  var runners = TIMES.map(function (time, i) {
    var m = Math.floor(time / 60);
    pile[m] = (pile[m] || 0) + 1;
    tallest = Math.max(tallest, pile[m]);
    return { time: time, across: (i * .6180339) % 1, colour: COLOURS[(i * 31) % COLOURS.length], minute: m, up: pile[m] - 1 };
  });

  function two(n) { return (n < 10 ? '0' : '') + n; }

  function size() {
    var k = window.devicePixelRatio || 1;
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * k; canvas.height = H * k;
    pen.setTransform(k, 0, 0, k, 0, 0);
    draw();
  }

  function draw() {
    var small = W < 600, r = small ? 2.2 : 3.6;
    var left = small ? 14 : 30, right = W - left, prom = H * (small ? .4 : .44);
    var laneTop = small ? 26 : 34, half = (prom - laneTop) / 2;
    pen.clearRect(0, 0, W, H);
    // the turn on the left and the arch on the right
    pen.font = '600 ' + (small ? 14 : 16) + 'px Archivo, system-ui, sans-serif';
    pen.fillStyle = '#fdf3df'; pen.textBaseline = 'alphabetic';
    pen.textAlign = 'left'; pen.fillText('Carats Café, 5K', left - 8, laneTop - 12);
    pen.textAlign = 'right'; pen.fillText('Hove Lawns, start and finish', right + 8, laneTop - 12);
    pen.strokeStyle = 'rgba(253,243,223,.3)'; pen.lineWidth = 1; pen.setLineDash([4, 6]);
    pen.beginPath(); pen.moveTo(left, laneTop + half); pen.lineTo(right, laneTop + half); pen.stroke(); pen.setLineDash([]);
    pen.fillStyle = '#d3242c'; pen.fillRect(right, laneTop, 5, prom - laneTop);
    // the minutes along the bottom
    var first = 30, count = 28, step = (right - left) / count, foot = H - 26;
    var tall = Math.min((foot - prom - 24) / tallest, r * 2.3);
    pen.strokeStyle = 'rgba(253,243,223,.4)'; pen.beginPath(); pen.moveTo(left, foot + .5); pen.lineTo(right, foot + .5); pen.stroke();
    pen.fillStyle = '#fdf3df';
    for (var m = first; m < first + count; m += small ? 10 : 5) {
      pen.textAlign = m === first ? 'left' : 'center';
      pen.fillText(m + (m === first ? ' min' : ''), m === first ? left - 8 : left + (m - first + .5) * step, H - 6);
    }
    pen.textAlign = 'left'; pen.fillStyle = 'rgba(253,243,223,.75)';
    pen.fillText('Out', left - 8, laneTop + half - 9); pen.fillText('Back', left - 8, prom - 6);
    var home = 0, out_there = [];
    runners.forEach(function (p) {
      if (t >= p.time) {
        home += 1;
        pen.fillStyle = p.colour;
        pen.beginPath(); pen.arc(left + (p.minute - first + .5) * step, foot - tall * (p.up + .5) - 1, Math.min(r, tall * .46), 0, 7); pen.fill();
        return;
      }
      var gone = t / p.time, out = gone < .5;
      var x = right - (out ? gone * 2 : 2 - gone * 2) * (right - left);
      var y = laneTop + (out ? 0 : half) + 6 + p.across * (half - 12);
      out_there.push([x, y, p.colour]);
    });
    // every shadow goes down first, so that nobody's shadow falls on somebody else
    pen.strokeStyle = 'rgba(0,0,0,.5)'; pen.lineWidth = r * 1.5; pen.lineCap = 'round';
    out_there.forEach(function (p) { pen.beginPath(); pen.moveTo(p[0], p[1]); pen.lineTo(p[0] + r * 4.2, p[1] + r * 2.4); pen.stroke(); });
    out_there.forEach(function (p) { pen.fillStyle = p[2]; pen.beginPath(); pen.arc(p[0], p[1], r, 0, 7); pen.fill(); });
    var s = Math.floor(t);
    var words = Math.floor(s / 60) + ':' + two(s % 60) + ' after the start, ' +
      (home === 0 ? 'and nobody is back yet.' : home === TIMES.length ? 'and all 250 are back.' : 'and ' + home + ' of the 250 ' + (home === 1 ? 'is' : 'are') + ' back.');
    clock.textContent = words;
    slider.value = Math.round(t);
    slider.setAttribute('aria-valuetext', words);
  }

  function stop() { playing = false; button.textContent = t >= LAST ? 'Run it again' : 'Run the race'; }

  function frame(now) {
    if (!playing) return;
    if (before) t = Math.min(LAST, t + (now - before) / 1000 * SPEED);
    before = now;
    draw();
    if (t >= LAST) { stop(); return; }
    requestAnimationFrame(frame);
  }

  button.addEventListener('click', function () {
    if (playing) { stop(); return; }
    if (untouched || t >= LAST) t = 0;
    untouched = false;
    playing = true; before = 0; button.textContent = 'Pause';
    requestAnimationFrame(frame);
  });
  slider.addEventListener('input', function () { untouched = false; t = +slider.value; stop(); draw(); });

  // if somebody has asked for less movement, there's no button and the slider does it
  function motion() { button.hidden = still.matches; if (still.matches) stop(); }
  if (still.addEventListener) still.addEventListener('change', motion);
  motion();
  document.getElementById('field-tools').hidden = false;
  canvas.hidden = false;
  window.addEventListener('resize', size);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  t = 40 * 60;
  size();
})();

/* The drawings in the lessons without a clock with hands: an hourglass, a candle, a sundial, a digital clock, and a day.

   WickFigures.draw(holder, figure, tr) puts one in an element. `figure` is data from lessons.js:
     {type: "glass", turns: 3}                   an hourglass, and how many times its sand has run through
     {type: "candle", parts: 6, gone: 2}         a candle in equal parts, some of them burnt
     {type: "sundial", time: 540}                a sundial and the sun
     {type: "digital", time: 635, as: "12"}      a digital clock ("12", "24", or "ampm" with its AM and PM)
     {type: "day", time: 450, as: "24"}          a whole day as a strip of sky, with the clock (or both) under it
     {type: "pair", times: [585, 605], as: "12"} two clocks side by side (as: "both": the same time, 12 and 24 hours)
     {type: "scale"}, {type: "units"}            pictures for one page each
   With `play` the learner can move it with a slider; with `tick` a button moves it on by that many minutes; with
   `say` the time is written in words under it. Nothing moves by itself.
   Each has words for screen readers (fig.* in lang/). Colours are in learn.css. */
(function () {
  "use strict";
  var L = window.WickLessons, count = 0;

  function make(tag, cls, parent, words) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (words !== undefined) e.textContent = words;
    if (parent) parent.appendChild(e);
    return e;
  }
  function svg(holder, cls, box, inside, label) {
    var e = make("div", "fig-svg " + cls, holder);
    // The markup is all from this file: numbers and class names, never words from anywhere else.
    e.innerHTML = '<svg viewBox="' + box + '" role="img" focusable="false">' + inside + "</svg>";
    e.firstChild.setAttribute("aria-label", label);
    return e.firstChild;
  }
  function n(x) { return Math.round(x * 100) / 100; }
  function point(cx, cy, r, deg) {
    var a = deg * Math.PI / 180;
    return [n(cx + r * Math.sin(a)), n(cy - r * Math.cos(a))];
  }
  function path(cls, d) { return '<path class="' + cls + '" d="' + d + '"/>'; }
  function rect(cls, x, y, w, h, r) {
    return '<rect class="' + cls + '" x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" rx="' + (r || 0) + '"/>';
  }
  function circle(cls, x, y, r) { return '<circle class="' + cls + '" cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '"/>'; }

  // The Togetherings flame, with its foot at (x, y)
  function flame(x, y, s) {
    return '<g transform="translate(' + n(x) + " " + n(y - 9.6 * s) + ") scale(" + s + ')">'
      + path("f-flame", "M-.4-11.2C.6-7.4 3-5.4 3.7-2.8C4.8-4.1 5.4-5.9 5.4-8.2C7.5-4.8 8-1.6 8 1.6A8 8 0 0 1-8 1.6C-8-.8-7.6-2.7-6.4-4.7C-6.1-3.1-5.4-1.9-4.3-1.1C-4.4-4.9-1.6-7.2-.4-11.2z")
      + path("f-flame-in", "M0-2.6C1.3.4 3.9 1.8 3.9 4.7A3.9 3.9 0 0 1-3.9 4.7C-3.9 1.8-1.3.4 0-2.6z") + "</g>";
  }

  // ---- The hourglass --------------------------------------------------------------------------

  function glass(holder, f, tr) {
    var id = "wickGlass" + (count += 1);
    var shape = "M22 24C22 62 52 68 52 90C52 112 22 118 22 156H98C98 118 68 112 68 90C68 68 98 62 98 24z";
    var inside = '<clipPath id="' + id + '"><path d="' + shape + '"/></clipPath>'
      + rect("f-metal", 12, 20, 7, 140) + rect("f-metal", 101, 20, 7, 140) + path("f-glass", shape)
      + '<g clip-path="url(#' + id + ')">' + path("f-sand", "M0 48Q60 54 120 48V90H0z") + rect("f-sand", 58.4, 86, 3.2, 70)
      + path("f-sand", "M10 156C30 150 52 128 60 128S90 150 110 156z") + "</g>" + path("f-line", shape)
      + rect("f-metal", 6, 10, 108, 15, 5) + rect("f-metal", 6, 155, 108, 15, 5);
    var e = svg(holder, "fig-glass", "0 0 120 180", inside, f.turns ? tr("fig.glass_turns", { n: f.turns }) : tr("fig.glass"));
    if (f.turns) {
      var row = make("div", "fig-turns", holder);
      row.setAttribute("aria-hidden", "true");
      for (var i = 0; i < f.turns; i++) make("span", "fig-turn", row, "↻");
    }
    return e;
  }

  // ---- The candle -----------------------------------------------------------------------------

  function candle(holder, f, tr) {
    var part = 22, top = 30, all = f.parts * part, foot = top + all, y = top + f.gone * part, inside = "", i;
    // What's burnt away stays as a dashed outline, so its parts can be counted
    if (f.gone) {
      inside += rect("f-burnt", 60, top, 40, f.gone * part);
      for (i = 1; i < f.gone; i++) inside += path("f-burnt", "M60 " + (top + i * part) + "H100");
    }
    if (f.gone < f.parts) {
      inside += path("f-wax", "M60 " + (y + 4) + "Q60 " + y + " 64 " + y + "H96Q100 " + y + " 100 " + (y + 4) + "V" + foot + "H60z");
      for (i = f.gone + 1; i < f.parts; i++) inside += path("f-band", "M60 " + (top + i * part) + "H100");
    }
    if (f.gone < f.parts) inside += path("f-wick", "M80 " + y + "v-7") + flame(80, y - 3, 1.25);
    inside += path("f-metal", "M34 " + foot + "H126Q122 " + (foot + 16) + " 104 " + (foot + 16) + "H56Q38 " + (foot + 16) + " 34 " + foot + "z")
      + '<circle class="f-ring" cx="134" cy="' + (foot + 5) + '" r="8"/>';
    return svg(holder, "fig-candle", "20 0 130 " + (foot + 22), inside, tr("fig.candle", { parts: f.parts, gone: f.gone }));
  }

  // ---- The sundial ----------------------------------------------------------------------------
  // Seen from above with north at the top, as on the equator's sundials and north of it: the sun goes from the right
  // (east) to the left (west), so its shadow goes the other way, from 6 on the left, over 12, to 6 on the right.

  function sundial(holder, f, tr) {
    var inside = circle("f-stone", 120, 128, 92) + circle("f-stone-in", 120, 128, 84), hour, p, q;
    var turn = (f.time / 60 - 12) * 15;
    for (hour = 6; hour <= 18; hour++) {
      p = point(120, 128, 84, (hour - 12) * 15); q = point(120, 128, hour % 3 ? 74 : 70, (hour - 12) * 15);
      inside += path("f-mark", "M" + p.join(" ") + "L" + q.join(" "));
      p = point(120, 128, 61, (hour - 12) * 15);
      inside += '<text class="f-num" x="' + p[0] + '" y="' + p[1] + '">' + L.hour12(hour * 60) + "</text>";
    }
    p = point(120, 128, 80, turn);
    var a = point(120, 128, 5, turn + 90), b = point(120, 128, 5, turn - 90);
    inside += path("f-shadow", "M" + a.join(" ") + "L" + p.join(" ") + "L" + b.join(" ") + "z") + circle("f-stick", 120, 128, 7);
    p = point(120, 128, 108, turn + 180);
    inside += circle("f-sun-glow", p[0], p[1], 20) + circle("f-sun", p[0], p[1], 12);
    var h = f.time / 60;
    return svg(holder, "fig-sundial", "0 26 240 232", inside,
      tr("fig.sundial", { n: L.hour12(Math.round(h) * 60) }));
  }

  // ---- The digital clock ----------------------------------------------------------------------

  var LIT = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg", " ": "" };
  function digit(ch, x) {
    var on = LIT[ch], out = "";
    function across(k, y) { out += path(on.indexOf(k) >= 0 ? "f-on" : "f-off", "M" + (x + 5) + " " + y + "l4-4h16l4 4l-4 4h-16z"); }
    function down(k, dx, y) { out += path(on.indexOf(k) >= 0 ? "f-on" : "f-off", "M" + (x + dx) + " " + y + "l4 4v18l-4 4l-4-4v-18z"); }
    across("a", 44); across("g", 74); across("d", 104);
    down("f", 4, 46); down("e", 4, 76); down("b", 30, 46); down("c", 30, 76);
    return out;
  }
  function digital(holder, f, tr) {
    var h = Math.floor(f.time / 60), m = f.time % 60, shown = f.as === "24" ? L.two(h) : L.hour12(f.time) < 10 ? " " + L.hour12(f.time) : String(L.hour12(f.time));
    var word = L.sayTime(f.time, f.as, tr), half = f.as === "ampm", wide = half ? 262 : 224;
    var inside = '<ellipse class="f-metal" cx="' + wide * .2 + '" cy="146" rx="13" ry="8"/><ellipse class="f-metal" cx="' + wide * .8 + '" cy="146" rx="13" ry="8"/>'
      + rect("f-wood", 3, 6, wide - 6, 138, 20) + rect("f-metal", 16, 19, wide - 32, 112, 12) + rect("f-screen", 24, 27, wide - 48, 96, 7)
      + digit(shown.charAt(0), 32) + digit(shown.charAt(1), 71) + circle("f-on", 112, 64, 4) + circle("f-on", 112, 84, 4)
      + digit(L.two(m).charAt(0), 121) + digit(L.two(m).charAt(1), 160);
    if (half) {
      inside += '<text class="f-half ' + (h < 12 ? "f-on" : "f-off") + '" x="216" y="56">AM</text><text class="f-half ' + (h < 12 ? "f-off" : "f-on") + '" x="216" y="92">PM</text>';
    }
    return svg(holder, "fig-digital" + (half ? " fig-digital-half" : ""), "0 0 " + wide + " 156", inside, tr("fig.digital", { time: word }));
  }

  // ---- The day --------------------------------------------------------------------------------
  // A timeline from midnight to midnight, left to right, with the sun or the moon marking the time. It isn't a view of
  // the sky (the lessons' wide pictures are), so the sun stays at one height.

  function day(holder, f, tr) {
    var id = "wickSky" + (count += 1), x = 12 + f.time / 1440 * 296, up = f.time > 330 && f.time < 1110;
    var stops = [[0, "night"], [.2, "night"], [.26, "dawn"], [.34, "day"], [.66, "day"], [.76, "dawn"], [.84, "night"], [1, "night"]];
    var inside = '<defs><linearGradient id="' + id + '">' + stops.map(function (s) { return '<stop offset="' + s[0] + '" class="f-sky-' + s[1] + '"/>'; }).join("")
      + "</linearGradient></defs>" + '<rect x="12" y="8" width="296" height="74" rx="10" fill="url(#' + id + ')"/>';
    [[30, 24], [58, 52], [44, 70], [250 + 34, 26], [264, 60], [298, 66], [20, 56]].forEach(function (s) { inside += circle("f-star", s[0], s[1], 1.6); });
    var y = 34;
    inside += up ? circle("f-sun", x, y, 10) : path("f-moon", "M" + n(x + 3.5) + " " + n(y - 9.4) + "a10 10 0 1 0 5.9 12.9a8 8 0 0 1-5.9-12.9z");
    var at = [0, 6, 12, 18, 24];
    at.forEach(function (h) {
      var px = 12 + h / 24 * 296;
      inside += path("f-tick", "M" + n(px) + " 82v7");
      var words = f.as === "ampm" ? String(h % 12 || 12) : h === 24 ? "00" : L.two(h);
      inside += '<text class="f-hour" x="' + n(Math.min(300, Math.max(20, px))) + '" y="103">' + words + "</text>";
    });
    if (f.as !== "24") {
      inside += path("f-half-line", "M160 8V82") + '<text class="f-half-name" x="86" y="74">AM</text><text class="f-half-name" x="234" y="74">PM</text>';
    }
    inside += path("f-pointer", "M" + n(x) + " 84l5 8h-10z");
    svg(holder, "fig-day", "0 0 320 110", inside, tr("fig.day", { time: L.sayTime(f.time, f.as === "24" ? "24" : "ampm", tr) }));
    var clocks = make("div", "fig-pair", holder);
    if (f.as !== "ampm") digital(clocks, { time: f.time, as: "24" }, tr);
    if (f.as !== "24") digital(clocks, { time: f.time, as: "ampm" }, tr);
  }

  // ---- Pictures for one page each ---------------------------------------------------------------

  function scale(holder, f, tr) {
    var inside = "", rows = [["fig.short", 6], ["fig.medium", 60], ["fig.longest", 200]];
    rows.forEach(function (r, i) {
      inside += rect("f-bar f-bar-" + i, 92, 14 + i * 36, r[1], 20, 6) + '<text class="f-row" x="84" y="' + (29 + i * 36) + '">' + "</text>";
    });
    var e = svg(holder, "fig-scale", "0 0 300 120", inside, tr("fig.scale"));
    [].forEach.call(e.querySelectorAll("text"), function (x, i) { x.textContent = tr(rows[i][0]); });
    return e;
  }
  function units(holder, f, tr) {
    var box = make("ul", "fig-units", holder);
    box.setAttribute("aria-label", tr("fig.units"));
    [["seconds", 60, "minutes"], ["minutes", 60, "hours"], ["hours", 24, "days"]].forEach(function (u) {
      var li = make("li", null, box);
      make("b", null, li, String(u[1]));
      make("span", null, li, tr("count." + u[0]));
      make("i", null, li, "=");
      make("b", null, li, "1");
      make("span", null, li, tr("count.one_" + u[2]));
    });
    return box;
  }
  function pair(holder, f, tr) {
    var box = make("div", "fig-pair" + (f.as === "both" ? "" : " fig-pair-same"), holder);
    f.times.forEach(function (t, i) { digital(box, { time: t, as: f.as === "both" ? (i ? "24" : "ampm") : f.as }, tr); });
    return box;
  }

  var DRAW = { glass: glass, candle: candle, sundial: sundial, digital: digital, day: day, scale: scale, units: units, pair: pair };

  // What each slider changes: [the word for it, smallest, largest, step, the figure's part it is, what it says]
  var PLAY = {
    sundial: ["fig.move_sun", 360, 1080, 60, "time", function (f, tr) { return tr("fig.sundial", { n: L.hour12(f.time) }); }],
    candle: ["fig.burn", 0, 6, 1, "gone", function (f, tr) { return tr("fig.candle", { parts: f.parts, gone: f.gone }); }],
    day: ["fig.move_day", 0, 1425, 15, "time", function (f, tr) { return L.sayTime(f.time, f.as === "24" ? "24" : "ampm", tr); }]
  };

  function draw(holder, figure, tr) {
    holder.textContent = "";
    if (!figure) return;
    var f = {}, k;
    for (k in figure) if (Object.prototype.hasOwnProperty.call(figure, k)) f[k] = figure[k];
    var box = make("div", "fig fig-type-" + f.type, holder), said = null;
    function again() {
      box.textContent = "";
      DRAW[f.type](box, f, tr, figure);
      if (said) said.textContent = L.sayTime(f.time, "spoken", tr);
    }
    if (f.say) said = make("p", "fig-said", holder);
    if (f.play) {
      var p = PLAY[f.type], label = make("label", "fig-slider", holder), input;
      make("span", null, label, tr(p[0]));
      input = make("input", null, label);
      input.type = "range"; input.min = p[1]; input.max = p[2]; input.step = p[3]; input.value = f[p[4]];
      var words = function () {
        input.setAttribute("aria-valuetext", p[5](f, tr));
      };
      words();
      input.addEventListener("input", function () {
        f[p[4]] = figure[p[4]] = Number(input.value);     // kept on the page's figure, so a new language draws it the same
        again();
        words();
      });
    }
    if (f.tick) {
      var row = make("div", "buttons fig-tick", holder), start = figure.start === undefined ? (figure.start = f.time) : figure.start;
      var on = make("button", "small", row, tr("tick." + f.tick)), back = make("button", "small quiet", row, tr("tick.back"));
      on.type = back.type = "button";
      var go = function (t) {
        f.time = figure.time = t;
        again();
        EduGame.say(L.sayTime(t, f.as, tr));
      };
      on.addEventListener("click", function () {
        var t = L.wrap(f.time + f.tick);
        go(f.as === "12" ? 60 + (t - 60 + 1440) % 720 : t);
      });
      back.addEventListener("click", function () { go(start); });
    }
    again();
  }

  /** Adds drawings, {type: function (holder, figure, tr, kept)}, and what their sliders change (as in PLAY). `kept` is the
      page's own figure: what's put there stays when the language changes. */
  function add(drawings, sliders) {
    var k;
    for (k in drawings) if (Object.prototype.hasOwnProperty.call(drawings, k)) DRAW[k] = drawings[k];
    for (k in sliders) if (Object.prototype.hasOwnProperty.call(sliders, k)) PLAY[k] = sliders[k];
  }

  window.WickFigures = { draw: draw, add: add, make: make, svg: svg,
    help: function () { return true; } };              // whether clocks with hands show clock help: game.js says
})();

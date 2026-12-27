/* What's behind a lesson, and the candle that burns down during a quiz.

   Each unit has a place of its own (style.css): outdoors for the first, a clock shelf for the second, and a clock's enamel
   face for the third. Only the first one moves: a quiz is one day there. The sun rises at the first question, is highest in the
   middle, and sets at the last one, and the results are at night. The Learn pages are just before sunrise.

   var scene = WickScene.make({sky: element, candle: element});     // the website's menu says menu: true, and has no candle
   scene.unit("intro");            // "intro", "reading", or "using"
   scene.learn();                  // before sunrise, no candle
   scene.question(0, 10);          // the first of 10 questions: the sun, the sky, the hills, and the candle go there together
   scene.results();                // night, and the candle is out
   scene.fit();                    // again, after the page's layout changed

   Going on takes 1.5 seconds. When the device asks for less motion, everything changes at once. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", MOVE = 1500, count = 0;
  // The same skies as the lessons' pictures (SKY in tools/pictures.py): 0 is sunrise, 0.5 noon, 1 sunset, 1.3 night, and
  // -0.3 before sunrise. Last, how much darker each is on the dark theme: a little by day, so that it still looks like day.
  var SKY = [
    [-0.3, ["#1a3d4a", "#23525f", "#3d7473", "#a9a27a", "#eeb56c"], ["#2c6266", "#1c4650", "#12343d"], 0.42],
    [0, ["#2c5f77", "#5f9ca0", "#a5bd9f", "#f6c37c", "#ffe2a6"], ["#3a7168", "#275751", "#183f40"], 0.2],
    [0.18, ["#3f8dab", "#79bcc4", "#b9d8c6", "#f0dfb4", "#f8e7bd"], ["#4f8f76", "#35725f", "#21544b"], 0.17],
    [0.5, ["#2f86b2", "#5fb0ce", "#98d0d9", "#c4e3dc", "#d5eadd"], ["#5a9f78", "#3d8063", "#285f4e"], 0.17],
    [0.8, ["#3a7f9f", "#7cb0b0", "#c2c7a0", "#efc788", "#f7d79a"], ["#5a8c66", "#3d6e55", "#275244"], 0.17],
    [1, ["#274a60", "#5f7476", "#b9835e", "#ee9a55", "#ffc676"], ["#3c5f58", "#294648", "#193236"], 0.2],
    [1.3, ["#0a1a29", "#103243", "#1f505a", "#5b6d63", "#b98a5c"], ["#17404a", "#0f2e38", "#0a2029"], 0.3]
  ];
  var STOPS = [0, 0.45, 0.75, 0.92, 1], DARK = "#06121c", INK = "#391812";

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name), k;
    for (k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function between(x) { return Math.max(0, Math.min(1, x)); }
  function round(x) { return Math.round(x * 10) / 10; }
  function mix(a, b, u) {
    return "#" + [1, 3, 5].map(function (i) {
      var p = parseInt(a.substr(i, 2), 16), q = parseInt(b.substr(i, 2), 16), s = Math.round(p + (q - p) * u).toString(16);
      return s.length < 2 ? "0" + s : s;
    }).join("");
  }
  function still() { return !!window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }

  // ---- The sky, the sun, and the hills ----------------------------------------------------------------

  function sky(holder) {
    var id = "wickSky" + (count += 1), svg = el("svg", { "aria-hidden": "true", focusable: "false" }), defs = el("defs", {}, svg);
    var air = el("linearGradient", { id: id + "a", gradientUnits: "userSpaceOnUse", x1: 0, x2: 0, y1: 0 }, defs);
    var stops = STOPS.map(function (at) { return el("stop", { offset: at }, air); });
    var light = el("radialGradient", { id: id + "l" }, defs);
    [[0, "#fff0c4", 0.85], [0.35, "#ffdf9a", 0.4], [1, "#ffdf9a", 0]].forEach(function (s) {
      el("stop", { offset: s[0], "stop-color": s[1], "stop-opacity": s[2] }, light);
    });
    var back = el("rect", { x: 0, y: 0, fill: "url(#" + id + "a)" }, svg);
    var stars = el("g", { fill: "#fff3d6" }, svg), moon = el("image", {}, svg);
    moon.setAttribute("href", "look/moon.svg");
    moon.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", "look/moon.svg");
    var sun = el("g", {}, svg), glow = el("circle", { fill: "url(#" + id + "l)" }, sun), disc = el("circle", {}, sun);
    var land = [0, 1, 2].map(function () { return el("path", {}, svg); });
    holder.appendChild(svg);

    var w = 0, h = 0, base = 0, small = false;
    /** The size of the window, or of the page on a phone, where the hills start, and where there are words with no star behind them. */
    function fit(width, height, horizon, phone, words) {
      w = width; h = height; base = horizon; small = phone;
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      svg.setAttribute("width", w);
      svg.setAttribute("height", h);
      back.setAttribute("width", w);
      back.setAttribute("height", h);
      air.setAttribute("y2", base + 34);
      var across = small ? 640 : w, k = across / 640, up = small ? 0.9 : 1.9, x0 = small ? -125 : 0;
      land.forEach(function (p, n) {
        var d = "M" + (x0 - 10 * k) + " " + (h + 10), x, y;
        for (x = -10; x <= 650; x += 10) {
          y = [296, 316, 338][n] + 13 * Math.sin(x / 95 + n * 2.1) + 7 * Math.sin(x / 41 + n * 1.3);
          d += "L" + round(x0 + x * k) + " " + round(base + (y - 296) * up);
        }
        p.setAttribute("d", d + "V" + (h + 10) + "z");
      });
      stars.textContent = "";
      var seed = 5, moonY = small ? 112 : 104;
      function next() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
      for (var i = 0; i < (small ? 34 : 60); i++) {
        var sx = next() * w, sy = Math.pow(next(), 1.3) * base * 0.72, r = 1 + next() * (small ? 1.3 : 1.8);
        if (words && sx > words.left - 6 && sx < words.right + 6 && sy > words.top - 6 && sy < words.bottom + 6) continue;
        if (Math.abs(sx - w / 2) > 90 || Math.abs(sy - moonY) > 70) el("circle", { cx: round(sx), cy: round(sy), r: round(r) }, stars);
      }
      var size = small ? 150 : 228;
      moon.setAttribute("width", size);
      moon.setAttribute("height", size);
      moon.setAttribute("x", w / 2 - size / 2);
      moon.setAttribute("y", moonY - size / 2);
    }
    function draw(t, dark) {
      var k = 0;
      while (k < SKY.length - 2 && t > SKY[k + 1][0]) k++;
      var a = SKY[k], b = SKY[k + 1], u = between((t - a[0]) / (b[0] - a[0])), shade = dark ? a[3] + (b[3] - a[3]) * u : 0;
      stops.forEach(function (s, i) { s.setAttribute("stop-color", mix(mix(a[1][i], b[1][i], u), DARK, shade)); });
      land.forEach(function (p, i) { p.setAttribute("fill", mix(mix(a[2][i], b[2][i], u), DARK, shade)); });
      // It spends longer near the horizon and the top than on the way, so it's hardly ever behind a question
      function ease(v) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), 0.6); }
      var low = Math.min(1, Math.abs(t - 0.5) * 2), r = (small ? 1.1 : 1.5) * (21 + 9 * low * low * low);
      var foot = base - r * 0.6, top = small ? 102 : 80;
      sun.setAttribute("transform", "translate(" + round(w / 2 + w * (small ? 0.405 : 0.433) * ease(Math.cos(Math.PI * t))) + " "
        + round(foot - (foot - top) * ease(Math.sin(Math.PI * t))) + ")");
      disc.setAttribute("r", round(r));
      disc.setAttribute("fill", t < 0.5 ? mix("#fff0b8", "#ffd27a", low) : mix("#fff0b8", "#ff9d4d", low * low));
      glow.setAttribute("r", round(r * 3.4));
      glow.setAttribute("opacity", round((0.55 + 0.3 * low * low) * between(1 - (t - 1) / 0.2) * between(1 + t / 0.2) * 100) / 100);
      stars.setAttribute("opacity", between(t < 0.5 ? -t / 0.3 : (t - 1) / 0.3));
      moon.setAttribute("opacity", between((t - 1) / 0.3));
      sun.style.display = t < -0.25 || t > 1.25 ? "none" : "";
    }
    return { fit: fit, draw: draw };
  }

  // ---- The candle: ten bands, one for each question ----------------------------------------------------

  function candle(holder) {
    var id = "wickCandle" + (count += 1), bands = "", i;
    for (i = 1; i < 10; i++) bands += '<path d="M-15.5 ' + -17 * i + "Q0 " + (-17 * i + 5) + " 15.5 " + -17 * i + '"/>';
    // The markup is all from this file: shapes and numbers, no words.
    holder.innerHTML = '<svg viewBox="-96 -240 170 286" aria-hidden="true" focusable="false"><defs>'
      + '<linearGradient id="' + id + 'c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3a878"/><stop offset=".22" stop-color="#d9814f"/><stop offset=".55" stop-color="#b85f33"/><stop offset="1" stop-color="#8f3f1c"/></linearGradient>'
      + '<radialGradient id="' + id + 'g"><stop offset="0" stop-color="#ffd27a" stop-opacity=".95"/><stop offset=".35" stop-color="#f59a35" stop-opacity=".55"/><stop offset="1" stop-color="#f08a24" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + id + 'f" gradientUnits="userSpaceOnUse" cx="0" cy="4.6" r="15.2"><stop offset="0" stop-color="#fff0a8"/><stop offset=".32" stop-color="#fdcb3a"/><stop offset=".62" stop-color="#f59420"/><stop offset=".9" stop-color="#d9611a"/><stop offset="1" stop-color="#c44f16"/></radialGradient>'
      + '<clipPath id="' + id + 'w"><rect x="-30" y="-200" width="60" height="260"/></clipPath></defs>'
      + '<circle class="candle-lit" r="60" fill="url(#' + id + 'g)"/><g stroke="' + INK + '">'
      + '<ellipse cy="22" rx="62" ry="17" fill="url(#' + id + 'c)" stroke-width="6"/><ellipse cy="16" rx="50" ry="10" fill="#8a3d1b" stroke="none"/>'
      + '<circle cx="-76" cy="16" r="13" fill="none" stroke-width="15"/><circle cx="-76" cy="16" r="13" fill="none" stroke="#d9814f" stroke-width="6"/>'
      + '<rect x="-24" y="-6" width="48" height="22" rx="5" fill="url(#' + id + 'c)" stroke-width="5"/></g>'
      + '<g clip-path="url(#' + id + 'w)"><rect x="-18" y="-190" width="36" height="190" fill="#fffaf0" stroke="' + INK + '" stroke-width="5"/>'
      + '<g fill="none" stroke="#c0683a" stroke-width="4.5">' + bands + "</g></g>"
      + '<g class="candle-top"><ellipse rx="18" ry="4.5" fill="#fffaf0" stroke="' + INK + '" stroke-width="4.5"/><path d="M0 0v-9" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>'
      // The Togetherings flame
      + '<g class="candle-lit" transform="translate(0 -25.2) scale(2.1)"><path d="M-.4-11.2C.6-7.4 3-5.4 3.7-2.8C4.8-4.1 5.4-5.9 5.4-8.2C7.5-4.8 8-1.6 8 1.6A8 8 0 0 1-8 1.6C-8-.8-7.6-2.7-6.4-4.7C-6.1-3.1-5.4-1.9-4.3-1.1C-4.4-4.9-1.6-7.2-.4-11.2z" fill="url(#' + id + 'f)" stroke="' + INK + '" stroke-width="3" paint-order="stroke" stroke-linejoin="round"/>'
      + '<path d="M0-2.6C1.3.4 3.9 1.8 3.9 4.7A3.9 3.9 0 0 1-3.9 4.7C-3.9 1.8-1.3.4 0-2.6z" fill="#fff6d8"/></g>'
      + '<path class="candle-smoke" d="M0-14c-14-16 14-26 2-44c-9-14 8-22 4-36" fill="none" stroke="#b9c4bd" stroke-width="5" stroke-linecap="round" opacity=".75"/></g></svg>';
    var wax = holder.querySelector("clipPath rect"), tip = holder.querySelector(".candle-top"), glow = holder.querySelector("circle.candle-lit");
    return { draw: function (burnt) {
      var top = -(17 * (10 - burnt) + 8), out = burnt > 9.9;
      wax.setAttribute("y", round(top));
      tip.setAttribute("transform", "translate(0 " + round(top) + ")");
      glow.setAttribute("cy", round(top - 26));
      [].forEach.call(holder.querySelectorAll(".candle-lit"), function (e) { e.style.display = out ? "none" : ""; });
      holder.querySelector(".candle-smoke").style.display = out ? "" : "none";
      holder.classList.toggle("out", out);
    } };
  }

  // ---- Both together ---------------------------------------------------------------------------------------

  function make(o) {
    var where = "", air = null, wax = o.candle ? candle(o.candle) : null, t = -0.3, burnt = 0, frame = 0;

    function draw() {
      if (wax) wax.draw(burnt);
      if (air) air.draw(t, document.documentElement.getAttribute("data-theme") === "dark");
    }
    function fit() {
      if (!air) return;
      var head = document.getElementById("head"), words = head ? head.getBoundingClientRect() : null, phone = window.innerWidth <= 760, bird = document.getElementById("bird").getBoundingClientRect(), box = o.sky.parentNode;
      // On a phone the page is taller than the window, and the hills start behind the rooster, not at a part of the page
      if (phone && o.menu) air.fit(window.innerWidth, box.scrollHeight, box.scrollHeight - 110, true, words);
      else if (phone) air.fit(window.innerWidth, Math.max(window.innerHeight, box.scrollHeight), Math.max(200, bird.top + window.pageYOffset + bird.height * 0.45), true);
      else air.fit(o.sky.clientWidth || window.innerWidth, o.sky.clientHeight || window.innerHeight, (o.sky.clientHeight || window.innerHeight) * 0.75, false, words);
      draw();
    }
    function go(to, burn) {
      cancelAnimationFrame(frame);
      if (still() || to < t || burn < burnt) { t = to; burnt = burn; fit(); draw(); return; }
      var t0 = t, b0 = burnt, start = 0;
      fit();
      frame = requestAnimationFrame(function step(now) {
        if (!start) start = now;
        var u = between((now - start) / MOVE), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(2 - 2 * u, 2) / 2;
        t = t0 + (to - t0) * e;
        burnt = b0 + (burn - b0) * e;
        draw();
        if (u < 1) frame = requestAnimationFrame(step);
      });
    }
    window.addEventListener("resize", fit);
    document.addEventListener("edugame:textsizechange", fit);
    if (window.MutationObserver) new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return {
      unit: function (name) {
        if (name === where) return;
        where = name;
        o.sky.textContent = "";
        air = name === "intro" ? sky(o.sky) : null;
        fit();
      },
      learn: function () { go(-0.3, 0); },
      question: function (n, of) { go(n / (of - 1), n * 10 / of); },
      results: function () { go(1.3, 10); },
      fit: fit
    };
  }

  window.WickScene = { make: make };
})();

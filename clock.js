/* The clock face: an SVG drawing with an hour hand and a minute hand that move together.

   var clock = WickClock.make(document.getElementById("clock"), {words: EduGame.t, onchange: fn});
   clock.set(270);            // half past four
   clock.interactive(true);   // the learner can drag the hands, or use the arrow keys on them
   clock.help(true);          // coloured hands, minute numbers, and the part of the hour gone by
   clock.ghost(270);          // the right answer drawn over the learner's, in dashes (null hides it)
   clock.snap(15);            // the step the hands move in, in minutes (the level's)
   clock.whole(true);         // the hour hand goes from hour to hour, and leaves the minutes alone
   clock.since(180);          // clock help shades from a time to the time shown, and shows where the long hand was
   clock.seconds(35);         // a thin hand for the seconds (null hides it)
   clock.interactive("second");   // only that hand moves ("hour", "minute", or "second")
   opts: prompt (the id of the question's element, when the hands are its answer), numerals "roman" or "roman4" (IIII for 4), hidden (a number to show as "?"), ring: false (clock help without
   the minutes round the edge, when they'd give the answer), bare: true (a face without hands), and carry: true (the
   thin hand takes the minutes on when it passes 12). */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var T = window.WickTimes, count = 0;

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function point(deg, r) {
    var a = deg * Math.PI / 180;
    return { x: +(Math.sin(a) * r).toFixed(2), y: +(-Math.cos(a) * r).toFixed(2) };
  }

  // The part of the hour gone by: a slice from 12 (or from where the minute hand was) round to the minute hand.
  function slice(deg, from) {
    if (deg <= 0) return "";
    if (deg >= 360) deg = 359.99;
    var a = point(from || 0, 100), p = point((from || 0) + deg, 100);
    return "M0 0 L" + a.x + " " + a.y + " A100 100 0 " + (deg > 180 ? 1 : 0) + " 1 " + p.x + " " + p.y + " Z";
  }

  function hand(svg, kind, length, width, about) {
    var g = el("g", { "class": "hand " + kind, "data-hand": kind }, svg);
    el("line", { "class": "hand-hit", x1: 0, y1: 0, x2: 0, y2: -length - 8 }, g);
    if (kind === "second") el("line", { "class": "hand-line", x1: 0, y1: 16, x2: 0, y2: -length, "stroke-width": width }, g);
    else {
      // An arrow, with a ring on it. The short hand is wider, so the two can be told apart without their colours.
      var short = kind === "hour", neck = length - (short ? 19 : 14), w = short ? 9 : 6;
      el("line", { "class": "hand-line", x1: 0, y1: 13, x2: 0, y2: -neck, "stroke-width": width }, g);
      el("path", { "class": "hand-tip", d: "M" + -w + " " + (2 - neck) + "L0 " + -length + "L" + w + " " + (2 - neck) + "L0 " + (7 - neck) + "z" }, g);
      el("circle", { "class": "hand-eye", cx: 0, cy: short ? -22 : -44, r: short ? 5 : 4 }, g);
    }
    if (about) g.setAttribute("aria-describedby", about);     // the question, for a screen reader's "where am I" key
    el("circle", { "class": "hand-knob", cx: 0, cy: 3 - length, r: kind === "second" ? 8 : 10 }, g);
    return g;
  }

  function make(holder, opts) {
    var words = opts.words, onchange = opts.onchange || function () {};
    var time = 0, canMove = false, helping = false, ghostTime = null, dragging = null, snap = T.SNAP;
    var since = null, secs = null, ghostSecs = null, whole = false, numerals = opts.numerals || "arabic", labels = [];
    function name(n) { return T.numeral(n, numerals); }
    function moves(which) { return canMove === which || (canMove === true && which !== "second"); }

    var svg = el("svg", { viewBox: "-125 -125 250 250", "class": "clock", role: "group" });
    // The colours of the metal and the enamel: each clock has its own, as one from a hidden clock wouldn't be drawn
    var id = "wickClock" + (count += 1), defs = el("defs", {}, svg);
    [["m", "linearGradient", { x1: 0, y1: 0, x2: 1, y2: 1 }, ["0 #f3a878", ".22 #d9814f", ".55 #b85f33", ".85 #8f3f1c", "1 #b85f33"]],
      ["i", "linearGradient", { x1: 0, y1: 0, x2: 1, y2: 1 }, ["0 #8a3d1b", ".55 #b85f33", "1 #e8935f"]],
      ["f", "radialGradient", { cx: 0.42, cy: 0.36, r: 0.75 }, ["0 #fffdf7", ".7 #fdf2dc", "1 #ecd6b0"]]].forEach(function (g) {
      g[2].id = id + g[0];
      var e = el(g[1], g[2], defs);
      g[3].forEach(function (s) { el("stop", { offset: s.split(" ")[0], "stop-color": s.split(" ")[1] }, e); });
    });
    el("circle", { "class": "rim-edge", r: 124.5 }, svg);
    el("circle", { r: 120.5, fill: "url(#" + id + "m)" }, svg);
    el("circle", { "class": "rim-in", r: 109, fill: "url(#" + id + "i)" }, svg);
    el("circle", { "class": "rim-band", r: 119.5 }, svg);
    el("circle", { "class": "rim-edge", r: 102.5 }, svg);
    el("circle", { "class": "face", r: 100, fill: "url(#" + id + "f)" }, svg);
    var gone = el("path", { "class": "gone", d: "" }, svg);
    for (var i = 0; i < 60; i++) {
      var a = point(i * 6, 97), b = point(i * 6, i % 5 ? 92 : 87.5);
      el("line", { "class": i % 5 ? "tick" : "tick big", x1: a.x, y1: a.y, x2: b.x, y2: b.y }, svg);
    }
    // Numbers are sized in the clock's own units (font-size attributes, not CSS), so they keep their place on
    // the face; they grow with the Text size option because the whole clock does (.clock-holder, in rem).
    for (var h = 1; h <= 12; h++) {
      var p = point(h * 30, 71);
      labels[h] = el("text", { "class": "numeral", x: p.x, y: p.y, "font-size": 20 }, svg);
    }
    function writeNumbers() {
      labels.forEach(function (e, h) {
        e.textContent = h === opts.hidden ? "?" : name(h);
        e.setAttribute("font-size", numerals === "arabic" || h === opts.hidden ? 20 : 17);
      });
    }
    writeNumbers();
    var ring = el("g", { "class": "minute-ring", "aria-hidden": "true" }, svg);
    for (var m = 0; m < 60; m += 5) {
      var q = point(m * 6, 111);
      el("text", { x: q.x, y: q.y, "font-size": 10 }, ring).textContent = (m < 10 ? "0" : "") + m;
    }
    var ghostG = el("g", { "class": "ghost", "aria-hidden": "true" }, svg);
    var ghostHour = el("line", { x1: 0, y1: 0, x2: 0, y2: -52 }, ghostG);
    var ghostMinute = el("line", { x1: 0, y1: 0, x2: 0, y2: -84 }, ghostG);
    var ghostSecond = el("line", { "class": "ghost-second", x1: 0, y1: 0, x2: 0, y2: -88 }, ghostG);
    var was = el("line", { "class": "was", x1: 0, y1: 0, x2: 0, y2: -84, "aria-hidden": "true" }, svg);
    var hourHand = hand(svg, "hour", 54, 9, opts.prompt);
    var minuteHand = hand(svg, "minute", 90, 5.5, opts.prompt);
    var secondHand = hand(svg, "second", 91, 2.6, opts.prompt);
    el("circle", { "class": "cap", r: 7 }, svg);
    el("circle", { "class": "cap-in", r: 3 }, svg);
    holder.appendChild(svg);

    function describe(t) {
      var h = T.hourOf(t), m = T.minuteOf(t);
      var hour = m === 0 ? words("desc.hour_at", { n: name(h) }) : words("desc.hour_between", { a: name(h), b: name(T.nextHour(h)) });
      // Between two numbers, the small marks after the last one (never the minutes themselves).
      function at(which, x) {
        return x % 5 ? words("desc." + which + "_past", { n: x % 5, a: name(Math.floor(x / 5) || 12) })
          : words("desc." + which + "_at", { n: name(x / 5 || 12) });
      }
      return { hour: hour, minute: at("minute", m), second: secs === null ? "" : at("second", secs) };
    }

    function draw() {
      var ang = T.angles(time), s = secs || 0;
      ang.minute += s / 10;                    // the long hand creeps on to the next mark as the seconds go by
      ang.hour += s / 120;
      hourHand.setAttribute("transform", "rotate(" + ang.hour + ")");
      minuteHand.setAttribute("transform", "rotate(" + ang.minute + ")");
      secondHand.setAttribute("transform", "rotate(" + s * 6 + ")");
      secondHand.style.display = secs === null ? "none" : "";
      gone.setAttribute("d", helping && !opts.bare ? slice(secs === null ? ang.minute : s * 6) : "");
      was.style.display = helping && since !== null ? "" : "none";
      if (helping && since !== null) {
        var first = T.minuteOf(since) * 6;
        was.setAttribute("transform", "rotate(" + first + ")");
        gone.setAttribute("d", slice(T.wrap(time - since) * 6, first));
      }
      svg.setAttribute("class", "clock" + (helping ? " helping" : "") + (canMove ? " moving" : "")
        + (typeof canMove === "string" ? " only only-" + canMove : "") + (opts.ring === false ? " no-ring" : "")
        + (opts.bare ? " bare" : "") + (numerals === "arabic" ? "" : " roman"));
      ghostG.style.display = ghostTime === null && ghostSecs === null ? "none" : "";
      ghostHour.style.display = ghostMinute.style.display = ghostTime === null ? "none" : "";
      ghostSecond.style.display = ghostSecs === null ? "none" : "";
      if (ghostSecs !== null) ghostSecond.setAttribute("transform", "rotate(" + ghostSecs * 6 + ")");
      if (ghostTime !== null) {
        var g = T.angles(ghostTime);
        ghostHour.setAttribute("transform", "rotate(" + g.hour + ")");
        ghostMinute.setAttribute("transform", "rotate(" + g.minute + ")");
      }
      label();
    }

    // What the clock shows, in words a screen reader reads out: where the hands point, never the time
    // itself (reading it is the learner's job).
    function label() {
      var d = describe(time);
      svg.setAttribute("aria-label", words("clock_label") + (opts.bare ? "" : " " + d.hour + " " + d.minute + (d.second && " " + d.second)));
      [[hourHand, "hour", d.hour], [minuteHand, "minute", d.minute], [secondHand, "second", d.second]].forEach(function (x) {
        var g = x[0], second = x[1] === "second";
        if (moves(x[1])) {
          g.setAttribute("tabindex", "0");
          g.setAttribute("role", "slider");
          g.setAttribute("aria-label", words("hand." + x[1]));
          g.setAttribute("aria-valuemin", "0");
          g.setAttribute("aria-valuemax", second ? "59" : String(T.wrap(-snap)));
          g.setAttribute("aria-valuenow", String(second ? secs : time));
          g.setAttribute("aria-valuetext", x[2]);
        } else {
          ["tabindex", "role", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"]
            .forEach(function (n) { g.removeAttribute(n); });
        }
      });
    }

    function move(t) {
      t = T.wrap(t);
      if (t === time) return;
      time = t;
      draw();
      onchange(time, secs);
    }
    /** Moves the thin hand `by` seconds. */
    function moveSecond(by) {
      if (!by) return;
      var all = secs + by;
      secs = (all + 60) % 60;
      if (opts.carry && all !== secs) time = T.wrap(time + (all > secs ? 1 : -1));
      draw();
      onchange(time, secs);
    }
    function drag(deg) {
      if (dragging !== "second") { move(T.dragTo(time, dragging, deg, snap, whole)); return; }
      var by = (Math.round(deg / 6) + 120) % 60 - secs;
      moveSecond(by > 30 ? by - 60 : by < -30 ? by + 60 : by);
    }

    function angleAt(e) {
      var pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      var local = pt.matrixTransform(svg.getScreenCTM().inverse());
      return { deg: Math.atan2(local.x, -local.y) * 180 / Math.PI, r: Math.sqrt(local.x * local.x + local.y * local.y) };
    }

    svg.addEventListener("pointerdown", function (e) {
      if (!canMove) return;
      var a = angleAt(e);
      if (a.r > 125) return;
      var on = e.target.closest ? e.target.closest("[data-hand]") : null;
      // Pressing a hand takes that hand; pressing elsewhere on the face takes the minute hand near the
      // edge and the hour hand nearer the middle, so small screens don't need an exact touch.
      dragging = typeof canMove === "string" ? canMove : on ? on.getAttribute("data-hand") : (a.r < 60 ? "hour" : "minute");
      svg.setPointerCapture(e.pointerId);
      drag(a.deg);
      e.preventDefault();
    });
    svg.addEventListener("pointermove", function (e) {
      if (dragging) drag(angleAt(e).deg);
    });
    function stop() { dragging = null; }
    svg.addEventListener("pointerup", stop);
    svg.addEventListener("pointercancel", stop);

    [[hourHand, "hour"], [minuteHand, "minute"], [secondHand, "second"]].forEach(function (x) {
      x[0].addEventListener("keydown", function (e) {
        if (!moves(x[1])) return;
        if (e.key === "Enter" && opts.onenter) { e.preventDefault(); opts.onenter(); return; }
        var by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
        // Page Up and Page Down move five minutes at a time, for levels that step one minute at a time.
        var page = { PageUp: 1, PageDown: -1 }[e.key];
        if (!by && !page) return;
        e.preventDefault();
        if (x[1] === "second") { moveSecond(by || page * 5); return; }
        move(by ? T.step(time, x[1], by, snap) : T.step(time, x[1], page, Math.max(snap, 5)));
      });
    });

    draw();
    return {
      svg: svg,
      set: function (t) { time = T.wrap(t); draw(); },
      get: function () { return time; },
      interactive: function (on) { canMove = on || false; dragging = null; draw(); },
      help: function (on) { helping = !!on; draw(); },
      ghost: function (t, s) {
        ghostTime = t === null || t === undefined ? null : T.wrap(t);
        ghostSecs = s === undefined ? null : s;
        draw();
      },
      snap: function (n) { snap = n || T.SNAP; draw(); },
      since: function (t) { since = t === null || t === undefined ? null : T.wrap(t); draw(); },
      whole: function (on) { whole = !!on; },
      seconds: function (s) { secs = s === undefined ? null : s; draw(); },
      numerals: function (style) { numerals = style; writeNumbers(); draw(); },
      focusHand: function (which) {
        if (moves(which)) (which === "hour" ? hourHand : which === "minute" ? minuteHand : secondHand).focus();
      },
      redraw: draw,
      describe: describe
    };
  }

  window.WickClock = { make: make };
})();

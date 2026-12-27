/* Drawings for the lessons on analog clocks (analog.js), added to figures.js:

     {type: "clock", time: 270}      a clock with hands (clock.js), with more, all optional:
        play      true (both hands), "hour", "minute", or "second": the learner can move them, `snap` minutes at a time
        tick      a button that moves it on: minutes, or "second"; run: a button that lets the seconds go by
        say       what's under it: true (the time in words), "minutes", "seconds", or "hms" (hours, minutes, and seconds)
        digital   a digital clock with the same time; sec: a thin hand for the seconds; legend: what each hand shows
        numerals  "roman" or "roman4" (IIII for 4); swap: a button that changes between them; hidden: a number left out
        quarters  lines that cut the face in four; sides: "to" and "past" on their halves; sky: "day" or "night"
        since     clock help shades the time gone by from this time, not from 12
        help      false: no coloured hands; ring: false: without the minutes round the edge; bare: no hands
     {type: "letters"}               I, V, and X
     {type: "roman", n: 24, max: 100}   a number and how it's written, with a slider (or list: [the numbers it has])
   What the learner does is kept on the figure, so it's drawn the same in another language. Nothing moves by itself: the
   seconds only run after the learner presses the button, and stop with it. */
(function () {
  "use strict";
  var T = window.WickTimes, L = window.WickLessons, F = window.WickFigures, NS = "http://www.w3.org/2000/svg";

  function make(tag, cls, parent, words) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (words !== undefined) e.textContent = words;
    if (parent) parent.appendChild(e);
    return e;
  }
  function button(cls, parent, words, run) {
    var b = make("button", cls, parent, words);
    b.type = "button";
    b.addEventListener("click", run);
    return b;
  }
  function draw(tag, attrs, parent, before) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    parent.insertBefore(e, before || null);
    return e;
  }

  /** stand: where the clock itself goes, when that isn't with its words and buttons (on the shelf, in the second unit). */
  function clock(holder, f, tr, stand) {
    var said = null, digital = null, later = null;
    if (f.sky) sky(make("div", "fig", stand || holder), f.sky, tr);
    var box = make("div", "fig fig-clock", stand || holder);
    var c = WickClock.make(box, { words: tr, numerals: f.numerals, hidden: f.hidden, ring: f.ring, bare: f.bare, carry: true, onchange: changed });
    var start = f.start || (f.start = { time: f.time, sec: f.sec });
    if (f.quarters) {
      var at = c.svg.querySelector(".tick");
      draw("path", { "class": "quarter-lines", d: "M0-100V100M-100 0H100" }, c.svg, at);
    }
    if (f.sides) {
      draw("text", { "class": "clock-side", x: -106, y: -100, "font-size": 15 }, c.svg).textContent = tr("side.to");
      draw("text", { "class": "clock-side", x: 106, y: -100, "font-size": 15 }, c.svg).textContent = tr("side.past");
    }
    c.snap(f.snap || (f.play === "hour" ? 60 : 5));
    c.whole(true);
    c.seconds(f.sec);
    c.set(f.time);
    c.help(f.help !== false && !f.off);      // off: the learner turned clock help off
    if (f.since !== undefined) c.since(f.since);
    if (f.play) c.interactive(f.play);

    if (f.legend) {
      var legend = make("p", "legend", holder);
      make("span", "key-hour", legend, tr("legend.hour"));
      make("span", "key-minute", legend, tr("legend.minute"));
      if (f.sec !== undefined) make("span", "key-second", legend, tr("legend.second"));
    }
    if (f.say) said = make("p", "fig-said", holder);
    if (f.digital) digital = make("div", "fig-pair", holder);
    if (f.play) make("p", "hint", holder, tr(f.play === true ? "set_hint" : "hint." + f.play));

    function words() {
      return f.say === "minutes" ? tr("minutes", { n: T.minuteOf(f.time) }) : f.say === "seconds" ? tr("seconds", { n: f.sec })
        : f.say === "hms" ? L.sayTime(f.time * 60 + f.sec, "hms", tr) : T.phrase(f.time, tr);
    }
    function under() {
      if (said) said.textContent = words();
      // Any 12-hour time will do for the digital clock: minutes after midnight, from 1:00 to 12:59
      if (digital) F.draw(digital, { type: "digital", time: f.time < 60 ? f.time + 720 : f.time, as: "12" }, tr);
    }
    function changed(t, s) {
      f.time = t;
      if (s !== null) f.sec = s;
      under();
      if (!said) return;
      clearTimeout(later);                       // said once the hand rests, not at every step
      later = setTimeout(function () { if (document.contains(box)) EduGame.say(words()); }, 500);
    }
    function go(t, s) {
      f.time = T.wrap(t);
      f.sec = s;
      c.seconds(s);
      c.set(f.time);
      under();
    }
    function second() { go(f.time + (f.sec === 59 ? 1 : 0), (f.sec + 1) % 60); }
    under();

    if (f.tick || f.run || f.swap) {
      var row = make("div", "buttons fig-tick", holder), timer = null;
      if (f.tick) button("small", row, tr("tick." + f.tick), function () {
        if (f.tick === "second") second(); else go(f.time + f.tick, f.sec);
        EduGame.say(said ? words() : c.svg.getAttribute("aria-label"));
      });
      if (f.run) var run = button("small", row, tr("run.start"), function () {
        if (timer) stop();
        else {
          timer = setInterval(function () { if (document.contains(box)) second(); else stop(); }, 1000);
          run.textContent = tr("run.stop");
        }
      });
      if (f.swap) button("small", row, tr("swap_four"), function () {
        f.numerals = f.numerals === "roman" ? "roman4" : "roman";
        c.numerals(f.numerals);
        EduGame.say(tr("clock_four", { four: T.numeral(4, f.numerals) }));
      });
      else button("small quiet", row, tr("tick.back"), function () { if (timer) stop(); go(start.time, start.sec); });
    }
    function stop() {
      clearInterval(timer);
      timer = null;
      run.textContent = tr("run.start");
    }
  }

  function sky(box, name, tr) {
    var night = name === "night", e = make("div", "fig-sky fig-sky-" + name, box);
    e.innerHTML = '<svg viewBox="0 0 120 44" role="img" focusable="false"><rect width="120" height="44" rx="10" class="sky-' + name + '"/>'
      + (night ? '<path class="f-moon" d="M66 8a15 15 0 1 0 9 20a12 12 0 0 1-9-20z"/><circle class="f-star" cx="22" cy="14" r="1.8"/><circle class="f-star" cx="38" cy="32" r="1.8"/><circle class="f-star" cx="98" cy="13" r="1.8"/><circle class="f-star" cx="90" cy="34" r="1.8"/>'
        : '<circle class="f-sun" cx="60" cy="22" r="13"/>') + "</svg>";
    e.firstChild.setAttribute("aria-label", tr("fig.sky_" + name));
  }

  function letters(holder, f, tr) {
    var list = make("ul", "fig fig-letters", holder);
    [1, 5, 10].forEach(function (n) {
      var li = make("li", null, list);
      make("b", "roman-text", li, T.roman(n));
      make("span", null, li, "= " + n);
    });
  }

  function roman(holder, f, tr) {
    var box = make("div", "fig fig-roman", holder), list = f.list, label = make("label", "fig-slider", holder);
    make("span", null, label, tr("fig.move_number"));
    var input = make("input", null, label);
    input.type = "range";
    input.min = list ? 0 : 1;
    input.max = list ? list.length - 1 : f.max;
    input.step = 1;
    input.value = list ? list.indexOf(f.n) : f.n;
    function again() {
      var r = T.roman(f.n), sum = WickAnalog.sum(f.n);
      box.textContent = "";
      make("p", "roman-number", box, String(f.n));
      make("p", "roman-text roman-big", box, r);
      make("p", "roman-sum", box, sum === String(f.n) ? "\u00a0" : sum + " = " + f.n);
      input.setAttribute("aria-valuetext", f.n + ": " + r.split("").join(" "));     // letter by letter, not as a word
    }
    input.addEventListener("input", function () {
      f.n = list ? list[Number(input.value)] : Number(input.value);
      again();
    });
    again();
  }

  F.add("clock", clock);
  F.add("letters", letters);
  F.add("roman", roman);
})();

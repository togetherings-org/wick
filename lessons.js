/* The lessons with Learn pages: what the pages say and practise, and their quizzes. The first unit's are here, and the
   third unit's are in using-time.js, which adds them with WickLessons.add().
   No drawing here, so tests can run it in Node (tests/lessons_test.js).

   A lesson has pages. A page has a title and words (lang/: learn.<page>.title, learn.<page>.text), a figure to look at
   or play with (figures.js), and the kinds of task to practise there. Then the quiz: ten new questions, `quiz` saying
   how many of each kind. A review has only a quiz.

   Here a time is minutes after midnight, 0 to 1439, and midnight is 0: never test a time for truth.

   A task is what tasks.js shows:
     kind     "choose" (one of choices), "order" (tap the choices in order), "set" (set a digital clock), "hands"
              (set a clock with hands: its times are times.js's, minutes after 12:00), or "feel" (press when you think some seconds have gone: only to try, never in a quiz)
     prompt, subject, explain   words, as text() below reads them; subject is a line under the prompt
     figure   a drawing for figures.js, or null
     choices  [{value, text}], answer: a value (or for "order", the values in order; for "set", a time)
     topic    the lesson it belongs to
   Words are {w: a word in lang/, v: its variables}, {time: minutes, as: how to say it}, or {minutes: a length of time},
   so they can be said again when the language changes. */
(function (root) {
  "use strict";

  var DAY = 1440, NOON = 720;
  var T = typeof module !== "undefined" && module.exports ? require("./times.js") : root.WickTimes;

  var LESSONS = [
    { id: "measuring-time",
      pages: [
        { id: "long", figure: { type: "scale" }, practice: ["compare", "order"] },
        { id: "steady", figure: { type: "glass", turns: 0 }, practice: ["timer", "timer"] },
        { id: "sundial", figure: { type: "sundial", time: 9 * 60, play: true }, practice: ["sundial", "sundial", "shadow"] },
        { id: "candle", figure: { type: "candle", parts: 6, gone: 2, play: true }, practice: ["candle", "left", "glass"] },
        { id: "units", figure: { type: "units" }, practice: ["feel", "unit", "fact"] }
      ],
      quiz: { compare: 1, order: 1, timer: 1, sundial: 1, shadow: 1, candle: 1, left: 1, glass: 1, unit: 1, fact: 1 } },
    { id: "digital-clocks",
      pages: [
        { id: "parts", figure: { type: "digital", time: 635, as: "12" }, practice: ["part", "part"] },
        { id: "say", figure: { type: "digital", time: 425, as: "12", say: true }, practice: ["say", "hear"] },
        { id: "next", figure: { type: "digital", time: 657, as: "12", tick: 1 }, practice: ["next", "next"] },
        { id: "first", figure: { type: "pair", times: [585, 605], as: "12" }, practice: ["first", "first"] },
        { id: "set", figure: null, practice: ["set", "set"] }
      ],
      quiz: { part: 1, say: 1, hear: 1, next: 2, first: 2, set: 3 } },
    { id: "24-hour-clock",
      pages: [
        { id: "day", figure: { type: "day", time: 450, as: "24", play: true }, practice: ["zero", "partofday"] },
        { id: "after12", figure: { type: "digital", time: 700, as: "24", tick: 60 }, practice: ["next24", "later24"] },
        { id: "parts24", figure: { type: "day", time: 1110, as: "24", play: true }, practice: ["partofday", "partofday", "first24"] },
        { id: "set24", figure: { type: "digital", time: 545, as: "24" }, practice: ["set24", "set24"] }
      ],
      quiz: { zero: 1, next24: 2, later24: 1, partofday: 3, first24: 1, set24: 2 } },
    { id: "am-and-pm",
      pages: [
        { id: "halves", figure: { type: "day", time: 510, as: "ampm", play: true }, practice: ["half", "half"] },
        { id: "to12", figure: { type: "day", time: 935, as: "both", play: true }, practice: ["to12", "to12"] },
        { id: "to24", figure: { type: "pair", times: [1235, 1235], as: "both" }, practice: ["to24", "setpm"] },
        { id: "twelve", figure: { type: "day", time: 720, as: "both", play: true }, practice: ["twelve", "twelve24", "twelve"] },
        { id: "order12", figure: { type: "pair", times: [700, 780], as: "ampm" }, practice: ["first12", "first12"] }
      ],
      quiz: { half: 2, to12: 2, to24: 1, setpm: 1, twelve: 1, twelve24: 1, first12: 2 } },
    { id: "review-1", review: true,
      quiz: { measure: 2, unit: 1, next: 1, set: 1, next24: 1, partofday: 1, setpm: 1, to12: 1, twelve: 1 } }
  ];
  var QUESTIONS = 10;

  // ---- Words ----------------------------------------------------------------------------------

  function w(key, vars) { return { w: key, v: vars }; }
  function at(t, as) { return { time: t, as: as }; }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function wrap(t) { return ((t % DAY) + DAY) % DAY; }
  function hour12(t) { return Math.floor(t / 60) % 12 || 12; }

  /** A time in words, in the language of tr (EduGame.t):
        "12"     as a 12-hour clock shows it, without a.m. or p.m.: 7:05
        "24"     as a 24-hour clock shows it: 07:05
        "ampm"   as a 12-hour clock shows it: 7:05 a.m. (AM and PM in French, as the clocks there show it)
        "said"   as people say which half of the day it is: 7:05 a.m., in French "7 h 05 du matin"
        "spoken" the numbers in words: seven oh five
        "hands"  as a clock with hands is read: five past 7 */
  function sayTime(t, as, tr) {
    var h = Math.floor(t / 60), m = t % 60, v = { h: h, hh: two(h), mm: two(m), m: m, n: h };
    if (as === "24") return tr("time24", v);
    if (as === "hands") return T.phrase(t % NOON, tr);
    if (as === "spoken") {
      var names = tr("number_words").split("|");
      return tr(m === 0 ? "spoken.hour" : m < 10 ? "spoken.few" : "spoken.more", { h: names[hour12(t)], m: names[m], n: hour12(t) });
    }
    v.h = v.n = hour12(t);
    if (as === "12") return tr("digital", v);
    if (as === "ampm") return tr(t < NOON ? "ampm.am" : "ampm.pm", v);
    if (h === 0) return tr(m === 0 ? "said.midnight" : "said.after_midnight", v);
    if (h === 12) return tr(m === 0 ? "said.noon" : "said.after_noon", v);
    return tr(h < 12 ? "said.morning" : h < 18 ? "said.afternoon" : "said.evening", v);
  }

  /** Words said in a language: a {w, v}, a {time, as}, or something already said. */
  function text(x, tr) {
    if (x === null || x === undefined) return "";
    if (typeof x !== "object") return String(x);
    if (x.time !== undefined) return sayTime(x.time, x.as, tr);
    if (x.minutes !== undefined) return T.duration(x.minutes, tr);
    var vars = {};
    for (var k in x.v || {}) if (Object.prototype.hasOwnProperty.call(x.v, k)) {
      vars[k] = typeof x.v[k] === "object" ? text(x.v[k], tr) : x.v[k];
    }
    return tr(x.w, vars).replace(/([^.])\.\.(?!\.)/g, "$1.");      // "It's 3:05 p.m." has one full stop, not two
  }

  // ---- Making questions -------------------------------------------------------------------------

  // The same small random number maker as times.js: a seed gives the same questions every time, for tests.
  function random(seed) {
    if (seed === undefined) return Math.random;
    var s = seed >>> 0 || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  function between(rnd, a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function one(rnd, list) { return list[Math.floor(rnd() * list.length)]; }
  function shuffle(rnd, list) {
    list = list.slice();
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1)), x = list[i];
      list[i] = list[j]; list[j] = x;
    }
    return list;
  }
  function choose(prompt, choices, answer, explain, more) {
    var q = { kind: "choose", prompt: prompt, choices: choices, answer: answer, explain: explain, figure: null, subject: null };
    for (var k in more || {}) q[k] = more[k];
    return q;
  }
  /** Choices from times, the right one first: each way of saying a time shown once, up to four, shuffled. */
  function times(rnd, list, as) {
    var seen = {}, out = [];
    list.forEach(function (t) {
      if (out.length < 4 && !seen[t]) { seen[t] = true; out.push({ value: String(t), text: at(t, as) }); }
    });
    return shuffle(rnd, out);
  }
  /** Numbers to choose from, smallest first, so they're easy to look through. */
  function numbers(list, key) {
    var seen = {}, out = [];
    list.forEach(function (n) { if (n > 0 && !seen[n] && out.length < 4) { seen[n] = true; out.push(n); } });
    return out.sort(function (a, b) { return a - b; }).map(function (n) {
      return { value: String(n), text: key ? w(key, { n: n }) : n };
    });
  }
  /** Minutes that aren't on the hour, and don't look like it. */
  function someMinutes(rnd) { return one(rnd, [5, 8, 10, 12, 15, 20, 24, 25, 30, 35, 40, 45, 48, 50, 55]); }

  // Things that take time, shortest first, with about how many seconds. Two are only compared when one takes at
  // least five times as long, so there's no doubt.
  var THINGS = [["clap", 1], ["wash", 30], ["teeth", 120], ["rice", 1200], ["match", 6600], ["school", 21600],
    ["sleep", 32400], ["plant", 8000000]];
  var UNITS = ["seconds", "minutes", "hours", "days"];
  var UNIT_OF = [["race", "seconds"], ["breath", "seconds"], ["teeth", "minutes"], ["rice", "minutes"], ["wash_clothes", "minutes"],
    ["school", "hours"], ["sleep", "hours"], ["plant", "days"], ["moon", "days"]];
  var STEADY = ["drip", "sand", "shadow", "swing"], UNSTEADY = ["cars", "dog", "birds", "visitors", "wind"];
  function apart(a, b) { return Math.max(a[1], b[1]) >= 5 * Math.min(a[1], b[1]); }
  function thing(x) { return { value: x[0], text: w("thing." + x[0]) }; }

  // What happens when, for a.m. and p.m.: hours that leave no doubt.
  var EVENTS = [["sunrise", 6, 20], ["breakfast", 7, 15], ["start", 8, 0], ["asleep", 2, 30], ["break", 10, 30],
    ["home", 15, 10], ["sunset", 18, 40], ["supper", 19, 30], ["bed", 21, 0], ["lunch", 13, 0]];

  /** Three times and which is the earliest (or the latest). */
  function first(rnd, list, as) {
    var latest = rnd() < .4, sorted = list.slice().sort(function (a, b) { return a - b; });
    var right = latest ? sorted[2] : sorted[0];
    return choose(w(latest ? "ask.latest" : "ask.earliest"), times(rnd, list, as), String(right),
      w(as === "ampm" ? "why.first12" : "why.first", { a: at(sorted[0], as), b: at(sorted[1], as), c: at(sorted[2], as) }));
  }
  function setClock(rnd, answer, as, prompt, explain) {
    var from = as === "24" ? wrap(answer + between(rnd, 2, 4) * (rnd() < .5 ? 60 : -60)) : 60 + (answer - 60 + between(rnd, 2, 4) * 60) % 720;
    from = from - from % 60 + one(rnd, [0, 10, 20, 30, 40, 50].filter(function (m) { return m !== answer % 60; }));
    return { kind: "set", as: as, prompt: prompt, from: from, answer: answer, explain: explain, figure: null, subject: null, choices: null };
  }

  var MAKE = {
    // -- How we measure time
    compare: function (rnd) {
      var a, b, longer = rnd() < .6;
      do { a = one(rnd, THINGS); b = one(rnd, THINGS); } while (!apart(a, b));
      var big = a[1] > b[1] ? a : b, small = big === a ? b : a;
      return choose(w(longer ? "ask.longer" : "ask.shorter"), shuffle(rnd, [thing(a), thing(b)]), (longer ? big : small)[0],
        w("why.longer", { a: w("thing." + big[0]), b: w("thing." + small[0]) }));
    },
    order: function (rnd) {
      var pick;
      do {
        pick = shuffle(rnd, THINGS).slice(0, 3).sort(function (a, b) { return a[1] - b[1]; });
      } while (!apart(pick[0], pick[1]) || !apart(pick[1], pick[2]));
      var names = pick.map(function (x) { return w("thing." + x[0]); });
      return { kind: "order", prompt: w("ask.order"), subject: null, figure: null, choices: shuffle(rnd, pick).map(thing),
        answer: pick.map(function (x) { return x[0]; }), explain: w("why.order", { a: names[0], b: names[1], c: names[2] }) };
    },
    timer: function (rnd) {
      var good = one(rnd, STEADY), bad = shuffle(rnd, UNSTEADY).slice(0, 2);
      return choose(w("ask.timer"), shuffle(rnd, [good].concat(bad)).map(function (x) { return { value: x, text: w("timer." + x) }; }),
        good, w("why.timer", { a: w("timer." + good) }));
    },
    sundial: function (rnd) {
      var h = between(rnd, 7, 17), t = h * 60;
      var near = shuffle(rnd, [h - 1, h + 1, h + 2, h - 2, h - 3, h + 3].filter(function (x) { return x >= 6 && x <= 18; })).slice(0, 3);
      return choose(w("ask.sundial"), [h].concat(near).sort(function (a, b) { return a - b; }).map(function (x) {
        return { value: String(x * 60), text: w("time.0", { n: x % 12 || 12, h: x % 12 || 12 }) };
      }), String(t), w("why.sundial", { n: h % 12 || 12, time: w("time.0", { n: h % 12 || 12, h: h % 12 || 12 }) }), { figure: { type: "sundial", time: t } });
    },
    shadow: function (rnd) {
      var ask = one(rnd, ["never", "cloud", "moves"]);
      return choose(w("shadow." + ask), shuffle(rnd, ["a", "b", "c"]).map(function (x) { return { value: x, text: w("shadow." + ask + "." + x) }; }),
        "a", w("shadow." + ask + ".why"));
    },
    candle: function (rnd) {
      var gone = between(rnd, 2, 5), parts = Math.min(8, gone + between(rnd, 1, 4));
      return choose(w("ask.candle"), numbers([gone, parts - gone, gone + 1, gone - 1, parts], "hours"), String(gone),
        w("why.candle", { n: gone, time: w("hours", { n: gone }) }), { figure: { type: "candle", parts: parts, gone: gone } });
    },
    left: function (rnd) {
      var left = between(rnd, 2, 5), parts = Math.min(8, left + between(rnd, 1, 4));
      return choose(w("ask.left"), numbers([left, parts - left, left + 1, left - 1, parts], "hours"), String(left),
        w("why.left", { n: left, time: w("hours", { n: left }) }), { figure: { type: "candle", parts: parts, gone: parts - left } });
    },
    glass: function (rnd) {
      var each = one(rnd, [2, 3, 5, 10]), turns = between(rnd, 2, 5), all = each * turns;
      return choose(w("ask.glass", { each: w("minutes", { n: each }), n: turns }), numbers([all, each + turns, all + each, all - each, each], "minutes"),
        String(all), w("why.glass", { n: turns, each: w("minutes", { n: each }), all: w("minutes", { n: all }) }), { figure: { type: "glass", turns: turns } });
    },
    unit: function (rnd) {
      var x = one(rnd, UNIT_OF);
      return choose(w("ask.unit"), UNITS.map(function (u) { return { value: u, text: w("unit." + u) }; }), x[1],
        w("why.unit." + x[1], { a: w("thing." + x[0]) }), { subject: w("thing." + x[0]) });
    },
    fact: function (rnd) {
      var f = one(rnd, [["minute", 60], ["hour", 60], ["day", 24]]);
      return choose(w("ask.fact." + f[0]), numbers([f[1], 12, 24, 60, 100]), String(f[1]), w("why.fact"));
    },
    feel: function () { return { kind: "feel", seconds: 10, prompt: w("feel.prompt"), subject: null, figure: null, choices: null, answer: null, explain: null }; },
    // Reading a sundial, a candle, or an hourglass, for the review
    measure: function (rnd) { return MAKE[one(rnd, ["sundial", "candle", "left", "glass"])](rnd); },

    // -- Digital clocks (1:00 to 12:59, which every digital clock shows the same way)
    part: function (rnd) {
      var h = between(rnd, 1, 12), m, hours = rnd() < .5;
      do { m = someMinutes(rnd); } while (m === h || m < 10);
      var t = h * 60 + m, right = hours ? h : m;
      return choose(w(hours ? "ask.part_hours" : "ask.part_minutes"), [{ value: String(h), text: h }, { value: String(m), text: two(m) }], String(right),
        w("why.part", { h: h, mm: two(m) }), { figure: { type: "digital", time: t, as: "12" } });
    },
    say: function (rnd) {
      var h = between(rnd, 1, 12), m = one(rnd, [0, 5, 8, 15, 20, 30, 40, 50]), t = h * 60 + m, o = h % 12 + 1;
      var slips = m === 0 ? [o * 60, h * 60 + 10, h * 60 + 30] : m < 10 ? [h * 60 + m * 10 % 60, o * 60 + m, h * 60 + 10 + m]
        : [o * 60 + m, h * 60 + (m + 10) % 60, h * 60 + (m % 10 || Math.floor(m / 10))];
      return choose(w("ask.say"), times(rnd, [t].concat(slips), "spoken"), String(t), w(m === 0 ? "why.say_hour" : m < 10 ? "why.say_few" : "why.say",
        { time: at(t, "12"), words: at(t, "spoken"), m: m }), { figure: { type: "digital", time: t, as: "12" } });
    },
    hear: function (rnd) {
      var q = MAKE.say(rnd), t = Number(q.answer);
      q.prompt = w("ask.hear"); q.subject = at(t, "spoken"); q.figure = null;
      q.choices.forEach(function (c) { c.text = at(Number(c.value), "12"); });
      return q;
    },
    next: function (rnd) {
      // Never 12:59: what comes next is a matter of 12 or 24 hours, which the next lessons teach.
      var h = between(rnd, 1, 11), m = rnd() < .65 ? 59 : one(rnd, [9, 19, 29, 39, 49]), t = h * 60 + m, right = t + 1;
      var list = m === 59 ? times(rnd, [right, h * 60, (h + 1) * 60 + 1], "12") : times(rnd, [right, (h + 1) * 60, h * 60 + m + 11], "12");
      if (m === 59) list = shuffle(rnd, list.concat([{ value: "x60", text: w("digital", { h: h, mm: "60" }) }]));
      return choose(w("ask.next", { time: at(t, "12") }), list, String(right),
        w(m === 59 ? "why.next_hour" : "why.next", { time: at(t, "12"), next: at(right, "12") }), { figure: { type: "digital", time: t, as: "12" } });
    },
    first: function (rnd) {
      var h = between(rnd, 2, 10), m = someMinutes(rnd);
      // A big number of minutes in an earlier hour, and a small one in a later hour: the slip is to look at the minutes
      var list = [h * 60 + 50 + between(rnd, 0, 8), (h + 1) * 60 + between(rnd, 1, 9), (rnd() < .5 ? h : h + 1) * 60 + Math.min(45, Math.max(12, m))];
      return first(rnd, list, "12");
    },
    set: function (rnd) {
      var t = between(rnd, 1, 12) * 60 + (rnd() < .3 ? between(rnd, 1, 9) : someMinutes(rnd)), words = rnd() < .5;
      return setClock(rnd, t, "12", w("ask.set", { time: at(t, words ? "spoken" : "12") }), w("why.set", { h: hour12(t), mm: two(t % 60) }));
    },

    // -- The 24-hour clock
    zero: function (rnd) {
      var noon = rnd() < .4;
      return choose(w(noon ? "ask.noon24" : "ask.midnight24"), times(rnd, noon ? [NOON, 0, 1320] : [0, NOON, 1080], "24"), noon ? "720" : "0", w("why.zero"));
    },
    next24: function (rnd) {
      var h = one(rnd, [23, 23, 12, 9, 19, 14, 17]), t = h * 60 + 59, right = wrap(t + 1);
      var list = times(rnd, [right, h * 60, h === 23 ? 60 : h === 12 ? 60 : (h + 1) * 60 + 1], "24");
      list = shuffle(rnd, list.concat([h === 23 ? { value: "x24", text: w("time24", { h: 24, hh: "24", mm: "00" }) } : { value: "x60", text: w("time24", { h: h, hh: two(h), mm: "60" }) }]));
      return choose(w("ask.next", { time: at(t, "24") }), list, String(right),
        w(h === 23 ? "why.next_day" : "why.next_hour", { time: at(t, "24"), next: at(right, "24") }), { figure: { type: "digital", time: t, as: "24" } });
    },
    later24: function (rnd) {
      var h = between(rnd, 10, 12), n = between(rnd, 2, 5), m = someMinutes(rnd), t = h * 60 + m, right = t + n * 60;
      return choose(w("ask.later24", { n: n, time: at(t, "24"), hours: w("hours", { n: n }) }), times(rnd, [right, right - NOON, right + 60, right - 60], "24"), String(right),
        w("why.later24", { time: at(right, "24") }), { figure: { type: "digital", time: t, as: "24" } });
    },
    partofday: function (rnd) {
      var p = one(rnd, [["morning", 7, 10], ["afternoon", 13, 16], ["evening", 18, 20], ["night", 0, 3], ["night", 23, 23]]);
      var t = between(rnd, p[1], p[2]) * 60 + someMinutes(rnd);
      return choose(w("ask.partofday"), ["night", "morning", "afternoon", "evening"].map(function (x) { return { value: x, text: w("part." + x) }; }), p[0],
        w("why.part." + p[0], { time: at(t, "24") }), { figure: { type: "digital", time: t, as: "24" } });
    },
    first24: function (rnd) {
      var h = between(rnd, 1, 9);
      return first(rnd, [h * 60 + someMinutes(rnd), (h + 10) * 60 + someMinutes(rnd), (h + 12) * 60 + someMinutes(rnd)], "24");
    },
    set24: function (rnd) {
      var ask = one(rnd, ["bus", "midnight", "plain", "plain"]), h, t;
      if (ask === "midnight") {                          // some minutes after midnight, or an hour before it
        t = one(rnd, [5, 10, 20, 30, 1380]);
        return setClock(rnd, t, "24", t === 1380 ? w("ask.set_before_midnight") : w("ask.set_after_midnight", { minutes: w("minutes", { n: t }) }), w("why.set_midnight", { time: at(t, "24") }));
      }
      h = between(rnd, 13, 22); t = h * 60 + someMinutes(rnd);
      return setClock(rnd, t, "24", w(ask === "bus" ? "ask.set_bus" : "ask.set", { time: at(t, "24") }), w("why.set", { h: two(h), mm: two(t % 60) }));
    },

    // -- a.m. and p.m.
    half: function (rnd) {
      var e = one(rnd, EVENTS), t = e[1] * 60 + e[2], am = t < NOON;
      return choose(w("ask.half"), [{ value: "am", text: w("half.am") }, { value: "pm", text: w("half.pm") }], am ? "am" : "pm",
        w(am ? "why.am" : "why.pm", { time: at(t, "ampm") }), { subject: w("event." + e[0], { time: at(t, "12") }) });
    },
    to12: function (rnd) {
      var h = one(rnd, [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 23, 9, 6]), t = h * 60 + someMinutes(rnd), pm = h > 12;
      var list = pm ? [t, t - NOON, t < 1320 ? t + 120 : t - 120, t >= 840 ? t - 60 : t + 60] : [t, t + NOON, t + 60, t + NOON - 60];
      return choose(w("ask.to12", { time: at(t, "24") }), times(rnd, list, "said"), String(t),
        w(pm ? "why.to12" : "why.to12_am", { a: at(t, "24"), h: h, r: h - 12, b: at(t, "said") }), { figure: { type: "digital", time: t, as: "24" } });
    },
    to24: function (rnd) {
      var h = between(rnd, 13, 23), t = h * 60 + someMinutes(rnd);
      return choose(w("ask.to24", { time: at(t, "said") }), times(rnd, [t, t - NOON, t - 120, wrap(t + 60)], "24"), String(t),
        w("why.to24", { a: at(t, "said"), r: h - 12, h: h, b: at(t, "24") }));
    },
    setpm: function (rnd) {
      var h = between(rnd, 13, 22), t = h * 60 + someMinutes(rnd);
      return setClock(rnd, t, "24", w("ask.setpm", { time: at(t, "said") }), w("why.to24", { a: at(t, "said"), r: h - 12, h: h, b: at(t, "24") }));
    },
    twelve: function (rnd) {
      var noon = rnd() < .5;
      return choose(w(noon ? "ask.noon" : "ask.midnight"), times(rnd, [0, NOON], "ampm"), noon ? "720" : "0", w(noon ? "why.noon" : "why.midnight"));
    },
    twelve24: function (rnd) {
      var m = one(rnd, [5, 10, 15, 20, 30, 45]), noon = rnd() < .4, t = noon ? NOON + m : m;
      var list = times(rnd, [t, wrap(t + NOON), 60 + m], "24");
      if (!noon) list = list.concat([{ value: "x24", text: w("time24", { h: 24, hh: "24", mm: two(m) }) }]);
      return choose(w("ask.to24", { time: at(t, "ampm") }), shuffle(rnd, list), String(t), w(noon ? "why.after_noon" : "why.after_midnight", { a: at(t, "ampm"), b: at(t, "24") }));
    },
    first12: function (rnd) {
      var h = between(rnd, 8, 11), m = someMinutes(rnd);
      return first(rnd, one(rnd, [
        [h * 60 + m, NOON + someMinutes(rnd), NOON + between(rnd, 1, 4) * 60 + someMinutes(rnd)],      // 9:20 a.m., 12:15 p.m., 2:10 p.m.
        [someMinutes(rnd), between(rnd, 1, 5) * 60 + m, h * 60 + someMinutes(rnd)],                     // 12:15 a.m., 3:20 a.m., 9:10 a.m.
        [h * 60 + m, NOON + between(rnd, 1, 5) * 60 + someMinutes(rnd), NOON + between(rnd, 6, 10) * 60 + someMinutes(rnd)]
      ]), "ampm");
    }
  };

  /** Which lesson a kind of task belongs to: the first whose quiz or pages have it. */
  function topicOf(kind) {
    if (kind === "measure") return "measuring-time";
    for (var i = 0; i < LESSONS.length; i++) {
      var l = LESSONS[i];
      if (!l.review && (l.quiz[kind] || l.pages.some(function (p) { return p.practice.indexOf(kind) >= 0; }))) return l.id;
    }
    return null;
  }
  /** What makes two tasks the same to a learner. */
  function same(q) {
    return JSON.stringify([q.prompt, q.subject, q.figure, q.kind === "set" ? null : [].concat(q.answer)]);
  }
  /** A new task of a kind, not one of `seen` (which it's added to) when that can be helped. */
  function make(kind, rnd, seen) {
    var q, id;
    for (var tries = 0; tries < 60; tries++) {
      q = MAKE[kind](rnd || Math.random);
      id = same(q);
      if (!seen || !seen[id]) break;
    }
    if (seen) seen[id] = true;
    q.type = kind;
    q.topic = topicOf(kind);
    return q;
  }

  function lesson(id) {
    for (var i = 0; i < LESSONS.length; i++) if (LESSONS[i].id === id) return LESSONS[i];
    return null;
  }

  /** A quiz: ten questions, as many of each kind as the lesson says, in an order that mixes them. */
  function quiz(id, seed) {
    var l = lesson(id), rnd = random(seed), kinds = [], seen = {};
    Object.keys(l.quiz).forEach(function (k) { for (var i = 0; i < l.quiz[k]; i++) kinds.push(k); });
    return shuffle(rnd, kinds).map(function (k) { return make(k, rnd, seen); });
  }

  /** Whether an answer is right: a value, a list of values in order, or a time. */
  function right(q, answer) {
    return q.kind === "order" ? q.answer.join() === [].concat(answer || []).join() : q.answer === answer;
  }

  /** How close a guess of `wanted` seconds was: "spot_on", "close", "early", or "late". */
  function feel(seconds, wanted) {
    var off = seconds - wanted;
    return Math.abs(off) <= wanted * .05 ? "spot_on" : Math.abs(off) <= wanted * .2 ? "close" : off < 0 ? "early" : "late";
  }

  /** Setting a digital clock: one more or one less hour, ten minutes, or minute. Each part goes round by itself, as on a
      real alarm clock (the hour doesn't change when the minutes pass 59). */
  function turn(t, part, by, as) {
    var h = Math.floor(t / 60), m = t % 60, tens = Math.floor(m / 10), ones = m % 10;
    if (part === "hour") h = as === "24" ? (h + by + 24) % 24 : (h - 1 + by + 12) % 12 + 1;
    else if (part === "tens") tens = (tens + by + 6) % 6;
    else ones = (ones + by + 10) % 10;
    return h * 60 + tens * 10 + ones;
  }

  /** Adds lessons, and the kinds of task they use ({kind: function (rnd) {...}}). */
  function add(lessons, makers) {
    lessons.forEach(function (l) { LESSONS.push(l); });
    Object.keys(makers).forEach(function (k) {
      if (MAKE[k]) throw new Error("Two kinds of task are called " + k);
      MAKE[k] = makers[k];
      KINDS.push(k);
    });
  }
  // What makes a task, for the files that add lessons
  var kit = { w: w, at: at, two: two, wrap: wrap, between: between, one: one, shuffle: shuffle, choose: choose, times: times,
    numbers: numbers, someMinutes: someMinutes, setClock: setClock, T: T };

  var KINDS = Object.keys(MAKE);
  var api = { LESSONS: LESSONS, QUESTIONS: QUESTIONS, KINDS: KINDS, add: add, kit: kit, lesson: lesson, quiz: quiz, make: make, right: right, text: text,
    sayTime: sayTime, feel: feel, turn: turn, random: random, topicOf: topicOf, wrap: wrap, hour12: hour12, two: two };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WickLessons = api;
})(this);

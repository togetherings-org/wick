/* Reading analog clocks (lessons 5 to 11, and Review II): what their Learn pages say, show, and practise, and the quizzes
   of lessons 10 and 11 and the review. It adds to lessons.js, whose comment says what a lesson, a page, and a task are.
   No drawing here, so tests can run it in Node (tests/lessons_test.js).

   Here a time is minutes after 12:00, 0 to 719, as in times.js, and 12 o'clock is 0: never test a time for truth.
   Lessons 5 to 9 have no `quiz`: theirs is a round of reading and setting the clock (times.js).

   One more kind of task: "hands", moving a clock's hands. {from, answer: times}, snap (the hands' step), and numerals; or
   with `second: true` only the thin hand moves, on a clock at `time`, and `from` and `answer` are seconds.
   The figure {type: "clock"} is in analog-figures.js. In a task, clock help is as the learner has it (Options); `ring: false`
   leaves out the minutes round the edge, where they would be the answer.

   IIII for 4 is only on clocks: nothing before the page "four" may show it (the test checks). */
(function (root) {
  "use strict";
  var node = typeof module !== "undefined" && module.exports;
  var T = node ? require("./times.js") : root.WickTimes, L = node ? require("./lessons.js") : root.WickLessons;
  var w = L.words, choose = L.choose, one = L.one, between = L.between, shuffle = L.shuffle, numbers = L.numbers;

  var FIVES = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], PAST = [5, 10, 20, 25], TO = [35, 40, 50, 55];
  var LOOSE = [], m;
  for (m = 1; m < 60; m++) if (m % 5) LOOSE.push(m);
  function clock(time, more) {
    var f = { type: "clock", time: time };
    for (var k in more || {}) f[k] = more[k];
    return f;
  }

  var LESSONS = [
    { id: "hours", pages: [
      { id: "face", figure: clock(T.at(10, 0), { play: true, legend: true }), practice: ["which_hand", "points_at", "points_at"] },
      { id: "oclock", figure: clock(T.at(4, 0), { play: "hour", say: true }), practice: ["read_hour", "read_hour", "read_hour"] },
      { id: "nexthour", figure: clock(T.at(10, 0), { play: "minute", tick: 60 }), practice: ["next_hour", "next_hour"] },
      { id: "sethour", figure: null, practice: ["hands_hour", "hands_hour"] }
    ] },
    { id: "half-hours", pages: [
      { id: "half", figure: clock(T.at(4, 0), { tick: 30 }), practice: ["long_half", "long_half"] },
      { id: "halfshort", figure: clock(T.at(4, 30), { play: "minute" }), practice: ["short_half", "short_half"] },
      { id: "halfread", figure: clock(T.at(4, 30), { play: "hour", say: true }), practice: ["read_half", "read_half", "read_half"] },
      { id: "halfset", figure: null, practice: ["hands_half", "hands_half"] }
    ] },
    { id: "quarter-hours", pages: [
      { id: "quarters", figure: clock(T.at(4, 0), { tick: 15, quarters: true }), practice: ["quarters", "quarters"] },
      { id: "quarterpast", figure: clock(T.at(4, 15), { play: "hour", say: true }), practice: ["read_quarter_past", "read_quarter_past"] },
      { id: "quarterto", figure: clock(T.at(4, 45), { play: "hour", say: true }), practice: ["coming_hour", "read_quarter_to", "read_quarter_to"] },
      { id: "pastto", figure: clock(T.at(7, 15), { play: true, snap: 15, say: true, sides: true }), practice: ["read_quarter", "read_quarter"] },
      { id: "quarterset", figure: null, practice: ["hands_quarter", "hands_quarter"] }
    ] },
    { id: "five-minutes", pages: [
      { id: "fives", figure: clock(T.at(4, 15), { play: "minute", say: "minutes" }), practice: ["fives", "fives", "fives"] },
      { id: "fivepast", figure: clock(T.at(4, 20), { play: true, say: true }), practice: ["read_five_past", "read_five_past"] },
      { id: "fiveto", figure: clock(T.at(4, 40), { play: true, say: true }), practice: ["minutes_left", "read_five_to", "read_five_to"] },
      { id: "fivedigital", figure: clock(T.at(4, 40), { play: true, say: true, digital: true }), practice: ["same_digital", "same_digital"] },
      { id: "fiveset", figure: null, practice: ["hands_five", "hands_five"] }
    ] },
    { id: "any-minute", pages: [
      { id: "marks", figure: clock(T.at(4, 3), { play: "minute", snap: 1, say: "minutes" }), practice: ["marks", "marks"] },
      { id: "fivesones", figure: clock(T.at(4, 23), { play: true, snap: 1, say: true }), practice: ["read_any_past", "read_any_past"] },
      { id: "anyto", figure: clock(T.at(4, 37), { play: true, snap: 1, say: true }), practice: ["read_any_to", "read_any_to"] },
      { id: "nearhour", figure: clock(T.at(4, 58), { tick: 1, say: true }), practice: ["near_hour", "near_hour"] },
      { id: "anyset", figure: null, practice: ["hands_any", "hands_any"] }
    ] },
    { id: "seconds",
      pages: [
        { id: "third", figure: clock(T.at(10, 8), { sec: 0, run: true, legend: true, ring: false }), practice: ["turns", "turns"] },
        { id: "readsec", figure: clock(T.at(10, 8), { sec: 20, play: "second", say: "seconds" }), practice: ["sec_fives", "sec_any", "sec_any"] },
        { id: "sixty", figure: clock(T.at(4, 20), { sec: 57, tick: "second", say: "hms" }), practice: ["next_second", "next_second"] },
        { id: "three", figure: clock(T.at(4, 20), { sec: 35, say: "hms", legend: true }), practice: ["read_full", "read_full"] },
        { id: "setsec", figure: null, practice: ["hands_second", "hands_second"] }
      ],
      quiz: { turns: 1, sec_fives: 1, sec_any: 2, next_second: 1, read_full: 3, hands_second: 2 } },
    { id: "roman-numerals",
      pages: [
        { id: "letters", figure: { type: "letters" }, practice: ["roman_letters", "roman_letters", "roman_letters"] },
        { id: "add", figure: { type: "roman", n: 6, list: [1, 2, 3, 5, 6, 7, 8, 10, 11, 12] }, practice: ["roman_add", "roman_add"] },
        { id: "less", figure: { type: "roman", n: 4, list: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }, practice: ["roman_less", "roman_less", "roman_write"] },
        { id: "big", figure: { type: "roman", n: 24, max: 100 }, practice: ["roman_big", "roman_big"] },
        { id: "romanclock", figure: clock(T.at(7, 0), { numerals: "roman", play: "hour", say: true }), practice: ["missing", "missing"] },
        { id: "four", figure: clock(T.at(10, 10), { numerals: "roman4", swap: true }), practice: ["four", "four", "four"] },
        { id: "romanread", figure: clock(T.at(8, 20), { numerals: "roman4", play: true, say: true }), practice: ["read_roman", "read_roman", "hands_roman"] }
      ],
      quiz: { roman_letters: 1, roman_add: 1, roman_less: 1, roman_write: 1, roman_big: 1, missing: 1, four: 1, read_roman: 2, hands_roman: 1 } },
    // Two questions on Roman faces, and sometimes the easy one too: 2 or 3 of the ten
    { id: "review-2", review: true,
      quiz: { easy: 1, quarter: 1, read_five: 1, hands_five: 1, read_any: 1, hands_any: 1, seconds: 1, read_roman: 1, hands_roman: 1, day_or_night: 1 } }
  ];

  // ---- Words -------------------------------------------------------------------------------------

  function said(t) { return { time: t, as: "phrase" }; }
  function digits(t) { return { time: t, as: "digits" }; }
  function hms(s) { return { time: s, as: "hms" }; }      // seconds after 12:00:00
  function two(n) { return (n < 10 ? "0" : "") + n; }
  var SAY = {
    phrase: function (t, tr) { return T.phrase(t, tr); },
    digits: function (t, tr) { return T.digital(t, tr); },
    explain: function (t, tr) { return T.explain({ time: t }, tr); },
    hms: function (s, tr) {
      var t = Math.floor(s / 60);
      return tr("hms", { h: T.hourOf(t), mm: two(T.minuteOf(t)), ss: two(s % 60) });
    }
  };

  /** How a Roman numeral adds up: 24 is "10 + 10 + (5 − 1)", and 9 is "10 − 1". */
  function sum(n) {
    var parts = [], worth = { C: 100, L: 50, X: 10, V: 5, I: 1 };
    T.roman(n).replace(/IV|IX|XL|XC|[CLXVI]/g, function (x) {
      parts.push(x.length === 1 ? String(worth[x]) : worth[x.charAt(1)] + " − " + worth[x.charAt(0)]);
    });
    return parts.map(function (p) { return parts.length > 1 && p.length > 3 ? "(" + p + ")" : p; }).join(" + ");
  }

  // ---- Making questions ---------------------------------------------------------------------------

  function anyHour(rnd) { return between(rnd, 1, 12); }
  function hourAfter(h, by) { return (h - 1 + by + 24) % 12 + 1; }
  function times(list) {
    return list.map(function (t) { return { value: String(t), text: said(t), note: digits(t) }; });
  }
  /** Read the clock: a time with one of `minutes`, and three mix-ups with minutes from `pool`. */
  function read(rnd, minutes, pool, more) {
    var t = T.at(anyHour(rnd), one(rnd, minutes));
    return choose(w("read.prompt"), times(T.choices(t, { minutes: pool }, rnd)), String(t), { time: t, as: "explain" }, { figure: clock(t, more) });
  }
  /** Set the clock to a time with one of `minutes`. */
  function hands(rnd, minutes, snap, numerals) {
    var t = T.at(anyHour(rnd), one(rnd, minutes));
    return { kind: "hands", prompt: w("set.prompt", { time: said(t) }), subject: null, figure: null, choices: null,
      from: T.start(t, rnd), answer: t, snap: snap, numerals: numerals || "arabic", explain: { time: t, as: "explain" } };
  }
  /** Numbers in Roman numerals to choose from: the right one first, then likely slips. */
  function romans(rnd, list) {
    var seen = {}, out = [];
    list.forEach(function (n) { if (n > 0 && !seen[n] && out.length < 4) { seen[n] = true; out.push({ value: String(n), text: T.roman(n) }); } });
    return shuffle(rnd, out);
  }
  function whyRoman(n) {
    var easy = n === 1 || n === 5 || n === 10;
    return w(easy ? "why.roman_letter" : "why.roman", { r: T.roman(n), n: n, sum: sum(n) });
  }
  /** What number is this, in Roman numerals? */
  function fromRoman(rnd, n, slips) {
    return choose(w("ask.from_roman"), numbers([n].concat(slips)), String(n), whyRoman(n), { subject: T.roman(n), big: true });
  }
  function toRoman(rnd, n, slips) {
    return choose(w("ask.to_roman", { n: n }), romans(rnd, [n].concat(slips)), String(n), whyRoman(n));
  }
  /** Seconds to choose from: one mark or one number out, and the number the hand is near taken for the seconds. */
  function secondChoices(rnd, s) {
    var near = shuffle(rnd, [s + 1, s - 1, s + 5, s - 5]).filter(function (x) { return x > 0 && x < 60; });
    return numbers([s, Math.round(s / 5) || 12].concat(near), "seconds");
  }
  function readSeconds(rnd, s) {
    return choose(w("ask.seconds"), secondChoices(rnd, s), String(s),
      s % 5 ? s < 5 ? w("why.seconds_start", { n: s }) : w("why.seconds", { n: s % 5, a: Math.floor(s / 5), five: s - s % 5, s: s }) : w("why.seconds_five", { a: s / 5, s: s }),
      { figure: clock(T.at(anyHour(rnd), between(rnd, 1, 58)), { sec: s, ring: false }) });
  }
  var ROMAN_FACES = ["roman", "roman4"];

  var MAKE = {
    // -- O'clock
    which_hand: function (rnd) {
      var hour = rnd() < .5;
      return choose(w(hour ? "ask.hand_hour" : "ask.hand_minute"), [{ value: "short", text: w("hands.short") }, { value: "long", text: w("hands.long") }],
        hour ? "short" : "long", w("why.which_hand"), { figure: clock(T.at(one(rnd, [2, 4, 8, 10]), 0), { help: false }) });
    },
    points_at: function (rnd) {
      var h = between(rnd, 1, 11), long = rnd() < .3, n = long ? 12 : h;
      return choose(w(long ? "ask.long_points" : "ask.short_points"), numbers([n, long ? h : 12, hourAfter(h, 1), hourAfter(h, 10)]), String(n),
        w(long ? "why.long_points" : "why.short_points", { n: n }), { figure: clock(T.at(h, 0), { ring: false }) });
    },
    read_hour: function (rnd) { return read(rnd, [0], [0]); },
    next_hour: function (rnd) {
      var h = one(rnd, [12, 12, 11, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), t = T.at(h, 0), next = T.wrap(t + 60);
      return choose(w("ask.next_hour"), times(shuffle(rnd, [next, t, T.wrap(t - 60), T.wrap(t + 120)])), String(next),
        w(h === 12 ? "why.next_hour_12" : "why.next_hand_hour", { a: said(t), b: said(next) }), { figure: clock(t) });
    },
    hands_hour: function (rnd) { return hands(rnd, [0], 5); },

    // -- Half past
    long_half: function (rnd) {
      var half = rnd() < .7, h = between(rnd, 1, 12), n = half ? 6 : 12;
      return choose(w("ask.long_at", { time: said(T.at(h, half ? 30 : 0)) }), numbers([3, 6, 9, 12]), String(n), w(half ? "why.long_half" : "why.long_oclock"));
    },
    short_half: function (rnd) {
      var h = anyHour(rnd), next = T.nextHour(h), before = hourAfter(h, -1), t = T.at(h, 30);
      return choose(w("ask.short_at", { time: said(t) }), shuffle(rnd, [
        { value: "after", text: w("between", { a: h, b: next }) }, { value: "before", text: w("between", { a: before, b: h }) }, { value: "at", text: w("straight", { n: h }) }
      ]), "after", w("why.short_half", { a: h, b: next }));
    },
    read_half: function (rnd) { return read(rnd, [30], [0, 30]); },
    hands_half: function (rnd) { return hands(rnd, [30, 30, 0], 5); },

    // -- Quarters
    quarters: function (rnd) {
      var q = between(rnd, 1, 3);
      return choose(w("ask.quarters", { n: q * 3 }), numbers([15, 30, 45, 60], "minutes"), String(q * 15), w("why.quarters", { n: q, m: q * 15 }),
        { figure: clock(T.at(anyHour(rnd), q * 15), { ring: false, quarters: true }) });
    },
    read_quarter_past: function (rnd) { return read(rnd, [15], [0, 15, 30, 45]); },
    read_quarter_to: function (rnd) { return read(rnd, [45], [0, 15, 30, 45]); },
    read_quarter: function (rnd) { return read(rnd, [15, 45], [0, 15, 30, 45]); },
    coming_hour: function (rnd) {
      var h = anyHour(rnd), next = T.nextHour(h);
      return choose(w("ask.coming_hour"), numbers([next, h, hourAfter(next, 1), 9]), String(next), w("why.coming_hour", { a: h, b: next }), { figure: clock(T.at(h, 45), { ring: false }) });
    },
    hands_quarter: function (rnd) { return hands(rnd, [15, 45, 15, 45, 30], 15); },

    // -- Five-minute steps
    fives: function (rnd) {
      var n = between(rnd, 1, 11), all = n * 5;
      return choose(w("ask.minutes_past"), numbers([all, n, all + 5, all - 5], "minutes"), String(all), w("why.fives", { n: n, m: all }),
        { figure: clock(T.at(anyHour(rnd), all), { ring: false }) });
    },
    read_five_past: function (rnd) { return read(rnd, PAST, [0].concat(FIVES)); },
    read_five_to: function (rnd) { return read(rnd, TO, [0].concat(FIVES)); },
    read_five: function (rnd) { return about("five-minutes", read(rnd, PAST.concat(TO), [0].concat(FIVES))); },
    minutes_left: function (rnd) {
      var left = one(rnd, [5, 10, 20, 25]), n = 12 - left / 5;
      return choose(w("ask.minutes_left"), numbers([left, 60 - left, left + 5, left - 5 || 15], "minutes"), String(left), w("why.minutes_left", { n: n, m: left }),
        { figure: clock(T.at(anyHour(rnd), 60 - left), { ring: false }) });
    },
    same_digital: function (rnd) {
      var t = T.at(anyHour(rnd), one(rnd, PAST.concat(TO, TO))), h = T.hourOf(t), min = T.minuteOf(t);
      var slips = [T.at(T.nextHour(h), min), T.at(h, 60 - min), T.at(min / 5, min), T.at(h, (min + 5) % 60)], seen = [t];
      slips.forEach(function (x) { if (seen.length < 4 && seen.indexOf(x) < 0) seen.push(x); });
      return choose(w("ask.same_digital"), shuffle(rnd, seen).map(function (x) { return { value: String(x), text: digits(x) }; }), String(t),
        w("why.same_digital", { h: h, n: min / 5, m: min, time: digits(t) }), { figure: clock(t, { ring: false }) });
    },
    hands_five: function (rnd) { return hands(rnd, PAST.concat(TO), 5); },

    // -- Any minute
    marks: function (rnd) {
      var all = one(rnd, LOOSE.filter(function (x) { return x < 45; })), a = Math.floor(all / 5);
      return choose(w("ask.minutes_past"), numbers([all].concat(shuffle(rnd, [all + 1, all - 1, all + 5, all - 5])), "minutes"), String(all),
        a ? w("why.marks", { n: all % 5, a: a, five: a * 5, m: all }) : w("why.marks_start", { n: all }), { figure: clock(T.at(anyHour(rnd), all), { ring: false }) });
    },
    read_any_past: function (rnd) { return read(rnd, LOOSE.filter(function (x) { return x < 30; }), LOOSE); },
    read_any_to: function (rnd) {
      var q = read(rnd, LOOSE.filter(function (x) { return x > 30; }), LOOSE), t = Number(q.answer), min = T.minuteOf(t);
      q.explain = w("why.any_to", { m: min, r: 60 - min, time: said(t) });
      return q;
    },
    read_any: function (rnd) { return about("any-minute", MAKE[rnd() < .5 ? "read_any_past" : "read_any_to"](rnd)); },
    near_hour: function (rnd) {
      var h = anyHour(rnd), off = between(rnd, 1, 4), before = rnd() < .7, o = T.at(h, 0), t = T.wrap(before ? o - off : o + off);
      var list = [t, T.wrap(before ? o + off : o - off), T.wrap(t + 60), T.wrap(t - 60)];
      return choose(w("read.prompt"), times(shuffle(rnd, list)), String(t), w(before ? "why.nearly" : "why.just_past", { o: said(o), time: said(t) }), { figure: clock(t) });
    },
    hands_any: function (rnd) { return hands(rnd, LOOSE, 1); },

    // -- Seconds
    turns: function (rnd) {
      var ask = one(rnd, ["thin", "long", "short"]);
      return choose(w("ask.turns." + ask), ["short", "long", "thin"].map(function (x) { return { value: x, text: w("hands." + x) }; }), ask, w("why.turns"));
    },
    sec_fives: function (rnd) { return readSeconds(rnd, one(rnd, FIVES)); },
    sec_any: function (rnd) { return readSeconds(rnd, one(rnd, LOOSE)); },
    next_second: function (rnd) {
      var t = T.at(anyHour(rnd), one(rnd, [9, 14, 20, 28, 33, 41, 47, 52])), s = rnd() < .7 ? 59 : one(rnd, [9, 19, 29, 39, 49]);
      var now = t * 60 + s, right = now + 1, list = s === 59 ? [right, t * 60, right + 1, right + 60] : [right, now - 1, right + 60, t * 60 + 60];
      return choose(w("ask.next_second", { time: hms(now) }), shuffle(rnd, list).map(function (x) { return { value: String(x), text: hms(x) }; }), String(right),
        w(s === 59 ? "why.next_minute" : "why.next_second", { a: hms(now), b: hms(right) }), { figure: clock(t, { sec: s }) });
    },
    read_full: function (rnd) {
      var h = anyHour(rnd), min, s;
      // The long hand creeps on during a minute, so late seconds are left out: its mark is always the nearest one
      do { min = one(rnd, FIVES.concat(LOOSE)); s = one(rnd, FIVES.concat([3, 8, 12, 17, 22, 26])); } while (s > 25 || Math.abs(min - s) < 3);
      var all = T.at(h, min) * 60 + s, seen = [all];
      [T.at(h, s) * 60 + min, T.at(T.nextHour(h), min) * 60 + s, T.at(h, min) * 60 + s + (s > 5 ? -5 : 5), T.at(h, (min + 5) % 60) * 60 + s].forEach(function (x) {
        if (seen.length < 4 && seen.indexOf(x) < 0) seen.push(x);
      });
      return choose(w("read.prompt"), shuffle(rnd, seen).map(function (x) { return { value: String(x), text: hms(x) }; }), String(all),
        w("why.full", { h: h, m: w("minutes", { n: min }), s: w("seconds", { n: s }), time: hms(all) }), { figure: clock(T.at(h, min), { sec: s }) });
    },
    hands_second: function (rnd) {
      var s = one(rnd, rnd() < .4 ? FIVES : LOOSE);
      return { kind: "hands", second: true, time: T.at(anyHour(rnd), between(rnd, 1, 58)), prompt: w("ask.set_seconds", { seconds: w("seconds", { n: s }) }),
        subject: null, figure: null, choices: null, from: 0, answer: s, numerals: "arabic", ring: false,
        explain: s % 5 ? s < 5 ? w("why.seconds_start", { n: s }) : w("why.seconds", { n: s % 5, a: Math.floor(s / 5), five: s - s % 5, s: s }) : w("why.seconds_five", { a: s / 5, s: s }) };
    },

    // -- Roman numerals: the numbers first, then on a clock
    roman_letters: function (rnd) {
      var n = one(rnd, [1, 2, 3, 5, 10]);
      return fromRoman(rnd, n, shuffle(rnd, [1, 2, 3, 5, 10].filter(function (x) { return x !== n; })));
    },
    roman_add: function (rnd) {
      var n = one(rnd, [6, 7, 8, 11, 12]);
      return fromRoman(rnd, n, n > 10 ? [n - 2, 23 - n, 10] : [10 - n, n + 1, n - 1]);
    },
    roman_less: function (rnd) {
      var n = one(rnd, [4, 9]), other = n + 2;                      // IV and VI, or IX and XI
      return rnd() < .5 ? fromRoman(rnd, n, [other, n + 1, n - 1]) : toRoman(rnd, n, [other, n + 1, n - 1]);
    },
    roman_write: function (rnd) {
      var n = between(rnd, 2, 12), swap = { 4: 6, 6: 4, 9: 11, 11: 9 }[n];
      return toRoman(rnd, n, (swap ? [swap] : []).concat(shuffle(rnd, [n + 1, n - 1, n + 5, n - 5])));
    },
    roman_big: function (rnd) {
      var n = one(rnd, [13, 14, 15, 16, 18, 19, 20, 21, 24, 25, 29, 30, 34, 36, 39, 40, 44, 50, 60, 70, 90, 100]), ones = n % 10;
      var slips = (ones === 4 || ones === 9 ? [n + 2] : ones === 6 || ones === 1 ? [n - 2] : []).concat(n === 40 ? [60] : n === 60 ? [40] : n === 90 ? [110] : [],
        shuffle(rnd, [n + 10, n - 10, n + 1, n - 1]));
      return rnd() < .5 ? fromRoman(rnd, n, slips) : toRoman(rnd, n, slips);
    },
    missing: function (rnd) {
      var n = one(rnd, [1, 2, 6, 7, 8, 9, 10, 11, 12]), before = hourAfter(n, -1), after = hourAfter(n, 1), swap = { 6: 4, 9: 11, 11: 9 }[n];
      return choose(w("ask.missing", { a: T.roman(before), b: T.roman(after) }), romans(rnd, [n].concat(swap ? [swap] : [], shuffle(rnd, [5, 10, 3, 12, 8]))), String(n),
        w("why.missing", { n: n, r: T.roman(n) }), { figure: clock(0, { numerals: "roman", hidden: n, bare: true, ring: false }) });
    },
    four: function (rnd) {
      var ask = one(rnd, ["what", "write", "both"]);
      if (ask === "what") {
        return choose(w("ask.four_what"), numbers([4, 3, 6, 5]), "4", w("why.four_what"), { figure: clock(0, { numerals: "roman4", bare: true, ring: false }) });
      }
      if (ask === "write") {
        return choose(w("ask.four_write"), shuffle(rnd, ["IV", "IIII", "VI"]).map(function (x) { return { value: x, text: x }; }), "IV", w("why.four_write"));
      }
      return choose(w("ask.four_both"), shuffle(rnd, ["both", "iiii", "iv"]).map(function (x) { return { value: x, text: w("four." + x) }; }), "both", w("why.four_both"));
    },
    read_roman: function (rnd) {
      var h = one(rnd, [4, 4, 6, 9, 11, 1, 2, 3, 5, 7, 8, 10, 12]), min = one(rnd, [0, 0, 30].concat(FIVES)), t = T.at(h, min);
      // The hours that look alike are the likeliest mix-up: IV and VI, IX and XI
      var swap = { 4: 6, 6: 4, 9: 11, 11: 9 }[h], list = T.choices(t, { minutes: [0].concat(FIVES) }, rnd);
      if (swap && list.indexOf(T.at(swap, min)) < 0) {
        for (var i = 0; i < 4; i++) if (list[i] !== t) { list[i] = T.at(swap, min); break; }
      }
      return choose(w("read.prompt"), times(list), String(t), { time: t, as: "explain" }, { figure: clock(t, { numerals: one(rnd, ROMAN_FACES) }) });
    },
    hands_roman: function (rnd) { return hands(rnd, [0].concat(FIVES), 5, one(rnd, ROMAN_FACES)); },

    // -- For the review
    easy: function (rnd) {
      var min = one(rnd, [0, 30]), q = read(rnd, [min], [0, 30], rnd() < .5 ? { numerals: one(rnd, ROMAN_FACES) } : null);
      q.topic = min ? "half-hours" : "hours";
      return q;
    },
    quarter: function (rnd) { return about("quarter-hours", MAKE[one(rnd, ["read_quarter", "hands_quarter"])](rnd)); },
    seconds: function (rnd) { return about("seconds", MAKE[one(rnd, ["sec_any", "read_full", "hands_second"])](rnd)); },
    // The same place on the clock comes twice a day: the sun or the moon says which (lesson 3's 24-hour clock)
    day_or_night: function (rnd) {
      var night = rnd() < .6, h = one(rnd, night ? [20, 21, 22, 23, 1, 2, 3] : [8, 9, 10, 11, 13, 14, 15]), min = one(rnd, FIVES);
      var t = h * 60 + min, other = (t + 720) % 1440, slip = min > 30 ? 60 : -60;
      return about("24-hour-clock", choose(w(night ? "ask.night" : "ask.day"), [t, other, t + slip, other + slip].sort(function (a, b) { return a - b; }).map(function (x) {
        return { value: String(x), text: { time: x, as: "24" } };
      }), String(t), w(night ? "why.night" : "why.day", { time: { time: t, as: "24" }, hand: digits(t % 720) }), { figure: clock(t % 720, { sky: night ? "night" : "day" }) }));
    }
  };
  function about(topic, q) { q.topic = topic; return q; }

  L.add({ lessons: LESSONS, make: MAKE, say: SAY });
  var api = { LESSONS: LESSONS, sum: sum };
  if (node) module.exports = api;
  else root.WickAnalog = api;
})(this);

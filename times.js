/* Times, levels and questions: no drawing here, so tests can run it in Node.

   A time is a number of minutes after 12:00 on a 12-hour clock face, 0 to 719.
   12:00 is 0, 4:30 is 270. The hour shown is 1 to 12. */
(function (root) {
  "use strict";

  var DAY = 720;

  function minutesBy(step, from) { var out = []; for (var m = from || 0; m < 60; m += step) out.push(m); return out; }
  var FIVES = minutesBy(5);
  var OTHER_FIVES = [5, 10, 20, 25, 35, 40, 50, 55];
  var NOT_FIVES = minutesBy(1).filter(function (m) { return m % 5 !== 0; });

  // Each level's id is also its scoreboard (board) and must never change once learners have played.
  // "groups" are sets of minute positions, and "weights" how many of a round's ten questions come from each;
  // "snap" is the step the hands move in while setting the clock (minutes). An "elapsed" level asks how long
  // from one time to another, and what time it will be later, instead of reading and setting.
  // Levels with `lesson` have a quiz of tasks in place of a round (lessons.js, and analog.js for those with `hands`: a
  // clock with hands). Every level but the elapsed one opens on Learn pages. A review has no number.
  var LEVELS = [
    { id: "measuring-time", name: "level.measuring_time", about: "level.measuring_time_about", lesson: true },
    { id: "digital-clocks", name: "level.digital_clocks", about: "level.digital_clocks_about", lesson: true },
    { id: "24-hour-clock", name: "level.24_hour_clock", about: "level.24_hour_clock_about", lesson: true },
    { id: "am-and-pm", name: "level.am_and_pm", about: "level.am_and_pm_about", lesson: true },
    { id: "review-1", name: "level.review_1", about: "level.review_1_about", lesson: true, review: true },
    { id: "hours", name: "level.hours", about: "level.hours_about", groups: [[0]], weights: [1], snap: 5 },
    { id: "half-hours", name: "level.half_hours", about: "level.half_hours_about", groups: [[0], [30]], weights: [2, 3], snap: 5 },
    { id: "quarter-hours", name: "level.quarter_hours", about: "level.quarter_hours_about",
      groups: [[0], [15], [30], [45]], weights: [1, 3, 2, 4], snap: 15 },
    { id: "five-minutes", name: "level.five_minutes", about: "level.five_minutes_about",
      groups: [[0, 15, 30, 45], OTHER_FIVES], weights: [3, 7], snap: 5 },
    { id: "any-minute", name: "level.any_minute", about: "level.any_minute_about",
      groups: [FIVES, NOT_FIVES], weights: [2, 8], snap: 1 },
    { id: "seconds", name: "level.seconds", about: "level.seconds_about", lesson: true, hands: true },
    { id: "roman-numerals", name: "level.roman_numerals", about: "level.roman_numerals_about", lesson: true, hands: true },
    { id: "review-2", name: "level.review_2", about: "level.review_2_about", lesson: true, hands: true, review: true },
    { id: "elapsed-time", name: "level.elapsed_time", about: "level.elapsed_time_about",
      groups: [FIVES], weights: [1], snap: 5, elapsed: true }
  ];
  var number = 0;
  LEVELS.forEach(function (lv) {
    lv.number = lv.review ? null : (number += 1);
    if (lv.lesson) return;
    // every minute position the level asks about
    lv.minutes = [].concat.apply([], lv.groups).sort(function (a, b) { return a - b; });
  });

  // The lengths of time the elapsed level asks about, in minutes.
  var DURATIONS = minutesBy(5, 10).concat([60, 75, 90]);

  var QUESTIONS = 10;      // questions in a round
  var PASS = 8;            // right answers to pass a level
  var KNOWN = 9;           // right answers in the kept result before "automatic" clock help switches off
  var SNAP = 5;            // the hands' step when a level doesn't say (minutes)

  function level(id) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
    return null;
  }

  function wrap(t) { return ((t % DAY) + DAY) % DAY; }
  function hourOf(t) { return Math.floor(wrap(t) / 60) || 12; }
  function minuteOf(t) { return wrap(t) % 60; }
  function nextHour(h) { return h % 12 + 1; }
  function at(h, m) { return wrap((h % 12) * 60 + m); }

  /** Where each hand points, in degrees clockwise from 12. The hour hand moves on as the minutes go by. */
  function angles(t) {
    t = wrap(t);
    return { hour: t / 2, minute: minuteOf(t) * 6 };
  }

  /** The words for a time, in the language of `tr` (EduGame.t). Each language says how in its own
      words: "time.0" is used for o'clock, "time.30" for half past, and so on for every five minutes;
      other minutes use "time.past" (before half past) and "time.to" (after it). {h} is the hour and
      {next} the next one (for times said towards the next hour); plural sets choose by {n}, the hour
      the words name: {h} up to half past, {next} after it. {m} is the minutes past and {r} the minutes
      to; {hours}, {next_hours}, {minutes}, and {minutes_to} are those numbers with their words
      ("hours", "minutes"), for "time.past" and "time.to". */
  function phrase(t, tr) {
    var h = hourOf(t), m = minuteOf(t), next = nextHour(h);
    var vars = { n: m > 30 ? next : h, h: h, next: next, m: m, r: 60 - m };
    if (m % 5 === 0) return tr("time." + m, vars);
    vars.hours = tr("hours", { n: h });
    vars.next_hours = tr("hours", { n: next });
    vars.minutes = tr("minutes", { n: m });
    vars.minutes_to = tr("minutes", { n: 60 - m });
    return tr(m < 30 ? "time.past" : "time.to", vars);
  }

  /** A length of time in words: "35 minutes", "1 hour", "1 hour 15 minutes". */
  function duration(d, tr) {
    var h = Math.floor(d / 60), m = d % 60;
    if (!h) return tr("minutes", { n: m });
    if (!m) return tr("hours", { n: h });
    return tr("duration.both", { hours: tr("hours", { n: h }), minutes: tr("minutes", { n: m }) });
  }

  /** A number in Roman numerals (1 to 399). */
  function roman(n) {
    var out = "";
    [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].forEach(function (x) {
      while (n >= x[0]) { out += x[1]; n -= x[0]; }
    });
    return out;
  }

  /** An hour as a clock face writes it: "arabic" (4), "roman" (IV), or "roman4" (IIII, as many clocks do). */
  function numeral(h, style) {
    if (!style || style === "arabic") return String(h);
    return h === 4 && style === "roman4" ? "IIII" : roman(h);
  }

  /** The time as a digital clock shows it: "4:30" in English. */
  function digital(t, tr) {
    var m = minuteOf(t);
    return tr("digital", { h: hourOf(t), mm: (m < 10 ? "0" : "") + m });
  }

  // A small random number maker that can be seeded, so tests get the same questions every time.
  function random(seed) {
    if (seed === undefined) return Math.random;
    var s = seed >>> 0 || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  function shuffle(list, rnd) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1)), x = list[i];
      list[i] = list[j]; list[j] = x;
    }
    return list;
  }

  /** Every time a level asks about. */
  function timesOf(lv) {
    var out = [];
    lv.minutes.forEach(function (m) { for (var h = 1; h <= 12; h++) out.push(at(h, m)); });
    return out;
  }

  /** A round: QUESTIONS questions, taking turns to read the clock and to set it, never the
      same time twice. Each group of minute positions gives as many questions as its weight says.
      A "read" question shows `show` on the clock and has `choices`, one of them `answer`; a "set"
      question starts the hands at `from`, and the answer is `time`. */
  function round(levelId, seed) {
    var lv = level(levelId), rnd = random(seed);
    if (lv.elapsed) return elapsedRound(lv, rnd);
    var total = lv.weights.reduce(function (a, b) { return a + b; }, 0);
    var counts = lv.weights.map(function (w) { return Math.floor(QUESTIONS * w / total); });
    var given = counts.reduce(function (a, b) { return a + b; }, 0);
    for (var k = counts.length - 1; given < QUESTIONS; k--, given++) counts[k] += 1;
    var picked = [];
    lv.groups.forEach(function (group, i) {
      var pool = [];
      group.forEach(function (m) { for (var h = 1; h <= 12; h++) pool.push(at(h, m)); });
      shuffle(pool, rnd).slice(0, counts[i]).forEach(function (t) { picked.push(t); });
    });
    shuffle(picked, rnd);
    return picked.map(function (t, i) {
      var q = { kind: i % 2 === 0 ? "read" : "set", time: t };
      if (q.kind === "read") { q.show = t; q.answer = t; q.choices = choices(t, lv, rnd); }
      else q.from = start(t, rnd);
      return q;
    });
  }

  /** A round of the elapsed level, taking turns: "how long" (the clock shows the start, and the
      prompt names the end: choose the length of time) and "later" (the clock shows the time now:
      set it to the time `duration` later). Never the same start and length twice. */
  function elapsedRound(lv, rnd) {
    var out = [], seen = {}, starts = timesOf(lv);
    while (out.length < QUESTIONS) {
      var from = starts[Math.floor(rnd() * starts.length)];
      var d = DURATIONS[Math.floor(rnd() * DURATIONS.length)];
      if (seen[from + "+" + d]) continue;
      seen[from + "+" + d] = true;
      var q = { from: from, duration: d, time: wrap(from + d) };
      if (out.length % 2 === 0) {
        q.kind = "read"; q.ask = "howlong"; q.show = from; q.answer = d; q.choices = durationChoices(d, rnd);
      } else {
        q.kind = "set"; q.ask = "later";
      }
      out.push(q);
    }
    return out;
  }

  /** Four lengths of time to choose from: the right one, and three from counting slips (five or ten
      minutes out, a quarter of an hour out, or an hour out). */
  function durationChoices(d, rnd) {
    var likely = [d + 10, d - 10, d + 5, d - 5, d + 60, d - 60, d + 15, d - 15].filter(function (x) {
      return x >= 5 && x <= 150;
    });
    var out = [d];
    shuffle(likely, rnd).forEach(function (x) { if (out.length < 4 && out.indexOf(x) < 0) out.push(x); });
    return shuffle(out, rnd);
  }

  /** Where the hands start on a "set the clock" question: some hours away from the answer, with the
      long hand away from both 12 and 6, so both hands need moving and neither hides the other. */
  function start(t, rnd) {
    var minute = [10, 20, 40, 50][Math.floor(rnd() * 4)];
    return at(hourOf(t) + 3 + Math.floor(rnd() * 7), minute);
  }

  /** Four answers to choose from: the right one and three a learner might mix it up with. */
  function choices(t, lv, rnd) {
    var h = hourOf(t), m = minuteOf(t), likely = [];
    var minuteAsHour = m === 0 ? 12 : Math.floor(m / 5) || 12;   // reading the long hand as the hour
    if (m !== 0 && m !== 30) {
      // Past and to mixed up (quarter past 4 read as quarter to 5's minutes), or the hour read from the
      // number the short hand is nearest after half past; the long hand read as the hour; a step out.
      likely.push(m > 30 ? at(h + 1, m) : at(h, 60 - m));
      likely.push(m > 30 ? at(h, 60 - m) : at(h - 1, m), at(minuteAsHour, 0));
      [5, -5, 1, -1, 2, -2].forEach(function (by) { likely.push(at(h, m + by)); });
      var allowed = {};
      timesOf(lv).forEach(function (x) { allowed[x] = true; });
      likely = likely.filter(function (x) { return allowed[x] && x !== t; });
    } else if (m === 0) {
      likely.push(at(minuteAsHour, 0));                // 4 o'clock read as 12 o'clock
      if (lv.minutes.indexOf(30) >= 0) likely.push(at(h, 30), at(h - 1, 30));
      likely.push(at(h + 1, 0), at(h - 1, 0));
    } else {
      likely.push(at(h + 1, m));                       // half past 4 read as half past 5: the hour hand is nearly at 5
      likely.push(at(minuteAsHour, 0));                // half past 4 read as 6 o'clock
      likely.push(at(h, 0), at(h + 1, 0));
    }
    // The likeliest mix-up always, then one other likely one, then any time from the level, so the
    // right answer isn't always the one in the middle of its neighbours.
    var out = [t];
    var first = likely.shift();
    if (first !== t) out.push(first);
    shuffle(likely, rnd).forEach(function (x) { if (out.length < 3 && out.indexOf(x) < 0) out.push(x); });
    var rest = shuffle(timesOf(lv), rnd);
    for (var i = 0; out.length < 4 && i < rest.length; i++) if (out.indexOf(rest[i]) < 0) out.push(rest[i]);
    return shuffle(out, rnd);
  }

  /** Where to put a hand dragged to `degrees` (clockwise from 12), starting from time t, in steps of
      `snap` minutes (the level's). The minute hand carries the hour on when it passes 12, as on a real clock. With
      `whole`, the hour hand goes from hour to hour and the minutes stay as they are, so it can't undo the long hand. */
  function dragTo(t, hand, degrees, snap, whole) {
    snap = snap || SNAP;
    var a = ((degrees % 360) + 360) % 360;
    if (hand === "hour" && whole) return wrap(Math.round((a * 2 - minuteOf(t)) / 60) * 60 + minuteOf(t));
    if (hand === "hour") return wrap(Math.round(a * 2 / snap) * snap);
    var m = Math.round(a / 6 / snap) * snap % 60, diff = m - minuteOf(t);
    if (diff > 30) diff -= 60;
    if (diff < -30) diff += 60;
    return wrap(t + diff);
  }

  /** Arrow keys on a hand (by is 1 or -1): the hour hand moves an hour, the minute hand to the next step of
      `snap` minutes that way (from 4:10 with quarters, on to 4:15 or back to 4:00). */
  function step(t, hand, by, snap) {
    snap = snap || SNAP;
    if (hand === "hour") return wrap(t + by * 60);
    var off = minuteOf(t) % snap;
    return wrap(by > 0 ? t + snap - off : t - (off || snap));
  }

  /** A few words on a wrong answer while clock help is on: how to read the time (or count the time gone by). */
  function explain(q, tr) {
    if (q.ask) {
      var from = phrase(q.from, tr), to = phrase(q.time, tr), all = duration(q.duration, tr);
      var a = 60 - minuteOf(q.from);                   // minutes from the start to the next o'clock
      if (q.duration < a) return tr("explain.elapsed_same", { from: from, to: to, duration: all });
      if (q.duration === a) return tr("explain.elapsed_to_hour", { from: from, to: to, duration: all });
      var o = wrap(q.from + a);
      return tr("explain.elapsed_cross", { from: from, to: to, duration: all, o: phrase(o, tr),
        a: duration(a, tr), b: duration(q.duration - a, tr) });
    }
    var t = q.time, h = hourOf(t), m = minuteOf(t), next = nextHour(h), time = phrase(t, tr);
    if (m % 15 === 0) return tr("explain." + m, { n: m === 45 ? next : h, h: h, next: next, time: time });
    if (m % 5 === 0) return tr(m < 30 ? "explain.past5" : "explain.to5", { n: m / 5, h: h, next: next, m: m, r: 60 - m, time: time });
    var k = m % 5, five = m - k;
    if (!five) return tr("explain.minutes_start", { n: k, h: h, time: time });
    return tr("explain.minutes", { n: k, a: five / 5, five: five, m: m, h: h, time: time });
  }

  var api = {
    LEVELS: LEVELS, DURATIONS: DURATIONS, QUESTIONS: QUESTIONS, PASS: PASS, KNOWN: KNOWN, SNAP: SNAP,
    level: level, wrap: wrap, hourOf: hourOf, minuteOf: minuteOf, nextHour: nextHour, at: at,
    angles: angles, roman: roman, numeral: numeral, phrase: phrase, duration: duration, digital: digital, round: round, choices: choices,
    durationChoices: durationChoices, timesOf: timesOf, start: start, dragTo: dragTo, step: step, explain: explain
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WickTimes = api;
})(this);

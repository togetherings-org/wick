/* The third unit, "Using time": how long, timetables, planning backwards, time around the world, clock changes, and
   their review. lessons.js explains what a lesson and a task are; this adds to it. No drawing here (using-time-figures.js
   has the drawings), so tests/lessons_test.js runs it in Node.

   Real places: only cities whose clocks never change have questions about time zones, so the answers are right all year.
   Rules about changing clocks are argued about and do change, so the lesson on them teaches how a change works, says only
   broadly where it's done, and tells learners to check. The one real place that changes in its questions is in Europe. */
(function (root) {
  "use strict";
  var L = typeof module !== "undefined" && module.exports ? require("./lessons.js") : root.WickLessons;
  var T = typeof module !== "undefined" && module.exports ? require("./times.js") : root.WickTimes;
  if (typeof module !== "undefined" && module.exports) require("./analog.js");      // its lessons come first
  var w = L.words, at = L.at, between = L.between, one = L.one, shuffle = L.shuffle, choose = L.choose, times = L.times,
    numbers = L.numbers, setClock = L.setClock;

  function long(m) { return { minutes: m }; }
  /** Lengths of time to choose from, the right one first: up to four, shortest first. */
  function lengths(list) {
    var out = [];
    list.forEach(function (m) { if (m > 0 && out.indexOf(m) < 0 && out.length < 4) out.push(m); });
    return out.sort(function (a, b) { return a - b; }).map(function (m) { return { value: String(m), text: long(m) }; });
  }
  function table(caption, head, rows) { return { type: "table", caption: caption, head: head, rows: rows }; }

  // ---- How long? --------------------------------------------------------------------------------
  // On a clock with hands, times are times.js's: minutes after 12:00, 0 to 719, as in analog.js.

  // A few clocks have Roman numerals, for practice with both.
  function numerals(rnd) { return rnd() < .3 ? one(rnd, ["roman", "roman4"]) : undefined; }
  function start(rnd, minutes) { return T.at(between(rnd, 1, 12), one(rnd, minutes)); }
  function howlong(rnd, from, d) {
    var to = T.wrap(from + d);
    return choose(w("ask.howlong", { time: at(to, "phrase") }), lengths([d].concat(shuffle(rnd, T.durationChoices(d, rnd).map(Number)))), String(d),
      onward(from, d), { figure: { type: "clock", time: from, since: from, numerals: numerals(rnd) } });
  }
  /** Why it's that long: counting on to the next o'clock, over any whole hours, and then the minutes. */
  function onward(from, d) {
    var to = T.wrap(from + d), a = 60 - T.minuteOf(from), v = { from: at(from, "phrase"), to: at(to, "phrase"), all: long(d) };
    if (d % 60 === 0) { v.n = d / 60; return w("why.long_hours", v); }
    if (d > 60) {
      v.on = at(T.wrap(from + d - d % 60), "phrase"); v.hours = long(d - d % 60); v.rest = long(d % 60);
      return w("why.long_over", v);
    }
    if (d <= a) return w("why.long_same", v);
    v.o = at(T.wrap(from + a), "phrase"); v.a = long(a); v.b = long(d - a);
    return w("why.long_cross", v);
  }

  // ---- Timetables ---------------------------------------------------------------------------------

  var STOPS = ["market", "school", "hospital", "port", "bridge", "beach"];
  var SUBJECTS = ["math", "science", "reading", "music", "art", "sport"];
  function stop(s) { return w("stop." + s); }
  function to(s) { return w("to." + s); }

  /** Buses to different places, one time each. */
  function places(rnd) {
    var t = between(rnd, 7, 16) * 60 + one(rnd, [5, 10, 15, 20, 25]);
    var out = shuffle(rnd, STOPS).slice(0, 4).map(function (s) {
      var b = { stop: s, time: t };
      t += one(rnd, [15, 20, 25, 35, 40, 50]);
      return b;
    });
    return { list: out, figure: table(w("table.leaving"), [w("table.to"), w("table.leaves")],
      out.map(function (b) { return [stop(b.stop), at(b.time, "24")]; })) };
  }
  /** Buses to one place through the day. */
  function run(rnd) {
    var gap = one(rnd, [20, 25, 30, 35, 40]), t = between(rnd, 7, 16) * 60 + one(rnd, [5, 10, 15, 20, 25]), s = one(rnd, STOPS), list = [];
    for (var i = 0; i < 5; i++) list.push(t + i * gap);
    return { stop: s, gap: gap, list: list, figure: table(w("table.buses_to", { place: to(s) }), null, [list.map(function (x) { return at(x, "24"); })]) };
  }
  /** Two or three buses along the same stops. */
  function route(rnd) {
    var stops = shuffle(rnd, STOPS).slice(0, 4), legs = [0], first = between(rnd, 7, 15) * 60 + one(rnd, [0, 10, 20, 30]), i;
    for (i = 1; i < 4; i++) legs.push(legs[i - 1] + one(rnd, [8, 10, 12, 15, 20, 25]));
    var starts = [first, first + 60 + one(rnd, [0, 5, 10]), first + 125 + one(rnd, [0, 10])];
    return { stops: stops, legs: legs, starts: starts,
      figure: table(w("table.route"), [w("table.stop")].concat([1, 2, 3].map(function (n) { return w("table.bus", { n: n }); })),
        stops.map(function (s, r) { return [stop(s)].concat(starts.map(function (b) { return at(b + legs[r], "24"); })); })) };
  }
  function schoolday(rnd) {
    var t = 480, list = [], names = shuffle(rnd, SUBJECTS).slice(0, 4);
    names.splice(2, 0, "break");
    names.forEach(function (n) {
      var d = n === "break" ? 20 : one(rnd, [35, 40, 45, 50]);
      list.push({ name: n, from: t, long: d });
      t += d;
    });
    return { list: list, figure: table(w("table.school"), [w("table.from"), w("table.until"), w("table.lesson")],
      list.map(function (x) { return [at(x.from, "24"), at(x.from + x.long, "24"), w("subject." + x.name)]; })) };
  }
  function withClock(now, figure) { return { type: "both", parts: [{ type: "digital", time: now, as: "24" }, figure] }; }
  /** A time now, and the bus after it. */
  function waiting(rnd) {
    var r = run(rnd), i = between(rnd, 1, 3), before = one(rnd, [5, 7, 8, 10, 12, 15].filter(function (m) { return m < r.gap; }));
    r.i = i; r.wait = before; r.now = r.list[i] - before;
    return r;
  }

  // ---- Planning backwards -----------------------------------------------------------------------------

  /** What a plan is about, at a time of day that makes sense for it. */
  function about(rnd, t) {
    return one(rnd, ["bus", "friend"].concat(t < 780 ? ["school"] : ["film"], t >= 660 ? ["rice"] : []));
  }
  function plan(rnd, past) {
    var d, t;
    do {
      d = one(rnd, [10, 15, 20, 25, 30, 35, 40, 45]);
      t = between(rnd, 9, 20) * 60 + between(rnd, 0, 11) * 5;
    } while (past ? t % 60 >= d || t % 60 === 0 : t % 60 < d);
    return { time: t, minutes: d, begin: t - d, why: past
      ? w("why.back_past", { time: at(t, "24"), a: long(t % 60), o: at(t - t % 60, "24"), b: long(d - t % 60), all: long(d), begin: at(t - d, "24") })
      : w("why.back", { time: at(t, "24"), d: long(d), begin: at(t - d, "24") }) };
  }
  function planned(p, name) { return w("plan." + name, { time: at(p.time, "24"), d: long(p.minutes) }); }
  /** Times near one, with the slips: forward instead of back, an hour out, and ten minutes out. */
  function nearby(rnd, right, slip) {
    return times(rnd, [right].concat(slip === undefined ? [] : [slip], shuffle(rnd, [right - 60, right + 60, right - 10, right + 10])).map(L.wrap), "24");
  }
  var STEPS = [["wash", [5, 10]], ["dress", [5, 10]], ["eat", [15, 20]], ["pack", [5]], ["walk", [15, 20, 25, 30]], ["sweep", [10, 15]]];

  // ---- Time around the world ------------------------------------------------------------------------------

  // Hours from UTC, longitude, and latitude. None of these changes its clocks (time zone data 2026f).
  var CITIES = { honolulu: [-10, -158, 21], mexico: [-6, -99, 19], lima: [-5, -77, -12], buenos_aires: [-3, -58, -35], praia: [-1, -24, 15],
    freetown: [0, -13, 8], lagos: [1, 3, 6], johannesburg: [2, 28, -26], nairobi: [3, 37, -1], dubai: [4, 55, 25], karachi: [5, 67, 25],
    dhaka: [6, 90, 24], bangkok: [7, 100, 14], singapore: [8, 104, 1], tokyo: [9, 140, 36], brisbane: [10, 153, -27] };
  var NAMES = Object.keys(CITIES), DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  function city(c) { return w("city." + c); }
  function zone(c) { return CITIES[c][0]; }
  function hours(n) { return long(Math.abs(n) * 60); }
  /** Two cities at least `least` hours apart, and at most `most`: the difference is from the first to the second. */
  function two(rnd, least, most) {
    var a, b, d;
    do { a = one(rnd, NAMES); b = one(rnd, NAMES); d = zone(b) - zone(a); } while (Math.abs(d) < least || Math.abs(d) > most);
    return { a: a, b: b, d: d };
  }
  function related(p) {
    return w(p.d > 0 ? "zone.ahead" : "zone.behind", { a: city(p.a), b: city(p.b), hours: hours(p.d) });
  }
  function zoneWhy(p, t) {
    return w(p.d > 0 ? "why.zone_ahead" : "why.zone_behind", { a: city(p.a), b: city(p.b), hours: hours(p.d), time: at(t, "24"), then: at(L.wrap(t + p.d * 60), "24") });
  }
  /** A pair, and a time in the first that's still the same day in the second. */
  function sameDay(rnd) {
    var p = two(rnd, 2, 9), t;
    do { t = between(rnd, 1, 22) * 60 + one(rnd, [0, 0, 15, 30, 45]); } while (t + p.d * 60 < 60 || t + p.d * 60 >= 1380);
    p.time = t; p.then = t + p.d * 60;
    return p;
  }
  function onDay(t, day) { return w("day.time", { time: at(t, "24"), day: w("day." + DAYS[(day + 7) % 7]) }); }

  // ---- Clock changes -----------------------------------------------------------------------------------------

  // Hours from UTC in winter: cities that move their clocks for summer, and ones that never do.
  var CHANGE = { london: 0, paris: 1, athens: 2 }, STAY = { freetown: 0, lagos: 1, nairobi: 3, dubai: 4, bangkok: 7, tokyo: 9 };
  function fact(rnd, name, list) {
    var f = one(rnd, list);
    return choose(w(name + "." + f), shuffle(rnd, ["a", "b", "c"]).map(function (x) { return { value: x, text: w(name + "." + f + "." + x) }; }), "a", w(name + "." + f + ".why"));
  }

  var MAKE = {
    // -- How long?
    howlong: function (rnd) { return howlong(rnd, start(rnd, [0, 5, 10, 15, 20, 25, 30]), one(rnd, [10, 15, 20, 25, 30])); },
    cross: function (rnd) {
      var from = start(rnd, [35, 40, 45, 50]), d;
      do { d = one(rnd, [20, 25, 30, 35, 40, 45, 50]); } while (d <= 60 - T.minuteOf(from));
      return howlong(rnd, from, d);
    },
    longer: function (rnd) { return howlong(rnd, start(rnd, [0, 5, 10, 15, 20, 30, 40]), one(rnd, [60, 65, 70, 75, 80, 90, 120, 135, 150])); },
    later: function (rnd) {
      var from = start(rnd, [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50]), d = one(rnd, [10, 15, 20, 25, 30, 40, 45, 60, 75, 90]);
      return { kind: "hands", snap: 5, since: true, from: from, answer: T.wrap(from + d), numerals: numerals(rnd), prompt: w("ask.later", { d: long(d) }),
        explain: onward(from, d), figure: null, subject: null, choices: null };
    },
    between: function (rnd) {
      var from = between(rnd, 8, 19) * 60 + one(rnd, [0, 10, 15, 20, 30, 40, 45, 50]), d = one(rnd, [35, 45, 50, 60, 75, 80, 90, 105, 120, 150, 165]);
      var a = 60 - from % 60, end = from + d;
      return choose(w("ask.between." + one(rnd, ["film", "match", "bus", "lesson"]), { from: at(from, "24"), to: at(end, "24") }),
        lengths([d].concat(shuffle(rnd, [d + 60, d - 60, d + 10, d - 10, d + 15]))), String(d),
        d % 60 === 0 ? w("why.long_hours", { n: d / 60, from: at(from, "24"), to: at(end, "24"), all: long(d) })
          : d > 60 ? w("why.long_over", { from: at(from, "24"), on: at(end - d % 60, "24"), hours: long(d - d % 60), rest: long(d % 60), to: at(end, "24"), all: long(d) })
            : d <= a ? w("why.long_same", { from: at(from, "24"), to: at(end, "24"), all: long(d) })
              : w("why.long_cross", { from: at(from, "24"), o: at(from + a, "24"), a: long(a), to: at(end, "24"), b: long(d - a), all: long(d) }));
    },

    // -- Timetables
    leaves: function (rnd) {
      var p = places(rnd), b = one(rnd, p.list);
      return choose(w("ask.leaves", { place: to(b.stop) }), times(rnd, [b.time].concat(p.list.map(function (x) { return x.time; })), "24"), String(b.time),
        w("why.leaves", { place: stop(b.stop), time: at(b.time, "24") }), { figure: p.figure });
    },
    goes: function (rnd) {
      var p = places(rnd), b = one(rnd, p.list);
      return choose(w("ask.goes", { time: at(b.time, "24") }), p.list.map(function (x) { return { value: x.stop, text: stop(x.stop) }; }), b.stop,
        w("why.goes", { place: stop(b.stop), time: at(b.time, "24") }), { figure: p.figure });
    },
    nextbus: function (rnd) {
      var r = waiting(rnd), i = r.i;
      return choose(w("ask.nextbus", { now: at(r.now, "24") }), times(rnd, [r.list[i], r.list[i - 1], r.list[i + 1], r.list[0], r.list[4]], "24"), String(r.list[i]),
        w("why.nextbus", { now: at(r.now, "24"), gone: at(r.list[i - 1], "24"), next: at(r.list[i], "24") }), { figure: withClock(r.now, r.figure) });
    },
    wait: function (rnd) {
      var r = waiting(rnd), next = r.list[r.i];
      return choose(w("ask.wait", { now: at(r.now, "24") }), lengths([r.wait, r.gap - r.wait, r.wait + r.gap, r.wait + 5, r.wait + 10]), String(r.wait),
        w("why.wait", { now: at(r.now, "24"), next: at(next, "24"), d: long(r.wait) }), { figure: withClock(r.now, r.figure) });
    },
    arrive: function (rnd) {
      var r = route(rnd), bus = between(rnd, 0, 2), row = between(rnd, 1, 3), other = (bus + 1) % 3, right = r.starts[bus] + r.legs[row];
      return choose(w("ask.arrive", { n: bus + 1, place: to(r.stops[row]) }),
        times(rnd, [right, r.starts[other] + r.legs[row], r.starts[bus] + r.legs[row - 1], r.starts[(bus + 2) % 3] + r.legs[row]], "24"), String(right),
        w("why.arrive", { n: bus + 1, place: stop(r.stops[row]), time: at(right, "24") }), { figure: r.figure });
    },
    ride: function (rnd) {
      var r = route(rnd), bus = between(rnd, 0, 2), a = between(rnd, 0, 2), b = between(rnd, a + 1, 3), d = r.legs[b] - r.legs[a];
      return choose(w("ask.ride", { n: bus + 1, a: from_(r.stops[a]), b: to(r.stops[b]) }), lengths([d, d + 5, d + 10, d - 5, d + 15]), String(d),
        w("why.ride", { a: at(r.starts[bus] + r.legs[a], "24"), b: at(r.starts[bus] + r.legs[b], "24"), d: long(d) }), { figure: r.figure });
    },
    slot: function (rnd) {
      var s = schoolday(rnd), i = between(rnd, 0, 4), x = s.list[i], now = x.from + between(rnd, 1, 3) * 5;
      var others = shuffle(rnd, s.list.filter(function (y) { return y !== x; })).slice(0, 3);
      return choose(w("ask.slot", { now: at(now, "24") }), shuffle(rnd, [x].concat(others)).map(function (y) { return { value: y.name, text: w("subject." + y.name) }; }), x.name,
        w("why.slot", { now: at(now, "24"), from: at(x.from, "24"), to: at(x.from + x.long, "24"), lesson: w("subject." + x.name) }), { figure: withClock(now, s.figure) });
    },
    lasts: function (rnd) {
      var s = schoolday(rnd), x = one(rnd, s.list.filter(function (y) { return y.name !== "break"; }));
      return choose(w("ask.lasts", { lesson: w("subject." + x.name) }), lengths([x.long, x.long + 5, x.long - 5, x.long + 10]), String(x.long),
        w("why.ride", { a: at(x.from, "24"), b: at(x.from + x.long, "24"), d: long(x.long) }), { figure: s.figure });
    },

    // -- Planning backwards
    back: function (rnd) {
      var p = plan(rnd, false);
      return choose(planned(p, about(rnd, p.time)), nearby(rnd, p.begin, p.time + p.minutes), String(p.begin), p.why);
    },
    backpast: function (rnd) {
      var p = plan(rnd, true);
      return choose(planned(p, about(rnd, p.time)), nearby(rnd, p.begin, p.begin + 60), String(p.begin), p.why);
    },
    setback: function (rnd) {
      var p = plan(rnd, rnd() < .5);
      return setClock(rnd, p.begin, "24", w("ask.setback", { plan: planned(p, about(rnd, p.time)) }), p.why);
    },
    steps: function (rnd) {
      var list = shuffle(rnd, STEPS).slice(0, 3).map(function (s) { return [s[0], one(rnd, s[1])]; }), all = 0;
      list.forEach(function (s) { all += s[1]; });
      var t = one(rnd, [450, 480, 510, 540, 600]), begin = t - all, last = list[2][1];
      return choose(w("ask.steps", { time: at(t, "24") }), times(rnd, [begin, t - last, begin + 10, begin - 10, begin + 60], "24"), String(begin),
        w("why.steps", { a: list[0][1], b: list[1][1], c: list[2][1], all: long(all), time: at(t, "24"), begin: at(begin, "24") }),
        { figure: table(w("table.steps"), null, list.map(function (s) { return [w("step." + s[0]), long(s[1])]; })) });
    },
    spare: function (rnd) {
      var p = plan(rnd, rnd() < .5), name = about(rnd, p.time), extra = one(rnd, [5, 10, 15]), begin = p.begin - extra;
      return choose(w("ask.spare", { plan: planned(p, name === "rice" ? "friend" : name), extra: long(extra) }),
        times(rnd, [begin, p.begin, p.begin + extra, begin - 10, begin + 60], "24"), String(begin),
        w("why.spare", { d: long(p.minutes), extra: long(extra), all: long(p.minutes + extra), time: at(p.time, "24"), begin: at(begin, "24") }));
    },
    lastbus: function (rnd) {
      var r = run(rnd), i = between(rnd, 1, 3), d = one(rnd, [10, 15, 20, 25, 30]), early = one(rnd, [0, 3, 5, 8]);
      var by = r.list[i] + d + early;
      return choose(w("ask.lastbus", { place: to(r.stop), d: long(d), time: at(by, "24") }), times(rnd, [r.list[i], r.list[i + 1], r.list[i - 1], r.list[4], r.list[0]], "24"), String(r.list[i]),
        w("why.lastbus", { time: at(by, "24"), d: long(d), by: at(by - d, "24"), bus: at(r.list[i], "24"), late: at(r.list[i + 1], "24") }), { figure: r.figure });
    },

    // -- Time around the world
    daynight: function (rnd) {
      // The middle of the day or of the night there, so there's no doubt
      var c, day = rnd() < .5, t, utc, sun;
      do {
        c = one(rnd, NAMES);
        t = (day ? between(rnd, 9, 15) : (between(rnd, 21, 27) % 24)) * 60;
        utc = L.wrap(t - zone(c) * 60);
        sun = (utc + CITIES[c][1] * 4 + 1440) % 1440;       // the time by the sun, which the map's light goes by
      } while (day ? sun < 480 || sun > 960 : sun > 240 && sun < 1200);
      return choose(w("ask.daynight", { city: city(c) }), [{ value: "day", text: w("sky.day") }, { value: "night", text: w("sky.night") }], day ? "day" : "night",
        w(day ? "why.city_day" : "why.city_night", { city: city(c) }), { figure: { type: "map", time: utc, cities: [c] } });
    },
    ahead: function (rnd) {
      var p = two(rnd, 3, 14), later = p.d > 0 ? p.b : p.a, sooner = p.d > 0 ? p.a : p.b;
      return choose(w("ask.ahead"), shuffle(rnd, [p.a, p.b]).map(function (c) { return { value: c, text: city(c) }; }), later,
        w("why.ahead", { a: city(later), b: city(sooner) }), { figure: { type: "map", cities: [p.a, p.b] } });
    },
    zone: function (rnd) {
      var p = sameDay(rnd);
      return choose(w("ask.zone", { rule: related(p), time: at(p.time, "24"), a: city(p.a), b: city(p.b) }),
        times(rnd, [p.then, p.time - p.d * 60, p.then + 60, p.then - 60].map(L.wrap), "24"), String(p.then), zoneWhy(p, p.time));
    },
    zoneset: function (rnd) {
      var p = sameDay(rnd);
      return setClock(rnd, p.then, "24", w("ask.zoneset", { rule: related(p), time: at(p.time, "24"), a: city(p.a), b: city(p.b) }), zoneWhy(p, p.time));
    },
    utcdiff: function (rnd) {
      var p = two(rnd, 2, 14), a = zone(p.a), b = zone(p.b), d = Math.abs(p.d), slip = Math.abs(Math.abs(a) - Math.abs(b));
      var cross = a * b < 0;
      return choose(w("ask.utcdiff", { a: city(p.a), b: city(p.b) }), numbers([d, slip === d ? d + 2 : slip, d + 1, d - 1, d + 3], "hours"), String(d),
        w(cross ? "why.utc_cross" : "why.utc_same", { a: w("utc", { zone: sign(a) }), b: w("utc", { zone: sign(b) }), x: Math.abs(a), y: Math.abs(b), big: Math.max(Math.abs(a), Math.abs(b)), small: Math.min(Math.abs(a), Math.abs(b)), n: d }),
        { figure: table(w("table.zones"), null, [p.a, p.b].map(function (c) { return [city(c), w("utc", { zone: sign(zone(c)) })]; })) });
    },
    otherday: function (rnd) {
      var p, t, sum, day = between(rnd, 0, 6);
      do { p = two(rnd, 3, 12); t = between(rnd, 1, 23) * 60 + one(rnd, [0, 0, 30]); sum = t + p.d * 60; } while (sum >= 0 && sum < 1440);
      var then = L.wrap(sum), by = sum < 0 ? -1 : 1, right = onDay(then, day + by);
      return choose(w("ask.otherday", { rule: related(p), now: onDay(t, day), a: city(p.a), b: city(p.b) }),
        shuffle(rnd, [{ value: "right", text: right }, { value: "same", text: onDay(then, day) }, { value: "wrong", text: onDay(then, day - by) }]), "right",
        w(by > 0 ? "why.next_date" : "why.date_before", { hours: hours(p.d), then: right }));
    },

    // -- Clock changes
    idea: function (rnd) { return fact(rnd, "idea", ["why", "how", "standard", "near"]); },
    where: function (rnd) { return fact(rnd, "where", ["everyone", "south", "check"]); },
    change: function (rnd) {
      var t = between(rnd, 1, 22) * 60 + L.someMinutes(rnd), on = rnd() < .5, right = t + (on ? 60 : -60);
      return choose(w(on ? "ask.change_on" : "ask.change_back", { time: at(t, "24") }), times(rnd, [right, t + (on ? -60 : 60), t, L.wrap(t + (on ? 120 : -120))], "24"), String(right),
        w(on ? "why.change_on" : "why.change_back", { time: at(t, "24"), then: at(right, "24") }), { figure: { type: "digital", time: t, as: "24" } });
    },
    setchange: function (rnd) {
      var t = between(rnd, 1, 22) * 60 + L.someMinutes(rnd), on = rnd() < .5, right = t + (on ? 60 : -60);
      var q = setClock(rnd, right, "24", w(on ? "ask.setchange_on" : "ask.setchange_back"), w(on ? "why.change_on" : "why.change_back", { time: at(t, "24"), then: at(right, "24") }));
      q.from = t;                                       // the clock as it was before the change
      return q;
    },
    season: function (rnd) {
      var c = one(rnd, Object.keys(CHANGE)), s, d, t;
      do { s = one(rnd, Object.keys(STAY)); d = CHANGE[c] - STAY[s]; t = between(rnd, 8, 20) * 60 + one(rnd, [0, 15, 30, 45]); } while (Math.abs(d) > 7 || t + d * 60 < 60 || t + d * 60 > 1300);
      var right = t + d * 60 + 60;
      return choose(w("ask.season", { rule: d === 0 ? w("season.same", { a: city(s), b: city(c) }) : w(d > 0 ? "season.ahead" : "season.behind", { a: city(s), b: city(c), hours: hours(d) }),
        time: at(t, "24"), a: city(s), b: city(c) }), times(rnd, [right, right - 60, right - 120, right + 60], "24"), String(right),
        w("why.season", { b: city(c), winter: at(right - 60, "24"), summer: at(right, "24") }));
    },
    night: function (rnd) {
      var bed = between(rnd, 21, 22) * 60 + one(rnd, [0, 30]), up = between(rnd, 6, 7) * 60 + one(rnd, [0, 30]), on = rnd() < .5;
      var usual = 1440 - bed + up, right = usual + (on ? -60 : 60);
      return choose(w(on ? "ask.night_on" : "ask.night_back", { bed: at(bed, "24"), up: at(up, "24") }), lengths([right, usual, usual + (on ? 60 : -60)]), String(right),
        w(on ? "why.night_on" : "why.night_back", { usual: long(usual), all: long(right) }));
    }
  };
  function from_(s) { return w("from." + s); }
  function sign(n) { return (n < 0 ? "\u2212" : "+") + Math.abs(n); }

  L.add({ make: MAKE, lessons: [
    { id: "elapsed-time",
      pages: [
        { id: "round", figure: { type: "passing", time: 200, start: 180, play: true }, practice: ["howlong", "howlong"] },
        { id: "onto", figure: { type: "jumps", as: "phrase", stops: [220, 240, 255] }, practice: ["cross", "cross"] },
        { id: "hours", figure: { type: "jumps", as: "phrase", stops: [150, 210, 270, 285] }, practice: ["longer", "longer"] },
        { id: "later", figure: null, practice: ["later", "later"] },
        { id: "between", figure: { type: "jumps", as: "24", stops: [690, 750, 780] }, practice: ["between", "between"] }
      ],
      quiz: { howlong: 1, cross: 2, longer: 2, later: 3, between: 2 } },
    { id: "timetables",
      pages: [
        { id: "board", figure: table(w("table.leaving"), [w("table.to"), w("table.leaves")], [[stop("market"), at(490, "24")], [stop("school"), at(515, "24")], [stop("port"), at(555, "24")]]),
          practice: ["leaves", "goes"] },
        { id: "nextone", figure: { type: "buses", now: 600, list: [580, 610, 640, 670], stop: "market" }, practice: ["nextbus", "nextbus"] },
        { id: "waiting", figure: { type: "jumps", as: "24", stops: [832, 840, 850] }, practice: ["wait", "wait"] },
        { id: "stops", figure: table(w("table.route"), [w("table.stop"), w("table.bus", { n: 1 }), w("table.bus", { n: 2 })],
          [[stop("bridge"), at(540, "24"), at(600, "24")], [stop("market"), at(552, "24"), at(612, "24")], [stop("beach"), at(570, "24"), at(630, "24")]]), practice: ["arrive", "ride"] },
        { id: "schoolday", figure: table(w("table.school"), [w("table.from"), w("table.until"), w("table.lesson")],
          [[at(480, "24"), at(520, "24"), w("subject.math")], [at(520, "24"), at(565, "24"), w("subject.reading")], [at(565, "24"), at(585, "24"), w("subject.break")]]), practice: ["slot", "lasts"] }
      ],
      quiz: { leaves: 1, goes: 1, nextbus: 2, wait: 2, arrive: 1, ride: 1, slot: 1, lasts: 1 } },
    { id: "planning-backwards",
      pages: [
        { id: "fromend", figure: { type: "jumps", as: "24", back: true, stops: [835, 860] }, practice: ["back", "back"] },
        { id: "pasthour", figure: { type: "jumps", as: "24", back: true, stops: [825, 840, 850] }, practice: ["backpast", "backpast"] },
        { id: "addsteps", figure: { type: "both", parts: [table(w("table.steps"), null, [[w("step.dress"), long(10)], [w("step.eat"), long(15)], [w("step.walk"), long(20)]]),
          { type: "jumps", as: "24", back: true, stops: [435, 445, 460, 480] }] }, practice: ["steps", "steps"] },
        { id: "spare", figure: { type: "jumps", as: "24", back: true, stops: [825, 835, 860] }, practice: ["spare", "setback"] },
        { id: "lastbus", figure: table(w("table.buses_to", { place: to("hospital") }), null, [[at(550, "24"), at(570, "24"), at(590, "24")]]), practice: ["lastbus", "lastbus"] }
      ],
      quiz: { back: 1, backpast: 2, setback: 2, steps: 2, spare: 1, lastbus: 2 } },
    { id: "time-zones",
      pages: [
        { id: "earth", figure: { type: "map", time: 720, cities: ["lima", "freetown", "nairobi", "tokyo"], play: true }, practice: ["daynight", "daynight"] },
        { id: "zones", figure: { type: "map", time: 720, cities: ["lima", "freetown", "nairobi", "tokyo"], clocks: true, play: true }, practice: ["ahead", "ahead"] },
        { id: "workout", figure: { type: "jumps", as: "24", names: ["freetown", "nairobi"], stops: [840, 1020] }, practice: ["zone", "zone", "zoneset"] },
        { id: "utc", figure: table(w("table.zones"), null, ["lima", "freetown", "lagos", "nairobi", "tokyo"].map(function (c) { return [city(c), w("utc", { zone: sign(zone(c)) })]; })), practice: ["utcdiff", "utcdiff"] },
        { id: "otherday", figure: { type: "map", time: 1320, cities: ["lima", "freetown", "tokyo"], clocks: true, days: true, play: true }, practice: ["otherday", "otherday"] }
      ],
      quiz: { daynight: 1, ahead: 1, zone: 2, zoneset: 2, utcdiff: 2, otherday: 2 } },
    { id: "clock-changes",
      pages: [
        { id: "summer", figure: { type: "daylight" }, practice: ["idea", "idea"] },
        { id: "forward", figure: { type: "shift", time: 1170 }, practice: ["change", "setchange"] },
        { id: "where", figure: null, practice: ["where", "where"] },
        { id: "gap", figure: { type: "seasons", a: "freetown", b: "london", time: 900, winter: 0 }, practice: ["season", "season"] },
        { id: "night", figure: { type: "jumps", as: "24", skip: 1, stops: [1320, 1560, 1620, 1860] }, practice: ["night", "night"] }
      ],
      quiz: { idea: 2, where: 2, change: 1, setchange: 1, season: 2, night: 2 } },
    { id: "review-3", review: true,
      quiz: { cross: 1, later: 1, nextbus: 1, ride: 1, backpast: 1, steps: 1, zone: 1, otherday: 1, setchange: 1, season: 1 } }
  ] });

  var api = { CITIES: CITIES, DAYS: DAYS, sign: sign };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WickUsingTime = api;
})(this);

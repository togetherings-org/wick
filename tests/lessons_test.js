// Checks lessons.js and using-time.js: the Learn pages, the tasks to try, the quizzes, and the words for all of them in every language.
// Run: node tests/lessons_test.js
"use strict";
var fs = require("fs");
var path = require("path");
var assert = require("assert");
var L = require("../lessons.js");
var U = require("../using-time.js");
var T = require("../times.js");

var root = path.join(__dirname, "..");
var game = JSON.parse(fs.readFileSync(path.join(root, "edugame.json"), "utf8"));

// A small EduGame.t for one language, which also notes the words used (and never borrows another language's)
var used = {};
function words(code) {
  var all = JSON.parse(fs.readFileSync(path.join(root, "lang", code + ".json"), "utf8")), rules = new Intl.PluralRules(code);
  return function (key, vars) {
    var v = all[key];
    assert.ok(v !== undefined, code + " has no word " + key);
    used[key] = true;
    if (typeof v === "object") v = v[rules.select(vars.n)] || v.other;
    var said = String(v).replace(/\{(\w+)\}/g, function (a, n) {
      assert.ok(vars && vars[n] !== undefined, code + ": " + key + " needs " + n);
      return vars[n];
    });
    return said;
  };
}
var tr = {};
game.languages.forEach(function (code) { tr[code] = words(code); });

// Each lesson is a level of the game, and the other way round
assert.deepStrictEqual(L.LESSONS.map(function (l) { return l.id; }), T.LEVELS.filter(function (l) { return l.lesson; }).map(function (l) { return l.id; }));
L.LESSONS.forEach(function (l) {
  assert.strictEqual(!!l.review, !!T.level(l.id).review, l.id);
  var total = Object.keys(l.quiz).reduce(function (n, k) { return n + l.quiz[k]; }, 0);
  assert.strictEqual(total, L.QUESTIONS, l.id + "'s quiz has " + total + " questions");
  Object.keys(l.quiz).forEach(function (k) { assert.ok(L.KINDS.indexOf(k) >= 0, k); assert.notStrictEqual(k, "feel"); });
  (l.pages || []).forEach(function (p) {
    assert.ok(p.practice.length >= 2 && p.practice.length <= 3, p.id + " has a few tasks");
    p.practice.forEach(function (k) {
      assert.ok(L.KINDS.indexOf(k) >= 0, k);
      // Everything practised is asked, and the other way round (below)
      assert.ok(k === "feel" || l.quiz[k], l.id + " practises " + k + " but doesn't ask it");
    });
    game.languages.forEach(function (code) { tr[code]("learn." + p.id + ".title"); tr[code]("learn." + p.id + ".text"); });
  });
  if (!l.review) Object.keys(l.quiz).forEach(function (k) {
    assert.ok(l.pages.some(function (p) { return p.practice.indexOf(k) >= 0; }), l.id + " asks " + k + " but doesn't practise it");
  });
});
assert.strictEqual(QUESTIONS_MATCH(), true);
function QUESTIONS_MATCH() { return L.QUESTIONS === T.QUESTIONS && L.QUESTIONS === game.scoring.fields[0].max; }

// Every kind of task, many times over, in every language
L.KINDS.forEach(function (kind) {
  var rnd = L.random(kind.length * 7919 + 1);
  for (var i = 0; i < 1500; i++) check(L.make(kind, rnd), kind);
});
/** Says the words in a drawing's table: they need to be there in every language too. */
function sayFigure(f, code) {
  if (!f) return;
  if (f.type === "both") f.parts.forEach(function (p) { sayFigure(p, code); });
  if (f.type !== "table") return;
  [f.caption].concat(f.head || [], [].concat.apply([], f.rows)).forEach(function (x) {
    var s = L.text(x, tr[code]);
    assert.ok(s && !/[{}]|undefined|NaN/.test(s), code + " table: " + s);
  });
}
L.LESSONS.forEach(function (l) {
  (l.pages || []).forEach(function (p) { game.languages.forEach(function (code) { sayFigure(p.figure, code); }); });
});
function check(q, kind) {
  assert.ok(q.topic, kind + " has no lesson");
  game.languages.forEach(function (code) {
    var where = code + " " + kind + ": " + L.text(q.prompt, tr[code]);
    assert.ok(!/[{}]|undefined|NaN|\.\./.test(where + L.text(q.subject, tr[code]) + L.text(q.explain, tr[code])), where);
    if (kind === "feel") return;
    sayFigure(q.figure, code);
    assert.ok(L.text(q.explain, tr[code]).length > 10, where);
    if (q.kind === "hands") {
      assert.ok(q.answer >= 0 && q.answer < 720 && q.from >= 0 && q.from < 720 && q.answer !== q.from && q.answer % 5 === 0, where + q.answer);
      return;
    }
    if (q.kind === "set") {
      assert.ok(q.answer >= 0 && q.answer < 1440 && q.from >= 0 && q.from < 1440 && q.from !== q.answer, where + q.from);
      if (q.as === "12") assert.ok(q.answer >= 60 && q.answer < 780 && q.from >= 60 && q.from < 780, where + q.from);
      assert.ok(reach(q), where + " can't be set");
      return;
    }
    var said = q.choices.map(function (c) { return L.text(c.text, tr[code]); }), values = q.choices.map(function (c) { return c.value; });
    said.forEach(function (s) { assert.ok(s && !/[{}]|undefined|NaN/.test(s), where + " > " + s); });
    assert.ok(said.length >= 2 && said.length <= 4, where + said);
    assert.strictEqual(new Set(said).size, said.length, where + ": two answers read the same: " + said);
    assert.strictEqual(new Set(values).size, values.length, where);
    values.forEach(function (v) { assert.strictEqual(typeof v, "string"); });
    [].concat(q.answer).forEach(function (a) { assert.ok(values.indexOf(a) >= 0, where + ": the answer isn't there"); });
    assert.ok(L.right(q, q.answer) && !L.right(q, values.filter(function (v) { return v !== q.answer; })[0]), where);
  });
}
// A clock can be set with its buttons
function reach(q) {
  var t = q.from;
  [["hour", 24], ["tens", 6], ["ones", 10]].forEach(function (p) {
    for (var i = 0; i < p[1]; i++) {
      var same = p[0] === "hour" ? Math.floor(t / 60) === Math.floor(q.answer / 60)
        : p[0] === "tens" ? Math.floor(t % 60 / 10) === Math.floor(q.answer % 60 / 10) : t % 10 === q.answer % 10;
      if (same) break;
      t = L.turn(t, p[0], 1, q.as);
    }
  });
  return t === q.answer;
}

// The answers are right, worked out another way
function many(kind, test) { var rnd = L.random(99); for (var i = 0; i < 400; i++) test(L.make(kind, rnd)); }
many("next", function (q) { assert.strictEqual(Number(q.answer), q.figure.time + 1); assert.ok(q.figure.time < 12 * 60); });
many("next24", function (q) { assert.strictEqual(Number(q.answer), (q.figure.time + 1) % 1440); });
many("candle", function (q) { assert.strictEqual(Number(q.answer), q.figure.gone); });
many("left", function (q) { assert.strictEqual(Number(q.answer), q.figure.parts - q.figure.gone); });
many("sundial", function (q) { assert.strictEqual(Number(q.answer), q.figure.time); });
many("part", function (q) { assert.ok(q.figure.time >= 60 && q.figure.time < 780); });
["first", "first24", "first12"].forEach(function (k) {
  many(k, function (q) {
    var all = q.choices.map(function (c) { return Number(c.value); });
    assert.strictEqual(Number(q.answer), q.prompt.w === "ask.latest" ? Math.max.apply(null, all) : Math.min.apply(null, all));
  });
});
many("twelve", function (q) { assert.strictEqual(L.text({ time: Number(q.answer), as: "ampm" }, tr.en), q.prompt.w === "ask.noon" ? "12:00 p.m." : "12:00 a.m."); });

// ... and in "Using time"
many("howlong", function (q) { assert.ok(q.figure.time % 60 + Number(q.answer) <= 60); });
many("cross", function (q) { assert.ok(q.figure.time % 60 + Number(q.answer) > 60 && Number(q.answer) < 60); });
many("longer", function (q) { assert.ok(Number(q.answer) >= 60); });
many("later", function (q) { assert.ok(q.from !== q.answer); });
function rows(q) { var f = q.figure.type === "both" ? q.figure.parts[1] : q.figure; return f.rows; }
["nextbus", "wait"].forEach(function (k) {
  many(k, function (q) {
    var now = q.figure.parts[0].time, next = rows(q)[0].map(function (x) { return x.time; }).filter(function (t) { return t > now; })[0];
    assert.strictEqual(Number(q.answer), k === "wait" ? next - now : next);
  });
});
many("steps", function (q) {
  var all = rows(q).reduce(function (n, r) { return n + r[1].minutes; }, 0);
  assert.strictEqual(Number(q.answer), q.prompt.v.time.time - all);
});
many("lastbus", function (q) {
  var by = q.prompt.v.time.time - q.prompt.v.d.minutes;
  var last = rows(q)[0].map(function (x) { return x.time; }).filter(function (t) { return t <= by; }).pop();
  assert.strictEqual(Number(q.answer), last);
});
["back", "backpast", "setback"].forEach(function (k) {
  many(k, function (q) {
    var p = k === "setback" ? q.prompt.v.plan : q.prompt;
    assert.strictEqual(Number(q.answer), p.v.time.time - p.v.d.minutes);
    if (k !== "setback") assert.strictEqual(Math.floor(q.answer / 60) < Math.floor(p.v.time.time / 60), k === "backpast");
  });
});
// Day and night agree with the sun, and with the clock there
many("daynight", function (q) {
  var c = U.CITIES[q.figure.cities[0]], sun = (q.figure.time + c[1] * 4 + 2880) % 1440, clock = (q.figure.time + c[0] * 60 + 1440) % 1440;
  [sun, clock].forEach(function (t) { assert.strictEqual(t >= 360 && t < 1080 ? "day" : "night", q.answer); });
});
many("ahead", function (q) {
  var c = q.figure.cities, a = U.CITIES[c[0]], b = U.CITIES[c[1]];
  assert.strictEqual(q.answer, a[0] > b[0] ? c[0] : c[1]);
  assert.strictEqual(a[0] > b[0], a[1] > b[1], "ahead is east on the map: " + c);
});
["zone", "zoneset"].forEach(function (k) {
  many(k, function (q) {
    var a = q.prompt.v.a.w.slice(5), b = q.prompt.v.b.w.slice(5);
    assert.strictEqual(Number(q.answer), q.prompt.v.time.time + (U.CITIES[b][0] - U.CITIES[a][0]) * 60);
  });
});
many("night", function (q) { assert.ok(Number(q.answer) >= 390 && Number(q.answer) <= 690); });
// The cities really keep one time all year (as far as this computer's time zone data knows)
var ZONES = { honolulu: "Pacific/Honolulu", mexico: "America/Mexico_City", lima: "America/Lima", buenos_aires: "America/Argentina/Buenos_Aires",
  praia: "Atlantic/Cape_Verde", freetown: "Africa/Freetown", lagos: "Africa/Lagos", johannesburg: "Africa/Johannesburg", nairobi: "Africa/Nairobi",
  dubai: "Asia/Dubai", karachi: "Asia/Karachi", dhaka: "Asia/Dhaka", bangkok: "Asia/Bangkok", singapore: "Asia/Singapore", tokyo: "Asia/Tokyo", brisbane: "Australia/Brisbane" };
assert.deepStrictEqual(Object.keys(ZONES).sort(), Object.keys(U.CITIES).sort());
Object.keys(ZONES).forEach(function (c) {
  for (var month = 0; month < 12; month++) {
    var hour = new Intl.DateTimeFormat("en-GB", { timeZone: ZONES[c], hour: "2-digit", hourCycle: "h23" }).format(new Date(Date.UTC(2026, month, 15, 12)));
    assert.strictEqual(Number(hour), 12 + U.CITIES[c][0], c + " in month " + (month + 1));
  }
});

// Quizzes: ten different questions each time
L.LESSONS.forEach(function (l) {
  for (var seed = 1; seed <= 200; seed++) {
    var quiz = L.quiz(l.id, seed), asked = quiz.map(function (q) { return JSON.stringify([q.prompt, q.subject, q.figure, q.answer]); });
    assert.strictEqual(quiz.length, L.QUESTIONS);
    assert.strictEqual(new Set(asked).size, asked.length, l.id + " asks the same thing twice (seed " + seed + ")");
    if (!l.review) quiz.forEach(function (q) { assert.strictEqual(q.topic, l.id); });
    else assert.strictEqual(new Set(quiz.map(function (q) { return q.topic; })).size, l.id === "review-1" ? 4 : 5, l.id + " has questions from every lesson in its unit");
  }
});

// Saying times
function said(t, as, code) { return L.sayTime(t, as, tr[code]); }
assert.strictEqual(said(0, "24", "en"), "00:00");
assert.strictEqual(said(0, "ampm", "en"), "12:00 a.m.");
assert.strictEqual(said(720, "ampm", "en"), "12:00 p.m.");
assert.strictEqual(said(935, "said", "en"), "3:35 p.m.");
assert.strictEqual(said(425, "spoken", "en"), "seven oh five");
assert.strictEqual(said(420, "spoken", "en"), "seven o'clock");
assert.strictEqual(said(440, "spoken", "en"), "seven twenty");
assert.strictEqual(said(0, "said", "fr"), "minuit");
assert.strictEqual(said(720, "said", "fr"), "midi");
assert.strictEqual(said(30, "said", "fr"), "minuit 30");
assert.strictEqual(said(735, "said", "fr"), "midi 15");
assert.strictEqual(said(935, "said", "fr"), "3 h 35 de l'après-midi");
assert.strictEqual(said(1235, "said", "fr"), "8 h 35 du soir");
assert.strictEqual(said(1235, "ampm", "fr"), "8:35 PM");
assert.strictEqual(said(60, "spoken", "fr"), "une heure");
assert.strictEqual(said(441, "spoken", "fr"), "sept heures vingt et une");
game.languages.forEach(function (code) { assert.strictEqual(tr[code]("number_words").split("|").length, 60, code); });

// Turning a digital clock's parts: each goes round by itself
assert.strictEqual(L.turn(12 * 60 + 5, "hour", 1, "12"), 60 + 5);
assert.strictEqual(L.turn(60, "hour", -1, "12"), 12 * 60);
assert.strictEqual(L.turn(23 * 60, "hour", 1, "24"), 0);
assert.strictEqual(L.turn(0, "hour", -1, "24"), 23 * 60);
assert.strictEqual(L.turn(60 + 59, "ones", 1, "12"), 60 + 50);
assert.strictEqual(L.turn(60 + 59, "tens", 1, "12"), 60 + 9);
assert.strictEqual(L.feel(10.4, 10), "spot_on");
assert.strictEqual(L.feel(8.5, 10), "close");
assert.strictEqual(L.feel(6, 10), "early");
assert.strictEqual(L.feel(14, 10), "late");

// No words left over from a question that isn't asked any more
var en = JSON.parse(fs.readFileSync(path.join(root, "lang", "en.json"), "utf8"));
var extra = Object.keys(en).filter(function (k) { return /^(ask|why|event|thing|timer|shadow|said|spoken|half|part|stop|to|from|subject|plan|step|city|day|zone|season|idea|where)\./.test(k) && !used[k]; });
assert.deepStrictEqual(extra, [], "words no task uses");

console.log("lessons_test.js: all passed");

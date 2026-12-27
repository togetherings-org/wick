// Checks lessons.js: the Learn pages, the tasks to try, the quizzes, and the words for all of them in every language.
// Run: node tests/lessons_test.js
"use strict";
var fs = require("fs");
var path = require("path");
var assert = require("assert");
var L = require("../lessons.js");
var T = require("../times.js");
var A = require("../analog.js");          // adds lessons 5 to 11 and Review II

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

// Each lesson is a level of the game, in the same order, and the other way round (but for the elapsed one)
assert.deepStrictEqual(L.LESSONS.map(function (l) { return l.id; }), T.LEVELS.filter(function (l) { return !l.elapsed; }).map(function (l) { return l.id; }));
var pageIds = [].concat.apply([], L.LESSONS.map(function (l) { return (l.pages || []).map(function (p) { return p.id; }); }));
assert.strictEqual(new Set(pageIds).size, pageIds.length, "two pages with the same words");
L.LESSONS.forEach(function (l) {
  assert.strictEqual(!!l.review, !!T.level(l.id).review, l.id);
  // A lesson without a quiz of its own ends in a round (times.js): reading and setting the clock, both practised
  assert.strictEqual(!!l.quiz, !!T.level(l.id).lesson, l.id);
  if (l.quiz) {
    var total = Object.keys(l.quiz).reduce(function (n, k) { return n + l.quiz[k]; }, 0);
    assert.strictEqual(total, L.QUESTIONS, l.id + "'s quiz has " + total + " questions");
  } else {
    ["read_", "hands_"].forEach(function (k) {
      assert.ok(l.pages.some(function (p) { return p.practice.some(function (x) { return x.indexOf(k) === 0; }); }), l.id + " doesn't practise " + k);
    });
  }
  Object.keys(l.quiz || {}).forEach(function (k) { assert.ok(L.KINDS.indexOf(k) >= 0, k); assert.notStrictEqual(k, "feel"); });
  (l.pages || []).forEach(function (p) {
    assert.ok(p.practice.length >= 2 && p.practice.length <= 3, p.id + " has a few tasks");
    p.practice.forEach(function (k) {
      assert.ok(L.KINDS.indexOf(k) >= 0, k);
      // Everything practised is asked, and the other way round (below)
      assert.ok(k === "feel" || !l.quiz || l.quiz[k], l.id + " practises " + k + " but doesn't ask it");
    });
    game.languages.forEach(function (code) { tr[code]("learn." + p.id + ".title"); tr[code]("learn." + p.id + ".text"); });
  });
  if (!l.review) Object.keys(l.quiz || {}).forEach(function (k) {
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
function check(q, kind) {
  assert.ok(q.topic, kind + " has no lesson");
  game.languages.forEach(function (code) {
    var where = code + " " + kind + ": " + L.text(q.prompt, tr[code]);
    assert.ok(!/[{}]|undefined|NaN|\.\./.test(where + L.text(q.subject, tr[code]) + L.text(q.explain, tr[code])), where);
    if (kind === "feel") return;
    assert.ok(L.text(q.explain, tr[code]).length > 10, where);
    if (q.kind === "hands") {
      assert.ok(q.answer !== q.from && q.answer >= 0 && q.answer < (q.second ? 60 : 720), where);
      if (!q.second) assert.strictEqual(q.answer % q.snap, 0, where + " can't be set");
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

// Quizzes: ten different questions each time
L.LESSONS.forEach(function (l) {
  if (!l.quiz) return;
  for (var seed = 1; seed <= 200; seed++) {
    var quiz = L.quiz(l.id, seed), asked = quiz.map(function (q) { return JSON.stringify([q.prompt, q.subject, q.figure, q.answer, q.time]); });
    assert.strictEqual(quiz.length, L.QUESTIONS);
    assert.strictEqual(new Set(asked).size, asked.length, l.id + " asks the same thing twice (seed " + seed + ")");
    if (!l.review) quiz.forEach(function (q) { assert.strictEqual(q.topic, l.id); });
    else if (l.id === "review-1") assert.strictEqual(new Set(quiz.map(function (q) { return q.topic; })).size, 4, "the review has questions from all four lessons");
    else checkReview2(quiz);
  }
});

// Review II: every lesson from 7 to 11, one of the two easiest, and one with the 24-hour clock; mostly ordinary numbers
function checkReview2(quiz) {
  var topics = quiz.map(function (q) { return q.topic; });
  ["quarter-hours", "five-minutes", "any-minute", "seconds", "roman-numerals", "24-hour-clock"].forEach(function (id) { assert.ok(topics.indexOf(id) >= 0, id); });
  assert.ok(topics.indexOf("hours") >= 0 || topics.indexOf("half-hours") >= 0);
  var roman = quiz.filter(function (q) { return /roman/.test(q.numerals || (q.figure && q.figure.numerals) || ""); }).length;
  assert.ok(roman === 2 || roman === 3, "Roman numerals in " + roman + " questions");
}

// Clocks with hands: the answers are right, worked out another way
function shownBy(q) { return q.figure.time; }
["read_hour", "read_half", "read_quarter", "read_five", "read_any", "near_hour", "read_roman", "easy"].forEach(function (k) {
  many(k, function (q) {
    assert.strictEqual(Number(q.answer), shownBy(q));
    assert.strictEqual(q.choices.length, 4, k);
  });
});
["fives", "marks", "quarters"].forEach(function (k) { many(k, function (q) { assert.strictEqual(Number(q.answer), shownBy(q) % 60); }); });
many("minutes_left", function (q) { assert.strictEqual(Number(q.answer), 60 - shownBy(q) % 60); });
many("same_digital", function (q) { assert.strictEqual(Number(q.answer), shownBy(q)); });
many("next_hour", function (q) { assert.strictEqual(Number(q.answer), (shownBy(q) + 60) % 720); });
many("coming_hour", function (q) { assert.strictEqual(Number(q.answer), Math.floor(shownBy(q) / 60) + 1); });
["sec_fives", "sec_any"].forEach(function (k) { many(k, function (q) { assert.strictEqual(Number(q.answer), q.figure.sec); }); });
many("read_full", function (q) { assert.strictEqual(Number(q.answer), shownBy(q) * 60 + q.figure.sec); assert.strictEqual(q.choices.length, 4); });
many("next_second", function (q) { assert.strictEqual(Number(q.answer), shownBy(q) * 60 + q.figure.sec + 1); });
many("day_or_night", function (q) {
  var hour = Math.floor(Number(q.answer) / 60);
  assert.strictEqual(Number(q.answer) % 720, shownBy(q));
  assert.strictEqual(hour >= 20 || hour < 4, q.figure.sky === "night");
  assert.strictEqual(q.choices.length, 4);
});
var LETTERS = { I: 1, V: 5, X: 10, L: 50, C: 100 };
function value(r) {
  return r.split("").reduce(function (n, c, i, all) { return n + (LETTERS[all[i + 1]] > LETTERS[c] ? -1 : 1) * LETTERS[c]; }, 0);
}
for (var n = 1; n <= 100; n++) {
  assert.strictEqual(value(T.roman(n)), n);
  assert.ok(!/IIII|XXXX/.test(T.roman(n)));
  assert.strictEqual(eval(A.sum(n).replace(/−/g, "-")), n, A.sum(n));
}
["roman_letters", "roman_add", "roman_less", "roman_write", "roman_big"].forEach(function (k) {
  many(k, function (q) {
    if (q.subject) assert.strictEqual(value(q.subject), Number(q.answer));
    else { assert.strictEqual(q.prompt.v.n, Number(q.answer)); q.choices.forEach(function (c) { assert.strictEqual(value(c.text), Number(c.value)); }); }
  });
});

// IIII for 4 is only on clocks, so nothing shows it before the page that explains it: not a page, a figure, or a task
(function () {
  var pages = L.lesson("roman-numerals").pages, four = pages.map(function (p) { return p.id; }).indexOf("four");
  assert.ok(four > 0);
  pages.slice(0, four).forEach(function (p) {
    assert.ok(p.figure.numerals !== "roman4", p.id);
    game.languages.forEach(function (code) { assert.ok(!/IIII/.test(tr[code]("learn." + p.id + ".text")), p.id); });
    p.practice.forEach(function (k) {
      many(k, function (q) {
        assert.ok(!/IIII|roman4/.test(JSON.stringify(q)), k);
        game.languages.forEach(function (code) { assert.ok(!/IIII/.test(L.text(q.explain, tr[code])), k); });
      });
    });
  });
  // ... and lessons 5 to 10 have ordinary numbers only
  L.LESSONS.forEach(function (l) {
    if (l.id === "roman-numerals") return;
    (l.pages || []).forEach(function (p) { p.practice.forEach(function (k) { many(k, function (q) { assert.ok(!/roman/.test(JSON.stringify(q)), k); }); }); });
  });
})();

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
var extra = Object.keys(en).filter(function (k) { return /^(ask|why|event|thing|timer|shadow|said|spoken|half|part|four|hands)\./.test(k) && !used[k]; });
assert.deepStrictEqual(extra, [], "words no task uses");

console.log("lessons_test.js: all passed");

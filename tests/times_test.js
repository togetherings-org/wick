// Checks times.js: the levels' questions, the answers to choose from, the hands, and the words for every
// time in every language. Run: node tests/times_test.js
"use strict";
var fs = require("fs");
var path = require("path");
var assert = require("assert");
var T = require("../times.js");

var root = path.join(__dirname, "..");
var game = JSON.parse(fs.readFileSync(path.join(root, "edugame.json"), "utf8"));

// A small EduGame.t for one language: plural sets choose by {n} with the language's own rules.
function words(code) {
  var base = JSON.parse(fs.readFileSync(path.join(root, "lang", game.languages[0] + ".json"), "utf8"));
  var own = JSON.parse(fs.readFileSync(path.join(root, "lang", code + ".json"), "utf8"));
  var all = Object.assign({}, base, own), rules = new Intl.PluralRules(code);
  return function (key, vars) {
    var v = all[key];
    assert.ok(v !== undefined, code + " has no word " + key);
    if (typeof v === "object") v = v[rules.select(vars.n)] || v.other;
    return String(v).replace(/\{(\w+)\}/g, function (a, n) { return vars[n] !== undefined ? vars[n] : a; });
  };
}

// Level ids are scoreboards: they must match edugame.json and never change.
assert.deepStrictEqual(T.LEVELS.map(function (l) { return l.id; }), Object.keys(game.scoring.boards.names));
assert.deepStrictEqual(T.LEVELS.map(function (l) { return l.id; }),
  ["measuring-time", "digital-clocks", "24-hour-clock", "am-and-pm", "review-1",
   "hours", "half-hours", "quarter-hours", "five-minutes", "any-minute",
   "seconds", "roman-numerals", "review-2", "elapsed-time"]);
// Each level is its own package, named after its board
assert.deepStrictEqual(game.packages.map(function (p) { return p.config.level; }), T.LEVELS.map(function (l) { return l.id; }));
assert.strictEqual(game.scoring.fields[0].max, T.QUESTIONS);

// Lessons are numbered in order, and reviews have no number
assert.deepStrictEqual(T.LEVELS.map(function (l) { return l.number; }), [1, 2, 3, 4, null, 5, 6, 7, 8, 9, 10, 11, null, 12]);
// The rest is about the levels with a clock with hands (tests/lessons_test.js has the others)
var CLOCKS = T.LEVELS.filter(function (l) { return !l.lesson; });

// Times and hands
assert.strictEqual(T.at(12, 0), 0);
assert.strictEqual(T.at(4, 30), 270);
assert.strictEqual(T.hourOf(0), 12);
assert.strictEqual(T.hourOf(270), 4);
assert.deepStrictEqual(T.angles(270), { hour: 135, minute: 180 });     // half past 4: the hour hand halfway to 5
assert.deepStrictEqual(T.angles(0), { hour: 0, minute: 0 });

// Dragging the minute hand past 12 carries the hour on, and back
assert.strictEqual(T.dragTo(T.at(3, 55), "minute", 2), T.at(4, 0));
assert.strictEqual(T.dragTo(T.at(4, 0), "minute", 355), T.at(4, 0));
assert.strictEqual(T.dragTo(T.at(4, 5), "minute", 330), T.at(3, 55));
assert.strictEqual(T.dragTo(T.at(4, 0), "minute", 180), T.at(4, 30));
assert.strictEqual(T.dragTo(T.at(12, 20), "minute", 330), T.at(11, 55));
// The hour hand: the minutes follow where it points
assert.strictEqual(T.dragTo(0, "hour", 135), T.at(4, 30));
assert.strictEqual(T.dragTo(0, "hour", 90), T.at(3, 0));
// ... unless it goes from hour to hour: then the minutes stay, and the nearest place for the hand wins
assert.strictEqual(T.dragTo(T.at(12, 0), "hour", 135, 5, true), T.at(5, 0));
assert.strictEqual(T.dragTo(T.at(12, 0), "hour", 128, 5, true), T.at(4, 0));
assert.strictEqual(T.dragTo(T.at(12, 45), "hour", 141, 15, true), T.at(4, 45));
assert.strictEqual(T.dragTo(T.at(3, 45), "hour", 20, 15, true), T.at(12, 45));
assert.strictEqual(T.dragTo(T.at(3, 10), "hour", 359, 5, true), T.at(12, 10));
// Roman numerals, and the clock faces' own 4
assert.deepStrictEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(T.roman), ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"]);
assert.deepStrictEqual([14, 24, 39, 40, 44, 49, 90, 99, 100].map(T.roman), ["XIV", "XXIV", "XXXIX", "XL", "XLIV", "XLIX", "XC", "XCIX", "C"]);
assert.deepStrictEqual([T.numeral(4), T.numeral(4, "roman"), T.numeral(4, "roman4"), T.numeral(9, "roman4")], ["4", "IV", "IIII", "IX"]);
// Arrow keys
assert.strictEqual(T.step(T.at(12, 55), "minute", 1), T.at(1, 0));
assert.strictEqual(T.step(T.at(12, 0), "minute", -1), T.at(11, 55));
assert.strictEqual(T.step(T.at(12, 30), "hour", -1), T.at(11, 30));
// Each level's step: quarters snap to 15 minutes, any minute to 1
assert.strictEqual(T.dragTo(T.at(4, 0), "minute", 100, 15), T.at(4, 15));
assert.strictEqual(T.dragTo(T.at(4, 30), "minute", 222, 1), T.at(4, 37));
assert.strictEqual(T.dragTo(0, "hour", 140, 1), T.at(4, 40));
assert.strictEqual(T.step(T.at(4, 10), "minute", 1, 15), T.at(4, 15));
assert.strictEqual(T.step(T.at(4, 10), "minute", -1, 15), T.at(4, 0));
assert.strictEqual(T.step(T.at(4, 15), "minute", -1, 15), T.at(4, 0));
assert.strictEqual(T.step(T.at(4, 45), "minute", 1, 15), T.at(5, 0));
assert.strictEqual(T.step(T.at(4, 37), "minute", 1, 1), T.at(4, 38));
assert.strictEqual(T.step(T.at(4, 37), "minute", 1, 5), T.at(4, 40));     // Page Up on the any-minute level
assert.strictEqual(T.step(T.at(4, 37), "minute", -1, 5), T.at(4, 35));
CLOCKS.forEach(function (lv) { assert.ok([1, 5, 15].indexOf(lv.snap) >= 0, lv.id); });

// Rounds: ten questions, taking turns, no time twice, only the level's times, with fair answers to choose from
CLOCKS.filter(function (lv) { return !lv.elapsed; }).forEach(function (lv) {
  var allowed = T.timesOf(lv);
  var seenRightAt = [0, 0, 0, 0];
  for (var seed = 1; seed <= 300; seed++) {
    var r = T.round(lv.id, seed);
    assert.strictEqual(r.length, T.QUESTIONS);
    var times = r.map(function (q) { return q.time; });
    assert.strictEqual(new Set(times).size, times.length, lv.id + ": a time twice");
    r.forEach(function (q, i) {
      assert.strictEqual(q.kind, i % 2 ? "set" : "read");
      assert.ok(allowed.indexOf(q.time) >= 0, lv.id + ": " + q.time);
      if (q.kind === "read") {
        assert.strictEqual(q.show, q.time);
        assert.strictEqual(q.answer, q.time);
        assert.strictEqual(q.choices.length, 4);
        assert.strictEqual(new Set(q.choices).size, 4);
        assert.ok(q.choices.indexOf(q.time) >= 0);
        q.choices.forEach(function (c) { assert.ok(allowed.indexOf(c) >= 0, lv.id + ": choice " + c); });
        seenRightAt[q.choices.indexOf(q.time)] += 1;
      } else {
        assert.notStrictEqual(T.hourOf(q.from), T.hourOf(q.time));
        assert.ok([0, 30].indexOf(T.minuteOf(q.from)) < 0, "the long hand starts away from 12 and 6");
      }
    });
    if (lv.id === "half-hours") {
      var halves = times.filter(function (x) { return T.minuteOf(x) === 30; }).length;
      assert.strictEqual(halves, 6, "half past comes up more often than o'clock");
    }
    // The new minutes of each level make most of its questions
    var newMinutes = { "quarter-hours": [15, 45], "five-minutes": [5, 10, 20, 25, 35, 40, 50, 55] }[lv.id];
    if (newMinutes) assert.strictEqual(times.filter(function (x) { return newMinutes.indexOf(T.minuteOf(x)) >= 0; }).length, 7, lv.id);
    if (lv.id === "any-minute") assert.strictEqual(times.filter(function (x) { return T.minuteOf(x) % 5; }).length, 8, lv.id);
  }
  // the right answer is in every place, not always the same one
  seenRightAt.forEach(function (n) { assert.ok(n > 100, lv.id + ": right answer places " + seenRightAt); });
});

// The elapsed level: taking turns, "how long" (choose the length of time from the start on the clock to the end
// in the prompt) and "later" (set the clock to the time the length of time after the start)
var elapsed = T.level("elapsed-time");
assert.ok(elapsed.elapsed);
for (var seed = 1; seed <= 300; seed++) {
  var pairs = {};
  T.round("elapsed-time", seed).forEach(function (q, i) {
    assert.ok(T.DURATIONS.indexOf(q.duration) >= 0, "a length of time the level asks about: " + q.duration);
    assert.strictEqual(q.time, T.wrap(q.from + q.duration));
    assert.strictEqual(T.minuteOf(q.from) % 5, 0);
    assert.ok(!pairs[q.from + "+" + q.duration], "the same question twice");
    pairs[q.from + "+" + q.duration] = true;
    if (i % 2 === 0) {
      assert.strictEqual(q.kind, "read"); assert.strictEqual(q.ask, "howlong");
      assert.strictEqual(q.show, q.from); assert.strictEqual(q.answer, q.duration);
      assert.strictEqual(q.choices.length, 4);
      assert.strictEqual(new Set(q.choices).size, 4);
      assert.ok(q.choices.indexOf(q.duration) >= 0);
      q.choices.forEach(function (c) { assert.ok(c >= 5 && c % 5 === 0, "a length of time: " + c); });
    } else {
      assert.strictEqual(q.kind, "set"); assert.strictEqual(q.ask, "later");
    }
  });
}

// Every time of every level has words in every language, and no two times share them
game.languages.forEach(function (code) {
  var tr = words(code);
  CLOCKS.forEach(function (lv) {
    var said = T.timesOf(lv).map(function (x) { return T.phrase(x, tr); });
    said.forEach(function (s) { assert.ok(!/[{}]/.test(s), code + ": " + s); });
    assert.strictEqual(new Set(said).size, said.length, code + ": two times read the same");
  });
});
// ... and so does every length of time; every wrong answer can be explained, in words with nothing left out
game.languages.forEach(function (code) {
  var tr = words(code);
  var said = T.DURATIONS.concat([5, 95, 100, 105, 150]).map(function (d) { return T.duration(d, tr); });
  said.forEach(function (s) { assert.ok(!/[{}]/.test(s), code + ": " + s); });
  assert.strictEqual(new Set(said).size, said.length, code + ": two lengths of time read the same");
  CLOCKS.forEach(function (lv) {
    for (var seed = 1; seed <= 60; seed++) T.round(lv.id, seed).forEach(function (q) {
      var e = T.explain(q, tr);
      assert.ok(e && !/[{}]/.test(e), code + ": " + e);
    });
  });
  for (var m = 0; m < 60; m++) {
    var p = T.phrase(T.at(4, m), tr);
    assert.ok(p.indexOf(m > 30 ? "5" : "4") >= 0, code + ": " + p + " names the hour it counts from or to");
  }
});

var en = words("en"), fr = words("fr");
assert.strictEqual(T.phrase(T.at(4, 0), en), "4 o'clock");
assert.strictEqual(T.phrase(T.at(4, 30), en), "half past 4");
assert.strictEqual(T.digital(T.at(4, 30), en), "4:30");
assert.strictEqual(T.digital(T.at(12, 0), en), "12:00");
assert.strictEqual(T.phrase(T.at(1, 0), fr), "1 heure");
assert.strictEqual(T.phrase(T.at(4, 30), fr), "4 heures et demie");
assert.strictEqual(T.digital(T.at(4, 30), fr), "4 h 30");

assert.strictEqual(T.phrase(T.at(4, 15), en), "quarter past 4");
assert.strictEqual(T.phrase(T.at(4, 45), en), "quarter to 5");
assert.strictEqual(T.phrase(T.at(4, 20), en), "twenty past 4");
assert.strictEqual(T.phrase(T.at(4, 35), en), "twenty-five to 5");
assert.strictEqual(T.phrase(T.at(4, 23), en), "23 minutes past 4");
assert.strictEqual(T.phrase(T.at(4, 59), en), "1 minute to 5");
assert.strictEqual(T.phrase(T.at(4, 15), fr), "4 heures et quart");
assert.strictEqual(T.phrase(T.at(12, 45), fr), "1 heure moins le quart");     // the hour the words name decides "heure(s)"
assert.strictEqual(T.phrase(T.at(4, 40), fr), "5 heures moins vingt");
assert.strictEqual(T.phrase(T.at(1, 23), fr), "1 heure 23");
assert.strictEqual(T.phrase(T.at(4, 37), fr), "5 heures moins 23");
assert.strictEqual(T.duration(75, en), "1 hour 15 minutes");
assert.strictEqual(T.duration(60, en), "1 hour");
assert.strictEqual(T.duration(1, en), "1 minute");
assert.strictEqual(T.duration(90, fr), "1 heure 30 minutes");

console.log("times_test.js: all passed");

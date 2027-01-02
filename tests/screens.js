/* Wick Clocks' screens, for the kit's screens page (Edugame Kit's docs/SCREENS.md). Never in the game's zip.
   The same screens work in every lesson: each does what a learner would, with the game's own buttons and keys. */
(function () {
  "use strict";
  var REVIEWS = ["review-2"], ROUNDS = ["any-minute"], LESSONS = ["measuring-time", "any-minute", "elapsed-time", "time-zones"];
  var $ = function (s) { return document.querySelector(s); };
  function time(holder) { return +$(holder).getAttribute("data-time"); }

  /** Turns a hand with the right arrow key until done() says so. */
  function turn(box, hand, done) {
    for (var i = 0; i < 60 && !done(); i++) {
      $(box + " [data-hand=" + hand + "]").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
    }
  }
  /** The clock of a round of reading and setting (times.js): the time its hands show. */
  function shown() { return Math.round(parseFloat($("#clock .hand.hour").getAttribute("transform").split("(")[1]) * 2) % 720; }
  function setting(context) {                  // the time the question asks for
    var T = window.WickTimes, asks = $("#prompt").textContent;
    return T.timesOf(T.level(context.package)).filter(function (x) { return EduGame.t("set.prompt", { time: T.phrase(x, EduGame.t) }) === asks; })[0];
  }

  /** Answers a task (tasks.js) in a box: right, or wrong. */
  function task(box, right) {
    var kind = $(box).getAttribute("data-kind"), answer = $(box).getAttribute("data-answer");
    var stand = $("#stand .task-set, #stand .task-hands") ? "#stand" : box;
    if (kind === "choose") {
      $(box + " .choice" + (right ? "[data-value='" + answer + "']" : ":not([data-value='" + answer + "'])")).click();
      return;
    }
    if (kind === "order") {
      (right ? answer.split(",") : answer.split(",").reverse()).forEach(function (v) { $(box + " .choice[data-value='" + v + "']").click(); });
    } else if (kind === "set" && right) {
      [["hour", 60, 24], ["tens", 10, 6], ["ones", 1, 10]].forEach(function (p) {
        function part(t) { return p[0] === "hour" ? Math.floor(t / 60) : p[0] === "tens" ? Math.floor(t % 60 / 10) : t % 10; }
        for (var i = 0; i < p[2] && part(time(stand + " .task-set")) !== part(+answer); i++) $(stand + " [data-turn='" + p[0] + "+']").click();
      });
    } else if (kind === "hands" && right) {
      var at = function () { return time(stand + " .task-hands"); };
      if ($(stand + " .clock.only-second")) turn(stand, "second", function () { return at() === +answer; });
      else {
        turn(stand, "minute", function () { return at() % 60 === answer % 60; });
        turn(stand, "hour", function () { return at() === +answer; });
      }
    }
    $(box + " .task-check").click();           // a clock nobody has set yet is hours out: wrong
  }

  /** Answers the quiz's question on screen. */
  function question(context, right) {
    if (!$("#task").hidden) { task("#task", right); return; }
    if (!$("#choices").hidden) {
      $("#choices .choice" + (right ? "[data-answer='" + shown() + "']" : ":not([data-answer='" + shown() + "'])")).click();
      return;
    }
    if (right) {
      var want = setting(context);
      turn("#clock", "minute", function () { return shown() % 60 === want % 60; });
      turn("#clock", "hour", function () { return shown() === want; });
    }
    $("#check").click();
  }
  /** Steps: into the quiz, then `right` and `wrong` say how each question is answered (true or false), with Next after all but the last. */
  function quiz(answers, results) {
    return function (context) {
      var steps = REVIEWS.indexOf(context.package) < 0 ? ["#learnSkip"] : [];
      steps.push({ wait: "#prompt" });
      answers.forEach(function (right, i) {
        steps.push(function () { question(context, right); });
        if (results || i < answers.length - 1) steps.push("#next");
      });
      return steps.concat(results ? [{ wait: "#passText" }] : []);
    };
  }
  function ten(wrong) { var out = []; for (var i = 0; i < 10; i++) out.push(i >= wrong); return out; }
  function add(id, name, steps, packages) { EduGameScreens.add(id, { name: name, steps: steps, packages: packages }); }

  EduGameScreens.add("start", { name: "New player" });
  [2, 3, 4, 5].forEach(function (n) {
    EduGameScreens.add("page-" + n, { name: "Learn page " + n, packages: LESSONS, save: function (context) {
      var pages = {};
      pages[context.package] = n - 1;
      return { pages: pages };
    } });
  });
  function practice(right) { return function () { task("#practiceTask", right); }; }
  add("try-right", "Practice: right", [{ wait: "#practiceTask button" }, practice(true)], LESSONS);
  add("try-wrong", "Practice: not quite", [{ wait: "#practiceTask button" }, practice(false)], LESSONS);
  add("try-shown", "Practice: answer shown", [{ wait: "#practiceTask button" }, practice(false), "#practiceShow"], LESSONS);
  add("question", "Quiz question", quiz([]));
  add("right", "Right", quiz([true]));
  add("wrong", "Not quite", quiz([false]));
  add("set", "Set the clock", function (context) { return quiz([true])(context).concat(["#next"]); }, ROUNDS);
  add("set-wrong", "Set the clock: not quite", quiz([true, false]), ROUNDS);
  add("passed", "Passed", quiz(ten(0), true));
  add("not-passed", "Not passed yet", quiz(ten(4), true));
})();

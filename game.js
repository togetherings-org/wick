/* Wick Clocks: a level (players see "lesson"), its round of questions, and the results.

   Every lesson opens on its Learn pages (learn.js; what they say is in lessons.js, analog.js, and using-time.js). A
   level with `lesson` has a quiz of tasks (tasks.js), and a review opens on its quiz. The rest of this comment is about
   the levels whose quiz is a round of reading and setting the clock.

   Each level is a scoreboard of its own (its id is the board). A round is ten questions, taking
   turns to read the clock (choose the time it shows) and to set it (move the hands to a time).
   The kept result on each level is the best round: most right answers, then the fastest.
   Clock help (coloured hands, minute numbers, the part of the hour gone by, and a few words on
   wrong answers) is on until the learner knows the level, unless they choose otherwise in Options.
   Each level is a package of its own (edugame.json), which plays only its level: there's no page to start from. On the website
   the menu page (menu.html) lists the levels, and elsewhere (Kolibri) each is a resource of its own. */
(function () {
  "use strict";
  var T = window.WickTimes;
  var t = EduGame.t;
  var $ = function (id) { return document.getElementById(id); };

  var results = {};          // board -> kept result {right, time, plays}
  var current = null;        // the level being played
  var questions = [], index = 0, right = 0, answered = false, playing = false;
  var redoFeedback = null;   // makes the feedback again when the language changes
  var lastResult = null;
  // Each package is one level. Without a package (the game's folder, while working on it) it's the first level.
  var only = EduGame.config.package && EduGame.config.package.config && EduGame.config.package.config.level;
  var site = EduGame.site();
  /** The level after the current one, when there's a page for it (on the website). */
  function following() { return only && site && site.next ? { page: site.next } : null; }

  var L = window.WickLessons;
  var scene = WickScene.make({ sky: $("scene"), candle: $("candle") });

  /** Moves the keyboard, when the learner has just tapped or pressed a key: Kolibri's frame refuses it otherwise. */
  function focus(e) { if (!navigator.userActivation || navigator.userActivation.isActive) e.focus(); }

  /** Reads a new question out. Moving the keyboard to its words makes a screen reader read them, so the rest is only what those
      leave out: what it's about, and what its picture shows (never the answer). Kolibri's frame can refuse the move: then it's all of it. */
  function readOut(prompt, subject, box) {
    focus(prompt);
    var words = document.activeElement === prompt ? [] : [prompt.textContent];
    words.push(subject.hidden ? "" : subject.textContent);
    box.forEach(function (b) {
      [].forEach.call(b.querySelectorAll("svg[aria-label]"), function (e) { if (e.getClientRects().length) words.push(e.getAttribute("aria-label")); });
    });
    EduGame.prompt(prompt, { text: words.join(" ").trim() });
  }

  /** The rooster's face, and what's in its bubble: only how an answer went ("Right!" or "Not quite."). */
  function bird(mood, words) {
    if (EduGame.look) {
      EduGame.look.face($("mascot"), mood);
      EduGame.look.answer($("feedback"), words || "", mood);
    } else $("feedback").textContent = words || "";
    $("bubble").hidden = !words;
  }
  /** What stands beside the card, if anything: style.css makes room for it. */
  function shown(type) {
    if (document.body.getAttribute("data-shown") !== type) document.body.setAttribute("data-shown", type);
    scene.fit();
  }

  var task = WickTasks.make($("task"), { words: t, prompt: "prompt", help: function () { return helpOn(current.id); },
    stand: function (q) { return q.figure || q.kind === "set" || q.kind === "hands" ? $("stand") : null; },
    onanswer: function (ok, value) { question().chosen = value; answer(ok); } });
  var learning = false, pages = {};      // the Learn page the learner is on, and the page reached in each lesson
  var learn = WickLearn.make({
    words: t,
    help: function () { return EduGame.option("help") !== "off"; },
    bird: bird,
    focus: focus,
    readOut: readOut,
    stand: $("stand"),
    onshelf: function () { return current.unit === "reading"; },
    placed: function (type) { shown(current.unit === "reading" && type === "clock" ? "clock" : "none"); },
    onquiz: function (id) { startRound(id); },
    onpage: function (id, page) {
      if (pages[id] === page) return;
      pages[id] = page;
      EduGame.save({ pages: pages });
    }
  });

  var clock = WickClock.make($("clock"), { words: t, prompt: "prompt", onenter: function () { check(); } });

  // Clock help is about the clock with hands, so a package without one doesn't have the option.
  if (!only || handsOn(T.level(only))) EduGame.addOption({
    key: "help", label: "option.help", "default": "auto", keep: "learner",
    choices: [
      { value: "auto", label: "option.help_auto" },
      { value: "on", label: "option.help_on" },
      { value: "off", label: "option.help_off" }
    ]
  });

  function screen(name) {
    ["learn", "play", "done"].forEach(function (id) { $(id).hidden = id !== name; });
    playing = name === "play";
    learning = name === "learn";
    document.body.setAttribute("data-unit", current.unit);
    document.body.setAttribute("data-view", name);
    $("clockArea").hidden = !playing || !!current.lesson;
    if (!playing || !current.lesson) $("stand").textContent = "";
    $("progress").textContent = "";
    // Where Back goes: the website's own link to the lessons is in the header by itself, but leaving a quiz ends its round.
    // Elsewhere, a quiz goes back to the Learn pages.
    if (!playing || (!site && current.review)) EduGame.setBack(null);
    else EduGame.setBack({ label: only && site ? "back_to_levels" : "learn.again", run: function () {
      EduGame.abandon();
      if (only && site) EduGame.goTo(site.home); else startLevel(current.id);
    } });
    scene.unit(current.unit);
  }

  /** Whether a level has a clock with hands (and so clock help). */
  function handsOn(lv) { return !lv.lesson || !!lv.hands; }
  function known(id) { return !!(results[id] && results[id].right >= T.KNOWN); }
  function passed(id) { return !!(results[id] && results[id].right >= T.PASS); }

  function helpOn(id) {
    var choice = EduGame.option("help");
    if (choice === "on") return true;
    if (choice === "off" || T.level(id).review) return false;      // a review is without help, unless it's always on
    return !known(id);
  }

  function clockTime(seconds) {
    var s = Math.round(seconds || 0);
    return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
  }

  function phrase(time) { return T.phrase(time, t); }
  var snap = T.SNAP;          // the current level's step for the hands

  // ---- A round ------------------------------------------------------------------------------

  /** Opens a level: a lesson's Learn pages (where the learner was, or its first page), or a review's quiz. */
  function startLevel(id, again) {
    current = T.level(id);
    if (!L.lesson(id) || current.review) { startRound(id); return; }
    bird("waiting");
    screen("learn");
    // Only opening a lesson saves nothing: the page is saved once the learner moves to another
    pages[id] = again || passed(id) ? 0 : pages[id] || 0;
    learn.open(id, pages[id]);
    scene.learn();
  }

  function startRound(id) {
    current = T.level(id);
    snap = current.snap || T.SNAP;
    clock.snap(snap);
    clock.whole(true);
    EduGame.start({ board: id }).then(function () {
      questions = current.lesson ? L.quiz(id) : T.round(id);
      index = 0;
      right = 0;
      screen("play");
      ask();
    });
  }

  function question() { return questions[index]; }

  function showQuestion() {
    var q = question(), help = helpOn(current.id), lesson = !!current.lesson;
    $("task").hidden = !lesson;
    $("subject").hidden = !lesson || !q.subject;
    $("progress").textContent = t("progress", { n: index + 1, total: T.QUESTIONS, right: right });
    $("kind").textContent = t(current.name);
    if (lesson) { showTask(q); return; }
    $("prompt").textContent = q.kind === "read" ? t("read.prompt") : t("set.prompt", { time: phrase(q.time) });
    $("legend").hidden = !help;
    clock.help(help);
    var box = $("choices");
    box.hidden = q.kind !== "read";
    box.textContent = "";
    if (q.kind === "read") {
      // Each answer is a time, with its digits.
      q.choices.forEach(function (value, k) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "choice";
        b.setAttribute("data-number", String(k + 1));
        b.setAttribute("data-answer", String(value));
        b.setAttribute("data-time", String(value));
        var words = document.createElement("span");
        words.className = "words";
        words.textContent = phrase(value);
        b.appendChild(words);
        var digits = document.createElement("span");
        digits.className = "digits";
        digits.textContent = T.digital(value, t);
        b.appendChild(digits);
        if (answered) {
          b.disabled = true;
          if (value === q.answer) b.className += " right";
          else if (value === q.chosen) b.className += " wrong";
        } else {
          b.addEventListener("click", function () { choose(k); });
        }
        box.appendChild(b);
      });
    }
    $("setting").hidden = q.kind !== "set" || answered;
    clock.redraw();
    shown("clock");
  }

  /** A quiz question: a task from lessons.js. */
  function showTask(q) {
    $("legend").hidden = true;
    $("prompt").textContent = L.text(q.prompt, t);
    $("subject").textContent = L.text(q.subject, t);
    $("subject").className = "subject" + (q.big ? " big" : "");
    $("choices").hidden = $("setting").hidden = true;
    task.show(q);
    shown(q.kind === "set" ? "set" : q.kind === "hands" ? "clock" : q.figure ? q.figure.type : "none");
    // For tests, and play steps: what the right answer is
    $("task").setAttribute("data-kind", q.kind);
    $("task").setAttribute("data-answer", [].concat(q.answer).join(","));
  }

  function ask() {
    var q = question();
    answered = false;
    redoFeedback = null;
    bird("waiting");
    $("explain").textContent = "";
    $("next").hidden = true;
    if (current.lesson) {
      showQuestion();
      scene.question(index, T.QUESTIONS);
      readOut($("prompt"), $("subject"), [$("stand"), $("task")]);
      return;
    }
    clock.ghost(null);
    clock.set(q.kind === "read" ? q.show : q.from);
    clock.interactive(q.kind === "set");
    showQuestion();
    scene.question(index, T.QUESTIONS);
    readOut($("prompt"), $("subject"), [$("clock")]);
  }

  function choose(k) {
    var q = question();
    if (answered || q.kind !== "read" || q.choices[k] === undefined) return;   // 12 o'clock is time 0
    q.chosen = q.choices[k];
    answer(q.chosen === q.answer);
  }

  function check() {
    var q = question();
    if (!playing || answered || q.kind !== "set") return;
    q.chosen = clock.get();
    answer(q.chosen === q.time);
  }

  function answer(ok) {
    var q = question();
    answered = true;
    if (ok) right += 1;
    EduGame.move("answer", { kind: q.kind, time: q.time, chosen: q.chosen, right: ok });
    if (q.kind === "set") {
      clock.interactive(false);
      if (!ok) clock.ghost(q.time);
    }
    redoFeedback = current.lesson ? function () { taskFeedback(q, ok); } : function () {
      bird(ok ? "right" : "wrong", t(ok ? "right" : "quiz.wrong"));
      $("explain").textContent = ok ? "" : t(q.kind === "read" ? "wrong.read" : "wrong.set", { time: phrase(q.time) })
        + (helpOn(current.id) ? " " + T.explain(q, t) : "");
    };
    redoFeedback();
    showQuestion();
    $("next").textContent = t(index === questions.length - 1 ? "see_results" : "next");
    $("next").hidden = false;
    focus($("next"));
    EduGame.say(t(ok ? "right" : "quiz.wrong") + " " + $("explain").textContent);
  }

  function taskFeedback(q, ok) {
    bird(ok ? "right" : "wrong", t(ok ? "right" : "quiz.wrong"));
    var answer = q.kind === "set" ? t("quiz.answer", { answer: L.text({ time: q.answer, as: q.as }, t) })
      : q.kind !== "hands" ? "" : q.second ? t("wrong.set_second", { seconds: t("seconds", { n: q.answer }) }) : t("wrong.set", { time: phrase(q.answer) });
    $("explain").textContent = ok ? "" : [answer, L.text(q.explain, t)].join(" ").trim();
  }

  function next() {
    if (!answered) return;
    index += 1;
    if (index < questions.length) ask();
    else finishRound();
  }

  function finishRound() {
    var id = current.id, ok = right >= T.PASS, hadOne = !!results[id];
    EduGame.finish({ right: right }, { passed: ok }).then(function (r) {
      if (r && r.kept) results[id] = r.kept;
      if (ok && only) EduGame.complete();   // a level's package is done once passed (the website's menu ticks it)
      lastResult = { right: right, seconds: r ? r.seconds : 0, passed: ok, newBest: hadOne && !!(r && r.newBest), missed: missed() };
      screen("done");
      showDone();
      scene.results();
      focus($((ok && following()) ? "nextLevel" : "again"));
      EduGame.say([$("passText"), $("result"), $("passHint"), $("lookAgain")].map(function (e) { return e.hidden ? "" : e.textContent; }).join(" "));
    });
  }

  /** The lessons a review's wrong answers came from, in order. */
  function missed() {
    if (!current.review) return [];
    return T.LEVELS.filter(function (lv) {
      return questions.some(function (q) { return q.topic === lv.id && !L.right(q, q.chosen); });
    });
  }

  function showDone() {
    if (!lastResult) return;
    var look = lastResult.passed ? [] : lastResult.missed;
    $("lookAgain").hidden = !look.length;
    $("lookAgain").textContent = look.length ? L.text({ w: "quiz.look_again",
      v: { lessons: look.map(function (lv) { return t(lv.name); }).join("; ") } }, t) : "";
    $("relearn").hidden = !L.lesson(current.id) || !!current.review;
    $("result").textContent = t("result", { right: lastResult.right, total: T.QUESTIONS, time: clockTime(lastResult.seconds) });
    var won = lastResult.passed, close = lastResult.right >= T.PASS - 2;
    $("doneLesson").textContent = t(current.name);
    $("passText").textContent = t(won ? current.review ? "passed_review" : "passed" : close ? "nearly" : "keep_going");
    $("passHint").hidden = won;
    $("passHint").textContent = won ? "" : t(current.review ? "not_passed_review" : "not_passed", { pass: T.PASS });
    $("helpNote").hidden = !won || current.review || !handsOn(current) || EduGame.option("help") !== "auto" || !known(current.id);
    $("seal").hidden = !won || !EduGame.look;
    if (!$("seal").hidden) $("seal").src = EduGame.look.badge(true).src;
    bird(won ? "won" : "lost");
    shown("none");
    $("newBest").hidden = !lastResult.newBest || !lastResult.passed;
    $("nextLevel").hidden = !(won && following());
    $("again").className = $("nextLevel").hidden ? "main" : "second";
  }

  // ---- Buttons and keys ---------------------------------------------------------------------

  $("check").addEventListener("click", check);
  $("next").addEventListener("click", next);
  $("relearn").addEventListener("click", function () { startLevel(current.id, true); });
  $("again").addEventListener("click", function () { startRound(current.id); });
  $("nextLevel").addEventListener("click", function () { EduGame.goTo(following().page); });

  function digit(e) {
    var m = /(\d)$/.exec(e.code || "") || /^(\d)$/.exec(e.key || "");
    return m ? Number(m[1]) : 0;
  }

  EduGame.addKeys({
    id: "learn", title: "keys.learn", hint: "keys.hint_read",
    when: function () { return !movingHands() && (learning || (playing && !!current.lesson)); },
    keys: [
      { keys: ["1", "2", "3", "4"], label: "keys.k_choose", does: "keys.t_choose",
        when: function () { return learning ? learn.choosing() : !answered && question().kind === "choose"; },
        run: function (e) { (learning ? learn : task).pick(digit(e) - 1); } },
      { keys: ["Enter"], label: "keys.k_next", does: "keys.t_press", hint: false },
      { help: true }
    ]
  });
  // A task that moves a clock's hands, in a Learn page or a quiz
  function movingHands() { return learning ? learn.moving() : playing && !!current.lesson && !answered && question().kind === "hands"; }
  function takeHand(which) { return function () { (learning ? learn : task).focusHand(which); }; }
  EduGame.addKeys({
    id: "hands", title: "keys.set", hint: "keys.hint_set", when: movingHands,
    keys: [
      { keys: ["h"], label: "keys.k_hour", does: "keys.t_hour", run: takeHand("hour") },
      { keys: ["m"], label: "keys.k_minute", does: "keys.t_minute", run: takeHand("minute") },
      { keys: ["s"], label: "keys.k_second", does: "keys.t_second", hint: false, run: takeHand("second") },
      { keys: ["ArrowLeft", "ArrowRight"], label: "keys.k_arrows", does: "keys.t_arrows", hint: false },
      { keys: ["PageUp", "PageDown"], label: "keys.k_page", does: "keys.t_page", hint: false },
      { keys: ["Enter"], label: "keys.k_check", does: "keys.t_check", hint: false },
      { help: true }
    ]
  });
  EduGame.addKeys({
    id: "read", title: "keys.read", hint: "keys.hint_read",
    when: function () { return playing && question().kind === "read"; },
    keys: [
      { keys: ["1", "2", "3", "4"], label: "keys.k_choose", does: "keys.t_choose",
        when: function () { return !answered; }, run: function (e) { choose(digit(e) - 1); } },
      { keys: ["Enter"], label: "keys.k_next", does: "keys.t_next", when: function () { return answered; } },
      { help: true }
    ]
  });
  EduGame.addKeys({
    id: "set", title: "keys.set", hint: "keys.hint_set",
    when: function () { return playing && question().kind === "set"; },
    keys: [
      { keys: ["h"], label: "keys.k_hour", does: "keys.t_hour", when: function () { return !answered; },
        run: function () { clock.focusHand("hour"); } },
      { keys: ["m"], label: "keys.k_minute", does: "keys.t_minute", when: function () { return !answered; },
        run: function () { clock.focusHand("minute"); } },
      { keys: ["ArrowLeft", "ArrowRight"], label: "keys.k_arrows", does: "keys.t_arrows", hint: false,
        when: function () { return !answered; } },
      { keys: ["PageUp", "PageDown"], label: "keys.k_page", does: "keys.t_page", hint: false,
        when: function () { return !answered && snap < 5; } },
      { keys: ["Enter"], label: "keys.k_check", does: "keys.t_check", hint: false },
      { help: true }
    ]
  });

  // ---- Start, and changes from Options --------------------------------------------------------

  EduGame.ready().then(function (info) {
    results = info.results || {};
    // A copy: the helper's own save must change only when the game saves
    if (info.save && info.save.pages) pages = JSON.parse(JSON.stringify(info.save.pages));
    startLevel(only || T.LEVELS[0].id);
    // For tests, and play steps: the best result that was kept
    document.body.setAttribute("data-best", results[current.id] ? results[current.id].right : "");
  });

  // The clock fits the window's height, and still grows with the Text size option, so its numbers do too
  function scale() { document.body.style.setProperty("--scale", parseFloat(getComputedStyle(document.documentElement).fontSize) / 16); }
  document.addEventListener("edugame:textsizechange", scale);
  scale();

  function redraw() {
    if (!current) return;
    if (playing) {
      showQuestion();
      if (redoFeedback) redoFeedback();
    } else if (learning) {
      learn.redraw();
    } else {
      showDone();
    }
  }
  EduGame.on("languagechange", redraw);
  EduGame.on("optionchange", function (e) {
    if (e.key !== "help" || !current) return;
    if (playing) { showQuestion(); if (answered && redoFeedback) redoFeedback(); }
    else if (learning) learn.redraw();
    else showDone();
  });
})();

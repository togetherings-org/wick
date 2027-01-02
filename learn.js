/* A lesson's Learn pages: short words, something to look at or move, and a few tasks to try, not scored. Then the quiz,
   which game.js runs. Any page can be left without doing its tasks, and the quiz can be started from any page.

   var learn = WickLearn.make({words: EduGame.t, onquiz: fn(id), onpage: fn(id, page), bird: fn(mood, words), stand: element,
     onshelf: fn(), placed: fn(), focus: fn(element), readOut: fn(prompt, subject, [elements with its pictures])});
   bird: the rooster's face, and its bubble. stand: where a clock goes when onshelf() says so (the second unit): the page's
   own clock or, on a page without one, the clock to set. placed: called when that may have changed.
   focus: moves the keyboard to an element, when that's allowed.
   learn.open("measuring-time", 0);   // shows a page in the #learn section */
(function () {
  "use strict";
  var L = window.WickLessons;
  var $ = function (id) { return document.getElementById(id); };

  function make(opts) {
    var tr = opts.words, lesson = null, page = 0, index = 0, current = null, seen = {}, feedback = null, finished = false;
    var figure = null;                         // this page's figure, kept while the page is open
    var tasks = WickTasks.make($("practiceTask"), { words: tr, prompt: "practicePrompt", onanswer: answered, help: opts.help,
      stand: function (task) { return opts.onshelf() && !figure && (task.kind === "hands" || (task.figure && task.figure.type === "clock")) ? opts.stand : null; } });

    function here() { return lesson.pages[page]; }

    // ---- The page -----------------------------------------------------------------------------

    function open(id, at) {
      lesson = L.lesson(id);
      seen = {};
      go(Math.min(Math.max(at || 0, 0), lesson.pages.length - 1));
    }

    function go(to) {
      page = to;
      index = 0;
      finished = false;
      figure = here().figure ? JSON.parse(JSON.stringify(here().figure)) : null;
      next();
      draw();
      opts.onpage(lesson.id, page);
      window.scrollTo(0, 0);
      opts.focus($("learnTitle"));
    }

    function draw() {
      if (!lesson) return;
      var last = page === lesson.pages.length - 1, text = $("learnText");
      $("learnLesson").textContent = tr(window.WickTimes.level(lesson.id).name);
      var dots = $("dots");
      dots.textContent = "";
      lesson.pages.forEach(function (p, i) { dots.appendChild(document.createElement("i")).className = i === page ? "here" : ""; });
      $("learnPage").textContent = tr("learn.page", { n: page + 1, total: lesson.pages.length });
      $("learnTitle").textContent = tr("learn." + here().id + ".title");
      text.textContent = "";
      tr("learn." + here().id + ".text").split("\n").forEach(function (line) {
        var p = document.createElement("p");
        p.textContent = line;
        text.appendChild(p);
      });
      opts.stand.textContent = "";
      WickFigures.draw($("learnFigure"), figure, tr, opts.onshelf() && figure && figure.type === "clock" ? opts.stand : null);
      $("learnFigure").hidden = !figure;
      $("learnBack").hidden = page === 0;
      $("learnNext").textContent = tr(last ? "learn.to_quiz" : "learn.next");
      $("learnSkip").hidden = last;
      drawTask();
    }

    // ---- Its practice ---------------------------------------------------------------------------

    /** The next task: the page's own, then (when the learner asks for more) any of its kinds that has an answer. */
    function next() {
      var kinds = here().practice, kind = kinds[index];
      if (kind === undefined) {
        kinds = kinds.filter(function (k) { return k !== "feel"; });
        kind = kinds[Math.floor(Math.random() * kinds.length)];
      }
      current = L.make(kind, null, seen);
      feedback = null;
      finished = false;
    }

    function drawTask() {
      var total = here().practice.length, done = !!(current.state && current.state.done);
      $("practice").hidden = false;
      $("practiceCount").textContent = index < total ? tr("practice.count", { n: index + 1, total: total }) : "";
      $("practicePrompt").textContent = L.text(current.prompt, tr);
      $("practiceSubject").textContent = L.text(current.subject, tr);
      $("practiceSubject").hidden = !current.subject;
      $("practiceSubject").className = "subject" + (current.big ? " big" : "");
      tasks.show(current, { retry: true });
      // For tests, and play steps: what the right answer is
      $("practiceTask").setAttribute("data-kind", current.kind);
      $("practiceTask").setAttribute("data-answer", [].concat(current.answer).join(","));
      // The bubble has only "Right!" and "Not quite.": everything else is on the page
      var good = feedback && feedback.ok, felt = current.kind === "feel";
      if (!feedback || feedback.shown || felt) opts.bird("waiting"); else opts.bird(good ? "right" : "wrong", tr(good ? "right" : "quiz.wrong"));
      $("practiceExplain").textContent = !feedback ? "" : felt ? tasks.feelWords(current.state.took)
        : !good && !feedback.shown ? tr("practice.try_again")
        : (feedback.shown ? tr("practice.shown") + " " : "") + (current.explain ? L.text(current.explain, tr) : "");
      $("practiceShow").hidden = done || current.kind === "feel" || !feedback;
      finished = done && index >= total - 1;
      $("practiceNext").hidden = !done;
      $("practiceNext").textContent = tr(finished ? "practice.more" : "practice.another");
      $("practiceDone").textContent = finished ? tr("practice.done") : "";
      opts.placed(figure ? figure.type : opts.stand.firstChild ? "clock" : "none");
    }

    function spoken() {
      EduGame.say([feedback && !feedback.shown && current.kind !== "feel" ? tr(feedback.ok ? "right" : "quiz.wrong") : "", $("practiceExplain").textContent, $("practiceDone").textContent].join(" "));
    }

    function answered(ok) {
      // Not an EduGame.move(): Edugame Hub takes moves only in a round, and practice isn't one
      feedback = { ok: ok };
      drawTask();
      if (ok) opts.focus($("practiceNext"));
      spoken();
    }

    $("practiceShow").addEventListener("click", function () {
      feedback = { shown: true };
      tasks.reveal();
      drawTask();
      opts.focus($("practiceNext"));
      spoken();
    });
    $("practiceNext").addEventListener("click", function () {
      index += 1;
      next();
      drawTask();
      opts.readOut($("practicePrompt"), $("practiceSubject"), figure ? [$("practiceTask")] : [opts.stand, $("practiceTask")]);
    });
    $("learnBack").addEventListener("click", function () { go(page - 1); });
    $("learnNext").addEventListener("click", function () {
      if (page < lesson.pages.length - 1) go(page + 1);
      else opts.onquiz(lesson.id);
    });
    $("learnSkip").addEventListener("click", function () { opts.onquiz(lesson.id); });

    return { open: open, redraw: draw, pick: function (i) { tasks.pick(i); }, focusHand: function (which) { tasks.focusHand(which); },
      moving: function () { return !!current && current.kind === "hands" && !(current.state && current.state.done); },
      choosing: function () { return !!current && current.kind === "choose" && !(current.state && current.state.done); } };
  }

  window.WickLearn = { make: make };
})();

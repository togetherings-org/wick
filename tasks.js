/* Shows one task from lessons.js, in a Learn page's practice or in a quiz: choose an answer, put things in order, set a
   digital clock, or feel how long some seconds are.

   var task = WickTasks.make(element, {words: EduGame.t, onanswer: function (right) {}, help: function () {}});
   prompt: the id of the element with the question's words. help says whether clocks with hands have clock help. stand: a function that gives the element for what a task is about (its
   drawing, or the clock to set), when that isn't in the task's box, or null.
   task.show(aTask, {retry: true});   // retry: a wrong answer can be tried again (practice); without it, one try (a quiz)
   task.reveal();                     // show the right answer
   task.pick(0);                      // choose the first answer, for the number keys
   What the learner has done is kept on the task itself (task.state), so show() can draw it again in another language. */
(function () {
  "use strict";
  var L = window.WickLessons;

  function make(box, opts) {
    var tr = opts.words, task = null, retry = false, stand = null;      // stand: that element, for this task

    function el(tag, cls, parent, words) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (words !== undefined) e.textContent = words;
      if (parent) parent.appendChild(e);
      return e;
    }
    function button(cls, parent, words, run) {
      var b = el("button", cls, parent, words);
      b.type = "button";
      b.addEventListener("click", run);
      return b;
    }
    function say(x) { return L.text(x, tr); }

    function answered(value) {
      var ok = L.right(task, value);
      task.state.last = value;
      if (ok || !retry) task.state.done = true;
      opts.onanswer(ok, value);
    }

    // ---- Choose ---------------------------------------------------------------------------------

    function choices() {
      var s = task.state, row = el("div", "choices task-choices", box);
      row.className += (task.choices.length === 3 ? " three" : task.choices.length === 4 ? " four" : "") + (task.choices.some(function (c) { return say(c.text).length > 22; }) ? " long" : "");
      task.choices.forEach(function (c, i) {
        var b = button("choice", row, "", function () { pick(i); });
        el("span", "words", b, say(c.text));
        if (c.note) el("span", "digits", b, say(c.note));         // a time's digits, under its words
        b.setAttribute("data-number", String(i + 1));
        b.setAttribute("data-value", c.value);
        if (s.tried.indexOf(c.value) >= 0) { b.className += " wrong"; b.disabled = true; }
        if (s.done) {
          b.disabled = true;
          if (c.value === task.answer) b.className += " right";
        }
      });
    }
    function pick(i) {
      var c = task && task.kind === "choose" && !task.state.done && task.choices[i];
      if (!c || task.state.tried.indexOf(c.value) >= 0) return;
      if (c.value !== task.answer) task.state.tried.push(c.value);
      answered(c.value);
    }

    // ---- Put in order -----------------------------------------------------------------------------

    function order(focus) {
      var s = task.state, picked = s.done ? task.answer : s.picked;
      el("p", "hint", box, tr("order.hint"));
      var row = el("div", "choices task-choices long task-order", box);
      task.choices.forEach(function (c) {
        var place = picked.indexOf(c.value);
        var b = button("choice" + (s.done ? " right" : place >= 0 ? " placed" : ""), row, "", function () {
          var at = s.picked.indexOf(c.value);
          if (at >= 0) s.picked.splice(at, 1); else s.picked.push(c.value);
          draw(c.value);
        });
        b.setAttribute("data-value", c.value);
        b.setAttribute("aria-pressed", place >= 0 ? "true" : "false");
        el("span", "place", b, place >= 0 ? String(place + 1) : "");
        el("span", "words", b, say(c.text));
        b.disabled = !!s.done;
        if (focus === c.value) b.focus();
      });
      if (!s.done) {
        var check = button("task-check main", box, tr("check"), function () { answered(s.picked.slice()); });
        check.disabled = s.picked.length < task.choices.length;
      }
    }

    // ---- Set a digital clock ------------------------------------------------------------------------

    function setting(focus) {
      var s = task.state, wrap = el("div", "task-set", stand || box);
      wrap.setAttribute("data-time", String(s.time));      // for tests, and play steps
      var parts = [["hour", "turn.hour"], ["tens", "turn.tens"], ["ones", "turn.ones"]];
      function row(by, sign, key) {
        var r = el("div", "task-turns", wrap);
        parts.forEach(function (p) {
          var b = button("turn turn-" + p[0], r, sign, function () {
            s.time = L.turn(s.time, p[0], by, task.as);
            draw(p[0] + by);
            EduGame.say(L.sayTime(s.time, task.as, tr));
          });
          b.setAttribute("aria-label", tr(key, { part: tr(p[1]) }));
          b.setAttribute("data-turn", p[0] + (by > 0 ? "+" : "-"));
          b.disabled = !!s.done;
          if (focus === p[0] + by) b.focus();
        });
      }
      row(1, "+", "turn.up");
      WickFigures.draw(el("div", null, wrap), { type: "digital", time: s.time, as: task.as }, tr);
      row(-1, "−", "turn.down");
      if (!s.done) button("task-check main", box, tr("check"), function () { answered(s.time); });
    }

    // ---- Move a clock's hands ---------------------------------------------------------------------------

    var clock = null;
    function hands(focus) {
      var s = task.state, holder = el("div", "task-hands", stand || box), check;
      function note() { holder.setAttribute("data-time", String(s.time)); }     // for tests, and play steps
      function done() { answered(s.time); }
      clock = WickClock.make(holder, { words: tr, prompt: opts.prompt, numerals: task.numerals, ring: task.ring, onenter: done,
        onchange: function (t, sec) { s.time = task.second ? sec : t; note(); } });
      note();
      clock.snap(task.snap);
      clock.whole(true);
      clock.help(helping());
      if (task.since) clock.since(task.from);                // clock help shades how far the time has moved on
      if (task.second) { clock.seconds(s.time); clock.set(task.time); } else clock.set(s.time);
      if (s.done) {
        if (s.time !== task.answer) { if (task.second) clock.ghost(null, task.answer); else clock.ghost(task.answer); }
        return;
      }
      clock.interactive(task.second ? "second" : true);
      el("p", "hint", box, tr(task.second ? "hint.second" : "set_hint"));
      check = button("task-check main", box, tr("check"), done);
      if (focus === "check") check.focus();
      else if (focus) clock.focusHand(focus);
    }
    function helping() { return !opts.help || opts.help(); }

    // ---- Feel some seconds ------------------------------------------------------------------------------

    function feel() {
      var s = task.state, now = function () { return window.performance ? performance.now() : Date.now(); };
      var b = button("task-feel", box, tr(s.from === undefined ? "feel.start" : "feel.stop"), function () {
        if (s.from === undefined) {
          s.from = now();
          s.took = undefined;
        } else {
          s.took = Math.round((now() - s.from) / 100) / 10;
          s.from = undefined;
          s.done = true;
          opts.onanswer(true, s.took);
        }
        draw("feel");
      });
      var line = el("p", "task-took", box, s.from !== undefined ? tr("feel.counting") : s.took === undefined ? "" : feelWords(s.took));
      line.setAttribute("aria-hidden", "true");
      return b;
    }
    function feelWords(took) {
      return tr("feel.took", { n: took, time: EduGame.number(took, 1) }) + " " + tr("feel." + L.feel(took, task.seconds));
    }

    // ---- Any task -----------------------------------------------------------------------------------------

    function draw(focus) {
      // Trying again keeps the keyboard where it was
      var on = document.activeElement, hand = on && (box.contains(on) || (stand && stand.contains(on))) && task && task.kind === "hands"
        ? on.getAttribute("data-hand") || "check" : null;
      box.textContent = "";
      if (stand) stand.textContent = "";
      clock = null;
      if (!task) return;
      box.classList.toggle("with-figure", !!task.figure && !stand && task.kind === "choose");
      if (task.figure) {
        if (task.figure.type === "clock") task.figure.off = !helping();
        if (stand && task.figure.type !== "clock") WickFigures.draw(stand, task.figure, tr);
        else WickFigures.draw(el("div", null, box), task.figure, tr, stand);
      }
      if (task.kind === "choose") choices();
      else if (task.kind === "order") order(focus);
      else if (task.kind === "set") setting(focus);
      else if (task.kind === "hands") hands(hand);
      else { var b = feel(); if (focus === "feel") b.focus(); }
    }

    return {
      show: function (t, o) {
        task = t;
        stand = opts.stand ? opts.stand(t) : null;
        retry = !!(o && o.retry);
        if (task && !task.state) task.state = { tried: [], picked: [], time: task.from, done: false };
        draw();
      },
      pick: pick,
      reveal: function () {
        task.state.done = true;
        if (task.kind === "set" || task.kind === "hands") task.state.time = task.answer;
        draw();
      },
      focusHand: function (which) { if (clock) clock.focusHand(which); },
      feelWords: feelWords,
      redraw: draw
    };
  }

  window.WickTasks = { make: make };
})();

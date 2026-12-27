"""
Play steps for `edugame kolibri-test`: how a learner plays Wick Clocks, so the test can check that Kolibri keeps
their result on each level. (This file is never put in the game's zip.)

`game` can: click(selector), fill(selector, text), text(selector), press(*keys),
hold(key, ms), js(expression), wait_for(expression), check(condition, what), shot(name).
game.data is kept from the first visit to the second. Set game.expect_complete = True when
the first visit should finish the game, to check Kolibri counts it as done.
"""

# The time on the clock, read from where the hour hand points (as a learner reads the hands).
SHOWN = ("Math.round(parseFloat(document.querySelector('#clock .hand.hour')"
         ".getAttribute('transform').split('(')[1]) * 2) % 720")
# The right answer to the question on screen, found as a learner would: from the hands and the prompt's words. A
# "read" question's answer is the time on the clock (or, on the elapsed level, how long from it to the time in the
# prompt); a "set" question's is the time the prompt names (or the time the prompt's length of time after the clock's
# time). Call it before moving any hand. The browser test uses it too.
SOLVE = """(function (id) {
  var T = WickTimes, t = EduGame.t, lv = T.level(id);
  var prompt = document.getElementById('prompt').textContent;
  var shown = %s;
  var reading = !document.getElementById('choices').hidden;
  function named(key, word) {
    return T.timesOf(lv).filter(function (x) { var v = {}; v[word] = T.phrase(x, t); return t(key, v) === prompt; })[0];
  }
  if (!lv.elapsed) return reading ? shown : named('set.prompt', 'time');
  if (reading) return T.wrap(named('howlong.prompt', 'time') - shown);
  return T.wrap(shown + T.DURATIONS.filter(function (d) { return t('later.prompt', {duration: T.duration(d, t)}) === prompt; })[0]);
})('%%s')""" % SHOWN.replace("%", "%%")


def level(game):
    """The level this zip plays: each level is a package of its own (game.package), so each zip has one."""
    return getattr(game, "package", None) or "hours"


# The lessons with a quiz of tasks (lessons.js, analog.js), and every practice task: the right answer is on the task's element, as data-answer.
# Which of a digital clock's buttons to press next, or null when it shows the answer.
TURN = """(function (box) {
  var now = +box.querySelector('.task-set').getAttribute('data-time'), want = +box.getAttribute('data-answer');
  var h = Math.floor(now / 60), H = Math.floor(want / 60), m = now % 60, M = want % 60;
  if (h !== H) return 'hour' + (h < H ? '+' : '-');
  if (Math.floor(m / 10) !== Math.floor(M / 10)) return 'tens' + (m < M ? '+' : '-');
  return m === M ? null : 'ones' + (m < M ? '+' : '-');
})(document.querySelector('BOX'))"""


def do_task(game, box="#task"):
    """Does the task in `box` right: chooses, puts in order, or sets the digital clock."""
    kind = game.js("document.querySelector('%s').getAttribute('data-kind')" % box)
    answer = game.js("document.querySelector('%s').getAttribute('data-answer')" % box)
    if kind == "choose":
        game.click("%s button[data-value='%s']" % (box, answer))
    elif kind == "order":
        for value in answer.split(","):
            game.click("%s button[data-value='%s']" % (box, value))
        game.click(box + " .task-check")
    elif kind == "set":
        for _ in range(40):
            turn = game.js(TURN.replace("BOX", box))
            if turn is None:
                break
            game.click("%s button[data-turn='%s']" % (box, turn))
        game.click(box + " .task-check")
    elif kind == "hands":                             # take each hand with its key, and turn it with the arrows
        time = "+document.querySelector('%s .task-hands').getAttribute('data-time')" % box
        want = int(answer)
        if game.js("document.querySelector('%s .clock').classList.contains('only-second')" % box):
            turns = [("s", 60, lambda t: t == want)]
        else:
            turns = [("m", 60, lambda t: t % 60 == want % 60), ("h", 12, lambda t: t == want)]
        for key, most, there in turns:
            game.press(key)
            for _ in range(most):
                if there(game.js(time)):
                    break
                game.press("ArrowRight")
        game.click(box + " .task-check")
    else:                                             # feel some seconds: start, then stop
        game.click(box + " .task-feel")
        game.click(box + " .task-feel")


def play_pages(game, id):
    """A lesson's Learn pages, with the first page's tasks tried, on to its quiz."""
    game.check(game.wait_for("!document.getElementById('learn').hidden"), "the Learn pages opened")
    for _ in range(2):
        do_task(game, "#practiceTask")
        game.check(game.wait_for("!document.getElementById('practiceNext').hidden"), "the practice task was right")
        if game.js("document.getElementById('practiceDone').textContent") == "":
            game.click("#practiceNext")
    for _ in range(game.js("WickLessons.lesson('%s').pages.length" % id)):      # the last page's button starts the quiz
        game.click("#learnNext")


def play_lesson(game, id):
    """A lesson's Learn pages, then its quiz of tasks, every answer right."""
    game.click("button.level[data-level='%s']" % id)
    if not id.startswith("review"):
        play_pages(game, id)
    game.check(game.wait_for("!document.getElementById('play').hidden"), "the quiz started")
    for _ in range(10):
        do_task(game)
        game.wait_for("!document.getElementById('next').hidden")
        game.click("#next")


def is_lesson(id):
    return id in ("measuring-time", "digital-clocks", "24-hour-clock", "am-and-pm", "seconds", "roman-numerals") or id.startswith("review")


def first_visit(game):
    if is_lesson(level(game)):
        play_lesson(game, level(game))
        finished(game)
        return
    # The zip's level, every answer right: read the clock by choosing, set it with the keys.
    game.click("button.level[data-level='%s']" % level(game))
    if level(game) != "elapsed-time":
        play_pages(game, level(game))
    game.check(game.wait_for("!document.getElementById('play').hidden"), "the round started")
    for n in range(10):
        answer = game.js(SOLVE % level(game))
        game.check(answer is not None, "found the answer to: %s" % game.text("#prompt"))
        if n % 2 == 0:
            game.click("#choices button.choice[data-answer='%d']" % answer)
        else:
            target = answer
            game.press("m")
            for _ in range(60):                       # one minute at a time on the any-minute level
                if game.js(SHOWN) % 60 == target % 60:
                    break
                game.press("ArrowRight")
            game.press("h")
            for _ in range(12):
                if game.js(SHOWN) == target:
                    break
                game.press("ArrowRight")
            game.press("Enter")
        game.wait_for("!document.getElementById('next').hidden")
        game.click("#next")
    finished(game)


def finished(game):
    game.check(game.wait_for("!document.getElementById('done').hidden"), "the round finished")
    game.data["result"] = game.text("#result")
    game.check(game.data["result"].startswith("You got 10 of 10"), "all right: %s" % game.data["result"])
    game.expect_complete = True       # a passed round sets the status "passed" (Kolibri then shows its own
                                      # "Resource completed" window over the game, so nothing more is clicked)


def came_back(game):
    # The learner's result on the zip's level was kept: the level shows it, passed.
    lv = level(game)
    game.wait_for("document.querySelector('button.level .status') !== null")
    status = game.text("button.level[data-level='%s'] .status" % lv)
    game.check(status.startswith("Best: 10 of 10"), "came back with: %s" % status)
    game.check(game.js("document.querySelector('button.level').classList.contains('passed')"),
               "the level shows as passed")

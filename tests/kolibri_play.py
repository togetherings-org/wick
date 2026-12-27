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
# "read" question's answer is the time on the clock; a "set" question's is the time the prompt names. Call it before
# moving any hand. The browser test uses it too.
SOLVE = """(function (id) {
  var T = WickTimes, t = EduGame.t, lv = T.level(id);
  var prompt = document.getElementById('prompt').textContent;
  var shown = %s;
  var reading = !document.getElementById('choices').hidden;
  function named(key, word) {
    return T.timesOf(lv).filter(function (x) { var v = {}; v[word] = T.phrase(x, t); return t(key, v) === prompt; })[0];
  }
  return reading ? shown : named('set.prompt', 'time');
})('%%s')""" % SHOWN.replace("%", "%%")


def level(game):
    """The level this zip plays: each level is a package of its own (game.package), so each zip has one."""
    return getattr(game, "package", None) or "hours"


# The lessons with a quiz of tasks (lessons.js, analog.js, using-time.js), and every practice task: the right answer is on the task's element, as data-answer.
# Which of a digital clock's buttons to press next, or null when it shows the answer.
TURN = """(function (box) {
  var now = +document.querySelector('CLOCK .task-set').getAttribute('data-time'), want = +box.getAttribute('data-answer');
  var h = Math.floor(now / 60), H = Math.floor(want / 60), m = now % 60, M = want % 60;
  if (h !== H) return 'hour' + (h < H ? '+' : '-');
  if (Math.floor(m / 10) !== Math.floor(M / 10)) return 'tens' + (m < M ? '+' : '-');
  return m === M ? null : 'ones' + (m < M ? '+' : '-');
})(document.querySelector('BOX'))"""


def turn_hand(game, time, there, most):
    """Presses the right arrow until the hand is there, waiting for each press to show: on a slow computer the next press
    could otherwise come before the last one was seen, and go too far."""
    for _ in range(most):
        now = game.js(time)
        if there(now):
            return
        game.press("ArrowRight")
        for _ in range(200):
            if game.js(time) != now:
                break


def do_task(game, box="#task"):
    """Does the task in `box` right: chooses, puts in order, or sets the digital clock. A clock to set is often beside
    the card (#stand), not in the task's box."""
    kind = game.js("document.querySelector('%s').getAttribute('data-kind')" % box)
    clock = "#stand" if game.js("!!document.querySelector('#stand .task-set, #stand .task-hands')") else box
    answer = game.js("document.querySelector('%s').getAttribute('data-answer')" % box)
    if kind == "choose":
        game.click("%s button[data-value='%s']" % (box, answer))
    elif kind == "order":
        for value in answer.split(","):
            game.click("%s button[data-value='%s']" % (box, value))
        game.click(box + " .task-check")
    elif kind == "set":
        for _ in range(40):
            turn = game.js(TURN.replace("BOX", box).replace("CLOCK", clock))
            if turn is None:
                break
            game.click("%s .task-set button[data-turn='%s']" % (clock, turn))
        game.click(box + " .task-check")
    elif kind == "hands":                             # take each hand with its key, and turn it with the arrows
        time = "+document.querySelector('%s .task-hands').getAttribute('data-time')" % clock
        want = int(answer)
        if game.js("document.querySelector('%s .task-hands .clock').classList.contains('only-second')" % clock):
            turns = [("s", 60, lambda t: t == want)]
        else:
            turns = [("m", 60, lambda t: t % 60 == want % 60), ("h", 12, lambda t: t == want)]
        for key, most, there in turns:
            game.press(key)
            turn_hand(game, time, there, most)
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
    if not id.startswith("review"):
        play_pages(game, id)
    game.check(game.wait_for("!document.getElementById('play').hidden"), "the quiz started")
    for _ in range(10):
        do_task(game)
        game.wait_for("!document.getElementById('next').hidden")
        game.click("#next")


def is_lesson(id):
    return id not in ("hours", "half-hours", "quarter-hours", "five-minutes", "any-minute")


def first_visit(game):
    if is_lesson(level(game)):
        play_lesson(game, level(game))
        finished(game)
        return
    # The zip's level, every answer right: read the clock by choosing, set it with the keys.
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
            turn_hand(game, SHOWN, lambda t: t % 60 == target % 60, 60)      # one minute at a time on the any-minute level
            game.press("h")
            turn_hand(game, SHOWN, lambda t: t == target, 12)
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
    # The learner's result on the zip's level was kept, and the lesson opens again on its first Learn page.
    game.wait_for("document.body.getAttribute('data-best') !== null")
    best = game.js("document.body.getAttribute('data-best')")
    game.check(best == "10", "came back with: %s" % best)
    if not level(game).startswith("review"):
        game.check(game.js("!document.getElementById('learn').hidden && document.getElementById('learnBack').hidden"),
                   "the first Learn page is open")

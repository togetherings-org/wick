"""
Play steps for `edugame kolibri-test`: how a learner plays Wick Clocks, so the test can check that Kolibri keeps
their result on each level. (This file is never put in the game's zip.)

`game` can: click(selector), fill(selector, text), text(selector), press(*keys),
hold(key, ms), js(expression), wait_for(expression), check(condition, what), shot(name).
game.data is kept from the first visit to the second. Set game.expect_complete = True when
the first visit should finish the game, to check Kolibri counts it as done.
"""

# The time on the clock, read from where the hour hand points (as a learner reads the hands).
SHOWN = ("Math.round(parseFloat(document.querySelector('.clock .hand.hour')"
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


def first_visit(game):
    # The zip's level, every answer right: read the clock by choosing, set it with the keys.
    game.click("button.level[data-level=%s]" % level(game))
    game.check(game.wait_for("!document.getElementById('play').hidden"), "the round started")
    for n in range(10):
        answer = game.js(SOLVE % level(game))
        game.check(answer is not None, "found the answer to: %s" % game.text("#prompt"))
        if n % 2 == 0:
            game.click("button.choice[data-answer='%d']" % answer)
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
    game.check(game.wait_for("!document.getElementById('done').hidden"), "the round finished")
    game.data["result"] = game.text("#result")
    game.check(game.data["result"].startswith("You got 10 of 10"), "all right: %s" % game.data["result"])
    game.expect_complete = True       # a passed round sets the status "passed" (Kolibri then shows its own
                                      # "Resource completed" window over the game, so nothing more is clicked)


def came_back(game):
    # The learner's result on the zip's level was kept: the level shows it, passed.
    lv = level(game)
    game.wait_for("document.querySelector('button.level[data-level=%s] .status') !== null" % lv)
    status = game.text("button.level[data-level=%s] .status" % lv)
    game.check(status.startswith("Best: 10 of 10"), "came back with: %s" % status)
    game.check(game.js("document.querySelector('button.level[data-level=%s]').classList.contains('passed')" % lv),
               "the level shows as passed")

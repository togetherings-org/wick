"""
Plays Wick Clocks in Chromium on Edugame Kit's test page (as a learning system, like Kolibri) and checks that

  * levels 1 and 2 play through: reading the clock (choosing an answer) and setting it (with the arrow keys,
    and by dragging a hand), with the right answer shown after a wrong one
  * the result is kept on each level's own board, the learning system gets "passed" and no score, and a round
    below the pass mark isn't kept as a pass
  * clock help switches off once a level is known, and Options can turn it back on
  * the game plays in French, the list of keys opens and holds the keyboard, nothing is wider than a phone
    (390 px), and the browser shows no errors or warnings
  * levels 3 to 6 play through in their own packages (quarters, five-minute steps, any minute with the hands
    moving a minute at a time, and how long: choosing a length of time and setting the clock later), with the
    elapsed level in French too, and a wrong answer explained while clock help is on
  * lessons 1 to 11 (lessons.js, analog.js) open on their Learn pages, whose tasks can be tried again after a wrong answer and
    shown, then their quiz; the reviews are quizzes, and say what to look at again; in English and French
  * a clock's hands move in the Learn pages and tasks, with the keyboard and by dragging, the seconds too
  * a level's own package plays only that level, and the website's menu lists every level, each at its own page

    python -m tests.e2e_browser [--screenshots DIR]

Needs Edugame Kit (pip install git+https://github.com/togetherings-org/edugame-kit) and Playwright.
"""
import argparse
import json
import math
import os
import sys

from playwright.sync_api import sync_playwright

from edugame import testing, project as projects

from tests.kolibri_play import SOLVE, do_task

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAME = projects.load(ROOT)

def words(code):
    with open(os.path.join(ROOT, "lang", "en.json"), encoding="utf-8") as f:
        out = json.load(f)
    with open(os.path.join(ROOT, "lang", code + ".json"), encoding="utf-8") as f:
        out.update(json.load(f))
    return out


def solve(game, level):
    """The right answer to the question on screen (a time, or on the elapsed level a length of time to choose), found
    from the hands and the prompt's words as the Kolibri play steps find it. Call it before moving a hand."""
    answer = game.evaluate(SOLVE % level)
    assert answer is not None, game.locator("#prompt").inner_text()
    return answer


def to_round(game, level):
    """Opens a level whose quiz is a round of reading and setting the clock, past its Learn pages."""
    game.locator("button.level[data-level='%s']" % level).click()
    if level != "elapsed-time":
        game.locator("#learn:not([hidden])").wait_for()
        game.locator("#learnSkip").click()
    game.locator("#play:not([hidden])").wait_for()


def shown_time(game):
    """The time on the clock, read from where the hour hand points."""
    turn = game.locator("#clock .clock .hand.hour").get_attribute("transform")
    return round(float(turn.split("(")[1].rstrip(")")) * 2) % 720


def saved(page):
    return testing.saved(page, GAME.id)


def open_game(page, base, code):
    """The game, fresh, as Kolibri (no score sent), in language `code`, once the test page has settled."""
    game = testing.open_game(page, base, lang=code)
    assert game.locator("html").get_attribute("lang") == code
    return game


def set_with_keys(page, game, target, page_keys=False):
    """Takes each hand with its key (M, then H) and turns it with the arrow keys (and Page Up, five minutes at a time,
    as far as it goes without passing the target, when `page_keys`)."""
    page.keyboard.press("m")
    if page_keys:
        for _ in range(12):
            if (target - shown_time(game)) % 60 < 5:
                break
            page.keyboard.press("PageUp")
    for _ in range(60):
        if shown_time(game) % 60 == target % 60:
            break
        page.keyboard.press("ArrowRight")
    page.keyboard.press("h")
    for _ in range(12):
        if shown_time(game) == target:
            break
        page.keyboard.press("ArrowRight")
    assert shown_time(game) == target, (shown_time(game), target)


def drag_hand(page, game, hand, degrees):
    """Drags a hand round to `degrees` (clockwise from 12) with the mouse."""
    box = game.locator("#clock .clock").bounding_box()
    cx, cy, r = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2, box["width"] / 2
    # where the hand's knob is now, then where it should go
    length = 84 / 125 * r if hand == "minute" else 52 / 125 * r
    knob = game.locator("#clock .clock .hand.%s .hand-knob" % hand).bounding_box()
    page.mouse.move(knob["x"] + knob["width"] / 2, knob["y"] + knob["height"] / 2)
    page.mouse.down()
    for step in range(1, 9):
        a = math.radians(degrees) * step / 8 + 0.0
        page.mouse.move(cx + math.sin(a) * length, cy - math.cos(a) * length)
    page.mouse.up()


def play_round(page, game, code, wrong=(), drag=False, shots=None, name="", level="hours", page_keys=False):
    """Plays one round of `level`. `wrong` lists the questions (0-9) to answer wrongly."""
    for n in range(10):
        game.locator("#play:not([hidden])").wait_for()
        assert game.locator("#progress").inner_text().startswith(words(code)["progress"].split("{")[0])
        kind = "read" if game.locator("#choices").is_visible() else "set"
        assert kind == ("read" if n % 2 == 0 else "set"), n
        answer = solve(game, level)
        if kind == "read":
            if n in wrong:
                pick = game.locator("#choices button.choice:not([data-answer='%d'])" % answer).first
            else:
                pick = game.locator("#choices button.choice[data-answer='%d']" % answer)
            if n == 2 and n not in wrong:
                number = pick.get_attribute("data-number")
                page.keyboard.press(number)                 # 1 to 4 choose too
            else:
                pick.click()
            game.locator("#choices button.choice.right[data-answer='%d']" % answer).wait_for()
            if n in wrong:
                assert game.locator("#choices button.choice.wrong").count() == 1
        else:
            target = answer
            if n in wrong:
                target = (target + 60) % 720
            if drag and n == 1:
                # the long hand to 6 or 12 with the mouse, then the rest with keys
                drag_hand(page, game, "minute", 180 if target % 60 == 30 else 0)
                assert shown_time(game) % 60 == target % 60, (shown_time(game), target)
            set_with_keys(page, game, target, page_keys=page_keys)
            if shots and n == 1:
                page.screenshot(path=os.path.join(shots, "%s-set.png" % name))
            page.keyboard.press("Enter")                    # Enter on a hand checks
            if n in wrong:
                try:                                            # the right answer, drawn after the check
                    # Shown means not display: none. At 12:00 and 6:00 both dashed hands are straight up or down,
                    # zero-width lines that Playwright never counts as visible, so its own visibility check can't be used.
                    game.locator("#clock .clock .ghost").wait_for(state="attached", timeout=5000)
                    game.wait_for_function(
                        "() => { var g = document.querySelector('#clock .clock .ghost'); return g && g.style.display !== 'none'; }",
                        timeout=5000)
                except Exception:
                    raise AssertionError("no dashed hands after a wrong setting: %r" % game.locator("body").evaluate(
                        "() => [document.activeElement && document.activeElement.outerHTML.slice(0, 120),"
                        " document.getElementById('feedback').textContent,"
                        " document.querySelector('.clock .ghost').getAttribute('style'),"
                        " document.querySelector('.clock').getAttribute('class')]"))
        fb = game.locator("#feedback").inner_text()
        assert (fb == words(code)["right"]) == (n not in wrong), (n, fb)
        if shots and n in wrong:
            page.screenshot(path=os.path.join(shots, "%s-wrong-%s.png" % (name, kind)))
        game.locator("#next").click()
    game.locator("#done:not([hidden])").wait_for()


def check_language(context, code, shots):
    """Both levels, each in its own package (as Kolibri and the zips have them), in language `code`."""
    w = words(code)

    # Level 1, one wrong: passed with 9, which means the level is known and clock help goes off.
    server, base = testing.serve(ROOT, package="hours")
    try:
        page = context.new_page()
        game = open_game(page, base, code)
        if shots:
            page.screenshot(path=os.path.join(shots, "%s-levels.png" % code))
        assert game.locator("button.level").count() == 1
        assert game.locator("button.level.next[data-level=hours]").count() == 1
        to_round(game, "hours")
        assert game.locator("#legend").is_visible() and game.locator("#clock .clock.helping").count() == 1
        play_round(page, game, code, wrong={0}, drag=True, shots=shots, name=code + "-hours")
        store, record = saved(page)
        assert store["cmi.core.lesson_status"] == "passed" and "cmi.core.score.raw" not in store, store
        assert record["hours"][0] == 9 and record["hours"][2] == 1, record          # [right, time, plays]
        assert game.locator("#nextLevel").is_hidden()                               # the next level is its own package
        if shots:
            page.screenshot(path=os.path.join(shots, "%s-done.png" % code))

        # The levels screen: passed, and its help is off
        game.locator("#toLevels").click()
        assert game.locator("button.level.passed").count() == 1
        assert game.locator("button.level[data-level=hours] .help-note").count() == 1
        to_round(game, "hours")
        assert game.locator("#clock .clock.helping").count() == 0 and game.locator("#legend").is_hidden()

        # Options: clock help "Always" brings it back at once
        game.locator(".eg-options-button").click()
        game.locator(".eg-card input[name=eg-opt-help][value=on]").check()
        game.locator(".eg-card .eg-primary").click()
        assert game.locator("#clock .clock.helping").count() == 1 and game.locator("#legend").is_visible()

        # The list of keys holds the keyboard while it's open
        rows = testing.check_keys_list(page, where=game)
        assert any(r[1] == w["keys.t_choose"] for r in rows), rows    # a "read the clock" question

        # Text size (#10): at Largest the whole clock grows, so its numbers do too, and it still fits a phone.
        width = "() => document.querySelector('#clock .clock').getBoundingClientRect().width"
        normal = game.evaluate(width)
        game.evaluate("document.documentElement.style.fontSize = '137.5%'")
        assert game.evaluate(width) > normal * 1.3, "the clock doesn't grow with the Text size option"
        if shots:
            page.screenshot(path=os.path.join(shots, "%s-largest.png" % code))
        page.set_viewport_size({"width": 390, "height": 800})
        assert testing.fits(game), "%s: at Largest, the game is wider than a phone" % code
        if shots:
            page.screenshot(path=os.path.join(shots, "%s-phone-largest.png" % code))
        game.evaluate("document.documentElement.style.fontSize = ''")
        page.set_viewport_size({"width": 1000, "height": 1100})

        # A phone
        page.set_viewport_size({"width": 390, "height": 800})
        if shots:
            page.screenshot(path=os.path.join(shots, "%s-phone.png" % code))
        assert testing.fits(game), code
        game.locator("#quit").click()
        assert testing.fits(game), code
        page.close()
    finally:
        server.shutdown()

    # Level 2: four wrong is below the pass mark, so it's played but not kept as a result.
    server, base = testing.serve(ROOT, package="half-hours")
    try:
        page = context.new_page()
        game = open_game(page, base, code)
        to_round(game, "half-hours")
        assert game.locator("#clock .clock.helping").count() == 1                           # a new level: help is on
        play_round(page, game, code, wrong={0, 1, 2, 3}, shots=shots, name=code + "-half", level="half-hours")
        assert game.locator("#passText").inner_text() == w["not_passed"].replace("{pass}", "8")
        assert game.locator("#nextLevel").is_hidden()
        store, record = saved(page)
        assert "half-hours" not in (record or {}), record

        # ... then all right
        game.locator("#again").click()
        play_round(page, game, code, level="half-hours")
        store, record = saved(page)
        assert record["half-hours"][0] == 10, record
        assert store["cmi.core.lesson_status"] == "passed", store
        page.close()
    finally:
        server.shutdown()


def check_new_level(context, level, code, shots, page_keys=False):
    """Levels 3 to 6, each in its own package: one round with the first answer wrong (explained, with clock help
    on), then the rest right: passed with 9 and kept on the level's board."""
    server, base = testing.serve(ROOT, package=level)
    try:
        page = context.new_page()
        game = open_game(page, base, code)
        assert game.locator("button.level").count() == 1
        to_round(game, level)
        assert game.locator("#clock .clock.helping").count() == 1
        game.locator("#play:not([hidden])").wait_for()
        if level == "elapsed-time":
            assert game.locator("#kind").text_content() == words(code)["kind.howlong"]
            assert game.locator("#choices button.choice .digits").count() == 0          # lengths of time, not times
        play_round(page, game, code, wrong={0}, shots=shots, name="%s-%s" % (code, level), level=level,
                   page_keys=page_keys)
        store, record = saved(page)
        assert record[level][0] == 9, record
        assert store["cmi.core.lesson_status"] == "passed", store
        page.close()
    finally:
        server.shutdown()


def check_explained(context, shots):
    """A wrong answer on the any-minute level is explained by counting the small marks, and the clock's label says
    where the long hand is between two numbers (never the time)."""
    server, base = testing.serve(ROOT, package="any-minute")
    try:
        page = context.new_page()
        game = open_game(page, base, "en")
        to_round(game, "any-minute")
        game.locator("#play:not([hidden])").wait_for()
        for n in range(10):
            answer = solve(game, "any-minute")
            if n % 2 == 0 and answer % 5 and answer % 60 > 5:
                # The long hand's words: small marks after a number, not the minutes (below 5 they're the same number)
                label = game.locator("#clock .clock").get_attribute("aria-label")
                long_hand = label[label.index(words("en")["desc.minute_past"]["other"].split("{")[0]):]
                assert "small mark" in long_hand and str(answer % 60) not in long_hand.rstrip(".").split(" "), label
                game.locator("#choices button.choice:not([data-answer='%d'])" % answer).first.click()
                text = game.locator("#explain").inner_text()
                assert "small mark" in text, text
                if shots:
                    page.screenshot(path=os.path.join(shots, "en-any-minute-explained.png"))
                break
            if n % 2 == 0:
                game.locator("#choices button.choice[data-answer='%d']" % answer).click()
            else:
                set_with_keys(page, game, answer, page_keys=True)
                page.keyboard.press("Enter")
            game.locator("#next").click()
        else:
            raise AssertionError("no question read a minute between the fives")
        page.close()
    finally:
        server.shutdown()


class Steps:
    """The few calls of the Kolibri test's `game` that do_task uses, on a Playwright frame."""
    def __init__(self, game):
        self.game = game

    def js(self, expression):
        return self.game.evaluate(expression)

    def click(self, selector):
        self.game.locator(selector).click()

    def press(self, key):
        self.game.page.keyboard.press(key)


def wrong_choice(game, box):
    """Chooses a wrong answer, if the task in `box` has answers to choose from. True if it did."""
    if game.locator(box).get_attribute("data-kind") != "choose":
        return False
    answer = game.locator(box).get_attribute("data-answer")
    game.locator("%s button.choice:not([data-value='%s']):not(:disabled)" % (box, answer)).first.click()
    return True


def play_quiz(game, wrong=0):
    """A quiz, with the first `wrong` questions it can get wrong answered wrongly. The number got wrong."""
    done = 0
    for _ in range(10):
        game.locator("#play:not([hidden])").wait_for()
        assert game.locator("#clockArea").is_hidden() and game.locator("#task").is_visible()
        if done < wrong and wrong_choice(game, "#task"):
            done += 1
            assert game.locator("#explain").inner_text(), "a wrong answer isn't explained"
            assert game.locator("#task button.choice.right").count() == 1                # the right one is shown
        else:
            do_task(Steps(game))
        assert game.locator("#task button:not(:disabled)").count() == 0, "a quiz question can be answered twice"
        game.locator("#next").click()
    game.locator("#done:not([hidden])").wait_for()
    return done


def check_lesson(context, level, code, shots):
    """One of the lessons without a clock with hands: every Learn page and its tasks, then the quiz, on a phone too."""
    w = words(code)
    server, base = testing.serve(ROOT, package=level)
    try:
        page = context.new_page()
        game = open_game(page, base, code)
        game.locator("button.level[data-level='%s']" % level).click()
        game.locator("#learn:not([hidden])").wait_for()
        pages = int(game.evaluate("WickLessons.lesson('%s').pages.length" % level))
        for n in range(pages):
            assert game.locator("#learnPage").inner_text() == w["learn.page"].replace("{n}", str(n + 1)).replace("{total}", str(pages))
            assert game.evaluate("document.activeElement.id") == "learnTitle" or n == 0
            for width in (1000, 390):
                page.set_viewport_size({"width": width, "height": 1100 if width > 390 else 800})
                assert testing.fits(game), "%s page %d is wider than %d px" % (level, n + 1, width)
                if shots:
                    page.screenshot(path=os.path.join(shots, "%s-%s-%d-%d.png" % (code, level, n + 1, width)), full_page=True)
            page.set_viewport_size({"width": 1000, "height": 1100})
            slider = game.locator("#learnFigure input[type=range]")
            if slider.count():                                                 # the arrow keys move what's in the picture
                before = slider.get_attribute("aria-valuetext")
                slider.focus()
                page.keyboard.press("ArrowRight")
                assert slider.get_attribute("aria-valuetext") != before, before
            if game.locator("#learnFigure .fig-tick button").count():
                label = ("document.querySelector('#learnFigure svg').getAttribute('aria-label')"
                         " + document.querySelector('#learnFigure svg').textContent")
                before = game.evaluate(label)
                game.locator("#learnFigure .fig-tick button").first.click()
                game.wait_for_function("(before) => (%s) !== before" % label, arg=before, timeout=5000)
                if game.evaluate("!!WickLessons.lesson('%s').pages[%d].figure.run" % (level, n)):      # it stops when told to
                    game.locator("#learnFigure .fig-tick button").first.click()
                    assert game.locator("#learnFigure .fig-tick button").first.inner_text() == w["run.start"]
            hand = game.locator("#learnFigure .clock [role=slider]")
            if hand.count():                                                   # a clock's hands move too, and its words with them
                before = hand.last.get_attribute("aria-valuenow")
                said = game.locator("#learnFigure .fig-said")
                words_before = said.inner_text() if said.count() else None
                hand.last.focus()
                page.keyboard.press("ArrowRight")
                assert hand.last.get_attribute("aria-valuenow") != before, before
                assert words_before is None or said.inner_text() != words_before, words_before
            tasks = int(game.evaluate("WickLessons.lesson('%s').pages[%d].practice.length" % (level, n)))
            for k in range(tasks):
                assert game.locator("#practiceShow").is_hidden() and game.locator("#practiceNext").is_hidden()
                if k == 0 and wrong_choice(game, "#practiceTask"):
                    assert game.locator("#practiceFeedback").inner_text() == w["practice.try_again"]
                    assert game.locator("#practiceExplain").inner_text() == ""     # not yet: it would give the answer away
                    if n == 0:
                        game.locator("#practiceShow").click()
                        assert game.locator("#practiceFeedback").inner_text() == w["practice.shown"]
                        assert game.locator("#practiceExplain").inner_text()
                        game.locator("#practiceNext").click()
                        continue
                do_task(Steps(game), "#practiceTask")
                assert game.locator("#practiceNext").is_visible()
                if k < tasks - 1:
                    game.locator("#practiceNext").click()
            assert game.locator("#practiceDone").inner_text() == w["practice.done"]
            game.locator("#practiceNext").click()                                  # one more, for those who'd like it
            assert game.locator("#practiceDone").inner_text() == ""
            game.locator("#learnNext").click()

        if not game.evaluate("!!WickLessons.lesson('%s').quiz" % level):       # its quiz is a round (check_new_level plays it)
            assert game.locator("#clockArea").is_visible() and game.locator("#kind").text_content() == w["kind.read"]
            page.close()
            return
        # The quiz: 3 wrong is below the pass mark; 1 wrong passes, and is kept
        if shots:
            page.screenshot(path=os.path.join(shots, "%s-%s-quiz.png" % (code, level)), full_page=True)
        assert play_quiz(game, wrong=3) == 3
        assert game.locator("#passText").inner_text() == w["not_passed"].replace("{pass}", "8")
        store, record = saved(page)
        assert level not in (record or {}) and store["cmi.core.lesson_status"] != "passed", store
        assert record["_save"]["pages"][level] == pages - 1, record
        game.locator("#relearn").click()                                           # back to the first page ...
        game.locator("#learn:not([hidden])").wait_for()
        assert game.locator("#learnBack").is_hidden()
        game.locator("#learnSkip").click()                                         # ... and straight to the quiz
        assert play_quiz(game, wrong=1) == 1
        store, record = saved(page)
        assert record[level][0] == 9 and store["cmi.core.lesson_status"] == "passed", store
        if shots:
            page.screenshot(path=os.path.join(shots, "%s-%s-done.png" % (code, level)))
        # Clock help is about the clock with hands: Options has it only in the lessons with one
        game.locator(".eg-options-button").click()
        assert (game.locator(".eg-card input[name=eg-opt-help]").count() > 0) == (level in ("seconds", "roman-numerals"))
        page.keyboard.press("Escape")
        page.close()

        if code != "en":
            return
        # Changing the language in the middle of a page and of a question keeps the learner's place
        page = context.new_page()
        game = open_game(page, base, "en")
        game.locator("button.level").click()
        game.locator("#learnNext").click()
        prompt = game.locator("#practiceTask").get_attribute("data-answer")
        game.evaluate("EduGame.setLanguage('fr')")
        game.wait_for_function("document.documentElement.lang === 'fr'")
        fr = words("fr")
        assert game.locator("#learnPage").inner_text().startswith("Apprends"), game.locator("#learnPage").inner_text()
        assert game.locator("#practiceTask").get_attribute("data-answer") == prompt
        game.locator("#learnSkip").click()
        answer = game.locator("#task").get_attribute("data-answer")
        game.evaluate("EduGame.setLanguage('en')")
        game.wait_for_function("document.documentElement.lang === 'en'")
        assert game.locator("#kind").text_content() == words("en")["quiz.kind"] and fr["quiz.kind"]
        assert game.locator("#task").get_attribute("data-answer") == answer
        page.close()
    finally:
        server.shutdown()


def check_review(context, code, shots, review="review-1"):
    """The review: only a quiz, with a star for its number, and what to look at again after a round that doesn't pass."""
    w = words(code)
    server, base = testing.serve(ROOT, package=review)
    try:
        page = context.new_page()
        game = open_game(page, base, code)
        assert game.locator("button.level .num").inner_text() == "★"
        game.locator("button.level").click()
        game.locator("#play:not([hidden])").wait_for()
        assert play_quiz(game, wrong=4) == 4
        assert game.locator("#lookAgain").inner_text().startswith(w["quiz.look_again"].split("{")[0])
        assert game.locator("#relearn").is_hidden()
        if shots:
            page.screenshot(path=os.path.join(shots, "%s-%s-done.png" % (code, review)))
        game.locator("#again").click()
        play_quiz(game)
        assert game.locator("#lookAgain").is_hidden()
        store, record = saved(page)
        assert record[review][0] == 10 and store["cmi.core.lesson_status"] == "passed", store
        page.close()
    finally:
        server.shutdown()


def check_hands(context, shots):
    """Tasks that move a clock's hands: a wrong try can be tried again in practice, with the keyboard still on the hand;
    in a quiz the right answer is drawn in dashes. Dragging the short hand leaves the minutes alone."""
    server, base = testing.serve(ROOT, package="quarter-hours")
    try:
        page = context.new_page()
        game = open_game(page, base, "en")
        game.locator("button.level").click()
        for _ in range(4):
            game.locator("#learnNext").click()
        box = game.locator("#practiceTask")
        assert box.get_attribute("data-kind") == "hands"
        page.keyboard.press("m")
        page.keyboard.press("ArrowRight")
        page.keyboard.press("Enter")                                               # hours away from the answer: wrong
        assert game.locator("#practiceFeedback").inner_text() == words("en")["practice.try_again"]
        assert game.evaluate("document.activeElement.getAttribute('data-hand')") == "minute"
        time = "+document.querySelector('.task-hands').getAttribute('data-time')"
        before = game.evaluate(time)
        clock = game.locator(".task-hands .clock")
        clock.scroll_into_view_if_needed()
        area = clock.bounding_box()
        away = math.radians(before % 60 * 6 + 180)             # near the middle, away from the long hand: the short hand
        across = math.radians(before / 2 + 180)                # to the other side of the clock from where it is
        for go, turn in ((page.mouse.down, away), (page.mouse.up, across)):
            page.mouse.move(area["x"] + area["width"] / 2 + 35 * math.sin(turn), area["y"] + area["height"] / 2 - 35 * math.cos(turn))
            go()
        assert game.evaluate(time) != before and (game.evaluate(time) - before) % 60 == 0, (before, game.evaluate(time))
        game.locator("#practiceShow").click()
        assert game.evaluate(time) == int(box.get_attribute("data-answer"))
        page.close()
    finally:
        server.shutdown()
    server, base = testing.serve(ROOT, package="seconds")
    try:
        page = context.new_page()
        game = open_game(page, base, "en")
        game.locator("button.level").click()
        game.locator("#learnSkip").click()
        for _ in range(10):
            if game.locator("#task").get_attribute("data-kind") == "hands":
                page.keyboard.press("s")
                want = int(game.locator("#task").get_attribute("data-answer"))
                page.keyboard.press("ArrowRight" if want != 1 else "ArrowLeft")
                page.keyboard.press("Enter")
                assert "dashed hand" in game.locator("#feedback").inner_text()
                assert game.locator("#task .ghost-second").evaluate("(e) => e.style.display") == ""
                if shots:
                    page.screenshot(path=os.path.join(shots, "en-seconds-wrong.png"))
                break
            do_task(Steps(game))
            game.locator("#next").click()
        else:
            raise AssertionError("no question set the thin hand")
        page.close()
    finally:
        server.shutdown()


def check_package(context, shots):
    """A level's own package (its Kolibri resource and zip): only that level, with its own number."""
    server, base = testing.serve(ROOT, package="half-hours")
    try:
        page = context.new_page()
        game = testing.open_game(page, base, lang="en")
        game.locator("button.level").first.wait_for()
        assert game.locator("button.level").count() == 1
        assert game.locator("button.level[data-level=half-hours] .num").inner_text() == "6"
        assert game.locator(".eg-header .eg-icon").count() == 1                       # the icon beside the name
        if shots:
            page.screenshot(path=os.path.join(shots, "package-half-hours.png"))
        page.close()
    finally:
        server.shutdown()


def check_site(browser, shots):
    """The website: the menu lists every level, and each level's page has only its level and the link to the menu."""
    import functools
    import shutil
    import tempfile
    import threading
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

    from edugame import pages

    work = tempfile.mkdtemp(prefix="wick-site-")
    pages.build_pages(GAME, os.path.join(work, "site"), repo="togetherings-org/wick")

    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

    server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=os.path.join(work, "site")))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d/" % server.server_address[1]
    try:
        for scheme in ("light", "dark"):
            page = browser.new_context(viewport={"width": 1000, "height": 900}, locale="en-US",
                                       color_scheme=scheme).new_page()
            page.goto(base)
            page.wait_for_url("**/en/")
            items = page.locator(".eg-menu-item")
            items.first.wait_for()
            assert items.count() == 14, items.count()                               # every level
            page.locator("[data-eg=get] h2:has-text('Download Wick Clocks')").wait_for()
            if shots:
                page.screenshot(path=os.path.join(shots, "site-menu-%s.png" % scheme), full_page=True)
            items.nth(5).click()
            page.wait_for_url("**/en/hours/")
            page.locator("button.level[data-level=hours]").wait_for()
            assert page.locator("button.level").count() == 1
            assert page.locator(".eg-menu-link").inner_text().strip() == "Lessons"
            if shots:
                page.screenshot(path=os.path.join(shots, "site-level-%s.png" % scheme), full_page=True)
            page.locator(".eg-menu-link").click()
            page.wait_for_url("**/en/")
            page.close()
        phone = browser.new_context(viewport={"width": 390, "height": 800}, is_mobile=True).new_page()
        phone.goto(base + "en/half-hours/")
        phone.locator("button.level[data-level=half-hours]").wait_for()
        assert phone.evaluate("document.documentElement.scrollWidth") <= 390
        if shots:
            phone.screenshot(path=os.path.join(shots, "site-level-phone.png"), full_page=True)
        phone.close()
    finally:
        server.shutdown()
        shutil.rmtree(work, ignore_errors=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--screenshots")
    parser.add_argument("--only", choices=["lessons"], help="only the Learn pages, quizzes of tasks, and reviews")
    args = parser.parse_args()
    if args.screenshots:
        os.makedirs(args.screenshots, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1000, "height": 1100})
        errors = testing.watch(context)
        for code in GAME.languages if args.only != "lessons" else []:
            check_language(context, code, args.screenshots)
            print("%s: OK" % code)
        for code in GAME.languages:
            for level in ("measuring-time", "digital-clocks", "24-hour-clock", "am-and-pm", "hours", "half-hours",
                          "quarter-hours", "five-minutes", "any-minute", "seconds", "roman-numerals"):
                check_lesson(context, level, code, args.screenshots)
                print("%s (%s): OK" % (level, code))
            for review in ("review-1", "review-2"):
                check_review(context, code, args.screenshots, review)
                print("%s (%s): OK" % (review, code))
        check_hands(context, args.screenshots)
        print("hands: OK")
        if args.only == "lessons":
            browser.close()
            sys.exit("\n".join(errors) if errors else 0)
        for level, code in (("quarter-hours", "en"), ("five-minutes", "en"), ("any-minute", "en"),
                            ("elapsed-time", "en"), ("elapsed-time", "fr")):
            check_new_level(context, level, code, args.screenshots, page_keys=level == "any-minute")
            print("%s (%s): OK" % (level, code))
        check_explained(context, args.screenshots)
        print("explained: OK")
        check_package(context, args.screenshots)
        print("package: OK")
        check_site(browser, args.screenshots)
        print("site: OK")
        browser.close()
    if errors:
        print("\n".join(errors))
        sys.exit("Browser errors (see above).")
    print("Wick Clocks browser test passed.")


if __name__ == "__main__":
    main()

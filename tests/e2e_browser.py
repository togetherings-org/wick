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
  * a level's own package plays only that level, and the website's menu lists every level, each at its own page

    python -m tests.e2e_browser [--screenshots DIR]

Needs Edugame Kit (pip install git+https://github.com/togetherings-org/edugame-kit) and Playwright.
"""
import argparse
import json
import os
import sys

from playwright.sync_api import sync_playwright

from edugame import testing, project as projects

from tests.kolibri_play import SOLVE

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


def shown_time(game):
    """The time on the clock, read from where the hour hand points."""
    turn = game.locator(".clock .hand.hour").get_attribute("transform")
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
    import math
    box = game.locator(".clock").bounding_box()
    cx, cy, r = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2, box["width"] / 2
    # where the hand's knob is now, then where it should go
    length = 84 / 125 * r if hand == "minute" else 52 / 125 * r
    knob = game.locator(".clock .hand.%s .hand-knob" % hand).bounding_box()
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
                pick = game.locator("button.choice:not([data-answer='%d'])" % answer).first
            else:
                pick = game.locator("button.choice[data-answer='%d']" % answer)
            if n == 2 and n not in wrong:
                number = pick.get_attribute("data-number")
                page.keyboard.press(number)                 # 1 to 4 choose too
            else:
                pick.click()
            game.locator("button.choice.right[data-answer='%d']" % answer).wait_for()
            if n in wrong:
                assert game.locator("button.choice.wrong").count() == 1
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
                    game.locator(".clock .ghost").wait_for(state="attached", timeout=5000)
                    game.wait_for_function(
                        "() => { var g = document.querySelector('.clock .ghost'); return g && g.style.display !== 'none'; }",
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
        game.locator("button.level[data-level=hours]").click()
        assert game.locator("#legend").is_visible() and game.locator(".clock.helping").count() == 1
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
        game.locator("button.level[data-level=hours]").click()
        assert game.locator(".clock.helping").count() == 0 and game.locator("#legend").is_hidden()

        # Options: clock help "Always" brings it back at once
        game.locator(".eg-options-button").click()
        game.locator(".eg-card input[name=eg-opt-help][value=on]").check()
        game.locator(".eg-card .eg-primary").click()
        assert game.locator(".clock.helping").count() == 1 and game.locator("#legend").is_visible()

        # The list of keys holds the keyboard while it's open
        rows = testing.check_keys_list(page, where=game)
        assert any(r[1] == w["keys.t_choose"] for r in rows), rows    # a "read the clock" question

        # Text size (#10): at Largest the whole clock grows, so its numbers do too, and it still fits a phone.
        width = "() => document.querySelector('.clock').getBoundingClientRect().width"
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
        game.locator("button.level[data-level=half-hours]").click()
        assert game.locator(".clock.helping").count() == 1                           # a new level: help is on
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
        game.locator("button.level[data-level='%s']" % level).click()
        assert game.locator(".clock.helping").count() == 1
        game.locator("#play:not([hidden])").wait_for()
        if level == "elapsed-time":
            assert game.locator("#kind").text_content() == words(code)["kind.howlong"]
            assert game.locator("button.choice .digits").count() == 0          # lengths of time, not times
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
        game.locator("button.level[data-level='any-minute']").click()
        game.locator("#play:not([hidden])").wait_for()
        for n in range(10):
            answer = solve(game, "any-minute")
            if n % 2 == 0 and answer % 5 and answer % 60 > 5:
                # The long hand's words: small marks after a number, not the minutes (below 5 they're the same number)
                label = game.locator(".clock").get_attribute("aria-label")
                long_hand = label[label.index(words("en")["desc.minute_past"]["other"].split("{")[0]):]
                assert "small mark" in long_hand and str(answer % 60) not in long_hand.rstrip(".").split(" "), label
                game.locator("button.choice:not([data-answer='%d'])" % answer).first.click()
                text = game.locator("#explain").inner_text()
                assert "small mark" in text, text
                if shots:
                    page.screenshot(path=os.path.join(shots, "en-any-minute-explained.png"))
                break
            if n % 2 == 0:
                game.locator("button.choice[data-answer='%d']" % answer).click()
            else:
                set_with_keys(page, game, answer, page_keys=True)
                page.keyboard.press("Enter")
            game.locator("#next").click()
        else:
            raise AssertionError("no question read a minute between the fives")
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
        assert game.locator("button.level[data-level=half-hours] .num").inner_text() == "2"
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
            assert items.count() == 6, items.count()                               # every level
            page.locator("[data-eg=get] h2:has-text('Download Wick Clocks')").wait_for()
            if shots:
                page.screenshot(path=os.path.join(shots, "site-menu-%s.png" % scheme), full_page=True)
            items.first.click()
            page.wait_for_url("**/en/hours/")
            page.locator("button.level[data-level=hours]").wait_for()
            assert page.locator("button.level").count() == 1
            assert page.locator(".eg-menu-link").inner_text().strip() == "Levels"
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
    args = parser.parse_args()
    if args.screenshots:
        os.makedirs(args.screenshots, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1000, "height": 1100})
        errors = testing.watch(context)
        for code in GAME.languages:
            check_language(context, code, args.screenshots)
            print("%s: OK" % code)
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

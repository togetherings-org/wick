# Notes for working on this repository

- Wick Clocks (WICK until 0.1.1; Wick stands for Workshops in Clock Knowledge) is a **Scored Game** made with Edugame Kit (github.com/togetherings-org/edugame-kit). Read the kit's
  docs/MAKING_GAMES.md, docs/SCORING.md and docs/HELPER.md before changing scoring or saving.
- The game folder is the repository's top folder; `exclude` in `edugame.json` keeps docs and tests out of the zip.
- Plain JavaScript (ES5 style, no libraries, no build step). `times.js` has no drawing and runs in Node for tests.
- **Level ids are scoreboards** (`hours`, `half-hours`): never change one once learners have played. A new level
  goes in `LEVELS` in `times.js`, in the lesson plan's order, in `scoring.boards.names` in `edugame.json`, and gets `level.*` words.
- A time is minutes after 12:00 (0 to 719), and **12 o'clock is 0**: never test a time for truth (`if (time)`).
- Every five minutes has its own words (`time.0` to `time.55`); other minutes are built from `time.past`, `time.to`,
  `hours`, and `minutes`. Every time a level asks about needs words in every language: `tests/times_test.js` checks.
- A level's `snap` is the hands' step while setting the clock.
- **The look** (approved by the owner: ask before changing it) is Edugame Kit's bold look for the header and panels (`look` in `edugame.json`) and
  `style.css` for the rest. Each unit has a place of its own, from `data-unit` on the body, with `data-view` (learn, play, done) and `data-shown` (what
  stands beside the card). `scene.js` moves the first unit's sky and burns the candle, all at once for people who ask for less motion. On the
  dark theme, day must still look like day. The rooster's bubble has only "Right!" and "Not quite.": everything else is on the page. Titles are in
  the title font (`edugame fonts . --title Caprasimo.ttf --family "Wick title"` when the letters change), and everything else in the reading font.
- **No page to start from:** a lesson opens on its first Learn page, and a review on its first question. The website's menu (`menu/units.js` and
  `menu/look.css`; `menu/menu.js` and `menu/menu.css` are the kit's, unchanged) has the units, and a page for each. No lesson numbers in either.
- **Look at a change** in all three units, both themes, on a phone, at 1000 x 600 (Kolibri's frame), and with the largest text.
- `edugame review .` whenever words change, and save `docs/translations/`. French is a draft (`"_draft"`), and says "tu".
- **Learn pages and quizzes of tasks:** lessons 1 to 4 and Review I are in `lessons.js`, and lessons 5 to 11 and Review II in
  `analog.js`, which adds to it (its drawings are in `analog-figures.js`). Lessons 12 to 16 and Review III are in `using-time.js` in the same way. `lesson: true` in `LEVELS` means the quiz is tasks from
  there too; lessons 5 to 9 have Learn pages, but their quiz is a round from `times.js`. `lessons.js` has the lessons'
  Learn pages, the tasks to practise on each page, and how many of each kind their quiz asks. It has no drawing, and
  `tests/lessons_test.js` checks every kind of task in every language. `figures.js` draws, `tasks.js` runs one task,
  `learn.js` runs the Learn pages, and `game.js` runs the quiz. A time in `lessons.js` is minutes after **midnight** (0 to 1439), and in `analog.js` minutes after 12:00.
  Everything a quiz asks is practised on a page first. Players see "lesson", never "level".
- **Time zones:** questions use only cities whose clocks never change (a test checks), and nothing says when a real country
  changes its clocks: those rules are argued about, and do change.
- **IIII for 4 is only on clocks:** nothing before the page "four" in the Roman numerals lesson shows it, and
  `tests/lessons_test.js` checks. Lessons 5 to 10 use ordinary numbers only.
- Games run in sandboxed frames: no forms, `alert()` or pop-ups. Results are saved by `EduGame.finish()`.
- Every word players see is in `lang/*.json` (English and French). Sentence case, plain words, active voice, and
  the Oxford comma in English lists.
- **Wide pictures** (`art/wide/`, and `art/planned/` for lessons not made yet) are drawn by `python tools/pictures.py`:
  never edit them by hand, and show the owner before changing how they look. docs/PICTURES.md has the rules (the pictures
  look north, so the sun rises on the right and sets on the left). `look/` and `menu/pictures/` come from `tools/look_pictures.py` in the same
  way. The lesson plan is issue #26.
- **Every screen** (`tests/screens.js`, Edugame Kit's docs/SCREENS.md): `edugame screens .` opens the game at any screen, and the website has the page at
  `screens/`. It has five of the lessons (`pages.screens` in `edugame.json`). When a change adds a kind of screen, add it there.
- Every update: put what it changes in files of its own in `changes/` (`my-change.new.md` in plain words, `my-change.change.md` for the details; never in
  CHANGELOG.md itself), run `node tests/times_test.js`, `node tests/lessons_test.js`, `python tools/pictures.py --check`,
  `edugame check .`, `python -m tests.e2e_browser`, and `edugame screens . --check` (it uses the kit's `edugame.testing`). GitHub also plays
  `tests/kolibri_play.py` in a real Kolibri and on the Edugame Hub games page (`game.where` says which).
- **This project's `status` issue has only its version, what's next, and what's done**, in under 2,000 characters.
  Anything still to do gets its own issue, and reference goes in `docs/` (togetherings-org/plans' README, "Current
  progress").
- **New issues** get the labels in togetherings-org/plans' README: `planned` or `idea`, `from-owner` or `from-claude`,
  and a kind when one fits (`bug`, `accessibility`, `translation`, `documentation`, `help wanted`).
- **Test pictures never go in the repository or the game's zip** (`screenshots/`, `kolibri-screenshots/`,
  `games-page-screenshots/`).
- **The version changes only in the first pull request after a release is published** (check the latest release
  first), never again before the next release: a significant update bumps the minor number (0.6.0 to 0.7.0), a
  smaller one only the patch (0.6.0 to 0.6.1), with `edugame next-version X.Y.Z`. GitHub keeps the next release ready as a draft, from `changes/`.
- **ACCESSIBILITY.md** says what the game does for the keyboard, screen readers, colour, text size, motion, and
  touch, and its known gaps. Keep it true: when a change adds or breaks one of these, update it in the same
  pull request.
- Changes reach `main` through pull requests only; the owner merges and publishes releases (tag `vX.Y.Z`).

# <img src="icon.svg" alt="" width="32" height="32"> Wick Clocks

Learn how we measure time, and read digital clocks and clocks with hands, one step at a time.

**[Play it](https://faya.games/wick/)** · [Download Wick Clocks](https://github.com/togetherings-org/wick/releases/latest) · [What's next](https://faya.games/plans/#wick)

Wick stands for Workshops in Clock Knowledge (it was called WICK until version 0.1.1).

A game that teaches how to tell the time, made with
[Edugame Kit](https://github.com/togetherings-org/edugame-kit). It's a Scored Game: each lesson is a zip of its own
(a package), and each zip works in Kolibri (with Edugame Hub scoreboards), in Moodle and other SCORM 1.2 learning
systems. For RACHEL, the standalone zip has all the lessons and their menu. The website opens on a menu of the lessons.

## How it plays

The lessons are in three units (issue #26 has the whole plan), and each unit has a place of its own: outdoors, a clock shelf, and
a clock's enamel face. A candle burns down one band for each question, and in the first unit a quiz is one day: the sun rises
at the first question and sets at the last. There's no page to start from: a lesson opens on its first Learn page, and a review on its first
question. Each lesson has a few short **Learn** pages, with something to
look at or move and tasks to try right there, then a **quiz** of 10 new questions. The **review** at the end of a unit is
a quiz on all of its lessons.

**Lessons 1 to 4** teach what time is and how digital clocks show it.

| Lesson | Board | What it teaches |
|---|---|---|
| 1. How we measure time | `measuring-time` | sundials, candles, and hourglasses, then seconds, minutes, and hours |
| 2. Digital clocks | `digital-clocks` | hours and minutes, saying a time, what comes next, and setting a clock |
| 3. The 24-hour clock | `24-hour-clock` | one day, from 00:00 to 23:59 |
| 4. a.m. and p.m. | `am-and-pm` | the day in two halves, 12 and 24 hours, and noon and midnight |
| ★ Review I: introduction to time | `review-1` | all four |

**Lessons 5 to 11** are about clocks with hands. The quizzes of lessons 5 to 9 are a round of 10 questions that take turns:

- **Read the clock:** choose the time the clock shows, from four answers. The wrong answers are the mix-ups
  learners really make, such as reading the long hand as the hour, or the next hour for half past.
- **Set the clock:** move the hands to a time. Drag either hand, or tap the face (near the edge for the long hand,
  near the middle for the short one). With a keyboard, press M or H to take a hand and turn it with the arrow
  keys, then press Enter. The hands move together, as on a real clock: turning the long hand past 12 moves the
  short hand on. Dragging the short hand goes from hour to hour and leaves the long hand where it is. They move in the lesson's steps: five minutes, quarters in lesson 7, and single minutes in lesson 9
  (where Page Up and Page Down move five minutes at a time).

**Seconds** and **Roman numerals** have more kinds of question. The seconds are read and set with a third, thin hand. Roman
numerals come first as numbers (I to C, up to 100), and then on a clock. Clocks often write 4 as IIII, though it's IV almost
everywhere else, so the lesson teaches IIII only once it gets to clocks, and its clocks use either one. **Review II** has
ordinary numbers on most of its clocks, and Roman numerals on 2 or 3 of the 10. One question also uses lesson 3: the sun or
the moon says whether 8:35 is 08:35 or 20:35.

Lesson 12 takes turns in the same way with time gone by: **how long** from the time on the clock to a time in words
(choose from four lengths of time), and **what time it will be** a length of time later (set the clock).

Get 8 of 10 right to pass a lesson. Each lesson has its own scoreboard, kept by most right answers, then the fastest
time, and a total scoreboard counts the lessons passed.

| Lesson | Board | Times |
|---|---|---|
| 5. O'clock | `hours` | 1 o'clock to 12 o'clock |
| 6. Half past | `half-hours` | half past, with some o'clock times mixed in |
| 7. Quarter past and quarter to | `quarter-hours` | quarter past and quarter to, with o'clock and half past |
| 8. Five-minute steps | `five-minutes` | five past, twenty to, and the rest, with the quarters and halves |
| 9. Any minute | `any-minute` | any minute (23 minutes past 4, 23 minutes to 5), with some five-minute times |
| 10. Seconds | `seconds` | the thin hand, and all three hands together |
| 11. Roman numerals | `roman-numerals` | numbers with I, V, X, L, and C, then clocks with IIII or IV |
| ★ Review II: reading analog clocks | `review-2` | lessons 5 to 11 |

**Lessons 12 to 16** use time, with Learn pages and a quiz of tasks in each:

| Lesson | Board | What it teaches |
|---|---|---|
| 12. How long? | `elapsed-time` | how long from one time to another, and what time it will be later |
| 13. Timetables | `timetables` | the next bus, how long to wait, stops and buses, and which lesson is on |
| 14. Planning backwards | `planning-backwards` | from when you must be there back to when to leave |
| 15. Time around the world | `time-zones` | day and night, time zones, UTC, and when the day is different |
| 16. Clock changes | `clock-changes` | daylight saving time and standard time, and what a change does |
| ★ Review III: using time | `review-3` | lessons 12 to 16 |

### Clock help

While a lesson with a clock is new, the clock helps: the short hand is blue and the long hand orange, the minutes (00, 05, 10
...) are round the edge, the part of the hour that has gone by is shaded, and a wrong answer gets a few words on
how to read it. The Learn pages have it too, and a review doesn't. The help switches off by itself once the learner's best round on that lesson has 9 or more right.
In **Options**, *Clock help* can be set to *Always* or *Never* instead.

## Accessibility

[ACCESSIBILITY.md](ACCESSIBILITY.md) says what it does so that everyone can play it (the keyboard, screen
readers, colour, text size, motion, and touch), and what it doesn't do yet.

## Languages

English and French. Each language says times its own way, through words in `lang/<code>.json`: `time.0` for
o'clock and `time.30` for half past, with `{h}` for the hour and `{next}` for the next hour (for languages
that count half hours towards the next hour). See the notes in `lang/en.json`.

## Working on it

```bash
pip install git+https://github.com/togetherings-org/edugame-kit
edugame preview .                     # play it on the kit's test page
node tests/times_test.js              # times, rounds, hands, and the words for every time
node tests/lessons_test.js            # the Learn pages, quizzes, and reviews: every kind of question, in each language
python tools/pictures.py --check      # every lesson has its picture, and it's up to date
python -m tests.e2e_browser           # plays the lessons in Chromium (needs Playwright; --only lessons for the Learn pages, quizzes, and reviews)
edugame screens .                     # opens the game at any screen (--check opens every one, at every size)
edugame build . -o dist               # a zip for each lesson (edugame build . --package hours: just one)
edugame kolibri-test .                # plays it in a real Kolibri (needs pip install kolibri playwright)
```

| File | What it is |
|---|---|
| `times.js` | the lessons with a clock with hands: their questions, answers to choose from, and where the hands point (no drawing) |
| `clock.js` | the clock face: an SVG drawing, dragging, and the arrow keys |
| `lessons.js` | the lessons without a clock with hands: their Learn pages, tasks, and quizzes (no drawing) |
| `analog.js` | the same for lessons 5 to 11 and Review II |
| `analog-figures.js` | their drawings: a clock to look at or move, and Roman numerals |
| `using-time.js` | the same for lessons 12 to 16 and Review III |
| `using-time-figures.js` | their drawings: timetables, a map of the world, and more |
| `figures.js` | the first unit's drawings: an hourglass, a candle, a sundial, digital clocks, and a day |
| `tasks.js`, `learn.js` | one task on the screen, and the Learn pages |
| `game.js` | a round, and the results |
| `scene.js` | the sky, the sun, and the hills behind the first unit, and the candle |
| `style.css` | how all of it looks, in each unit and both themes |
| `look/`, `fonts/` | the name without the watch, the mantel clock, and the moon (drawn by `tools/pictures.py`), and the font for titles |
| `menu.html`, `menu/` | the website's menu: the three units, and each unit's lessons (`menu/units.js`, `menu/look.css`; never in a zip) |
| `lang/` | every word the game shows |
| `tests/screens.js` | the list of screens for the [screens page](https://faya.games/wick/screens/) (never in a zip) |
| `changes/` | what's new since the last release, a file for each change |
| `art/rooster/` | the rooster, with five faces: `smiling`, `surprised`, `excited`, `confused`, and `winking` (`edugame.json`'s `look` says which face is for what) |
| `icon.svg` | the icon: a pocket watch just before sunrise |
| `art/wide.svg` | the wide (16:9) picture for Kolibri, with the name (`icon_wide` in `edugame.json`) |
| `art/wide/` | each lesson's wide picture ([docs/PICTURES.md](docs/PICTURES.md)) |
| `tools/pictures.py`, `tools/look_pictures.py` | draw the lessons' pictures, and the game's own |
| `art/mantel-clock.svg` | a mantel clock with a face, for other uses (the game's own is `look/mantel.svg`) |

The rooster's faces are all the same size and in the same place, so one can be swapped for another. The smiling face was
made with Google's Gemini for Wick Clocks, then redrawn as shapes; the other faces were made from it.

The titles are in [Caprasimo](https://github.com/docrepair-fonts/caprasimo-fonts), © 2023 The Caprasimo Project Authors, cut to the letters the
game needs (`fonts/`), and the words in [Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/), from Edugame Kit. Both are under the
SIL Open Font License 1.1. In the pictures, the letters are shapes, so they need no font. The name was drawn from Caprasimo, and the clocks' Roman
numerals from Gloock, both under the [SIL Open Font License 1.1](https://openfontlicense.org). The flame is the Togetherings one.
The globe's and the map's coastlines are from [Natural Earth](https://www.naturalearthdata.com) (public domain).

On GitHub, the **Build** workflow checks, builds and plays the game (in a real Kolibri and on the Edugame Hub
games page) on every pull request and every change to `main`, and attaches the zip to each release. A pull request
that changes only documents skips the slow checks. The **GitHub Pages** workflow publishes the web page from `main`.

---

A resource in [Faya Games](https://faya.games/), a project by [Togetherings](https://github.com/togetherings-org).

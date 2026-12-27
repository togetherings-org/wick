# <img src="icon.svg" alt="" width="32" height="32"> Wick Clocks

Learn how we measure time, and read digital clocks and clocks with hands, one step at a time.

**[Play it](https://faya.games/wick/)** · [Download Wick Clocks](https://github.com/togetherings-org/wick/releases/latest) · [What's next](https://faya.games/plans/#wick)

Wick stands for Workshops in Clock Knowledge (it was called WICK until version 0.1.1).

A game that teaches how to tell the time, made with
[Edugame Kit](https://github.com/togetherings-org/edugame-kit). It's a Scored Game: each lesson is a zip of its own
(a package), and each zip works in Kolibri (with Edugame Hub scoreboards), in Moodle and other SCORM 1.2 learning
systems, and unzipped on RACHEL. The website opens on a menu of the lessons.

## How it plays

The lessons are in units (issue #26 has the whole plan). **Lessons 1 to 4** teach what time is and how digital clocks
show it. Each has a few short **Learn** pages, with something to look at or move and tasks to try right there, then a
**quiz** of 10 new questions. The **review** at the end of the unit is a quiz on all four.

| Lesson | Board | What it teaches |
|---|---|---|
| 1. How we measure time | `measuring-time` | sundials, candles, and hourglasses, then seconds, minutes, and hours |
| 2. Digital clocks | `digital-clocks` | hours and minutes, saying a time, what comes next, and setting a clock |
| 3. The 24-hour clock | `24-hour-clock` | one day, from 00:00 to 23:59 |
| 4. a.m. and p.m. | `am-and-pm` | the day in two halves, 12 and 24 hours, and noon and midnight |
| ★ Review I: introduction to time | `review-1` | all four |

**Lessons 5 to 9** use a clock with hands. Each is a round of 10 questions that take turns:

- **Read the clock:** choose the time the clock shows, from four answers. The wrong answers are the mix-ups
  learners really make, such as reading the long hand as the hour, or the next hour for half past.
- **Set the clock:** move the hands to a time. Drag either hand, or tap the face (near the edge for the long hand,
  near the middle for the short one). With a keyboard, press M or H to take a hand and turn it with the arrow
  keys, then press Enter. The hands move together, as on a real clock: turning the long hand past 12 moves the
  short hand on. They move in the lesson's steps: five minutes, quarters in lesson 7, and single minutes in lesson 9
  (where Page Up and Page Down move five minutes at a time).

**Lessons 10 to 14** use time, and work like lessons 1 to 4, with Learn pages and a quiz:

| Lesson | Board | What it teaches |
|---|---|---|
| 10. How long? | `elapsed-time` | how long from one time to another, and what time it will be later |
| 11. Timetables | `timetables` | the next bus, how long to wait, stops and buses, and which lesson is on |
| 12. Planning backwards | `planning-backwards` | from when you must be there back to when to leave |
| 13. Time around the world | `time-zones` | day and night, time zones, UTC, and when the day is different |
| 14. Clock changes | `clock-changes` | daylight saving time and standard time, and what a change does |
| ★ Review III: using time | `review-3` | all five |

Get 8 of 10 right to pass a lesson. Each lesson has its own scoreboard, kept by most right answers, then the fastest
time, and a total scoreboard counts the lessons passed.

| Lesson | Board | Times |
|---|---|---|
| 5. O'clock | `hours` | 1 o'clock to 12 o'clock |
| 6. Half past | `half-hours` | half past, with some o'clock times mixed in |
| 7. Quarter past and quarter to | `quarter-hours` | quarter past and quarter to, with o'clock and half past |
| 8. Five-minute steps | `five-minutes` | five past, twenty to, and the rest, with the quarters and halves |
| 9. Any minute | `any-minute` | any minute (23 minutes past 4, 23 minutes to 5), with some five-minute times |

### Clock help

While a lesson with a clock is new, the clock helps: the short hand is blue and the long hand orange, the minutes (00, 05, 10
...) are round the edge, the part of the hour that has gone by is shaded, and a wrong answer gets a few words on
how to read it. The help switches off by itself once the learner's best round on that lesson has 9 or more right.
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
node tests/lessons_test.js            # the lessons with Learn pages: every kind of question, in each language
python tools/pictures.py --check      # every lesson has its picture, and it's up to date
python -m tests.e2e_browser           # plays the lessons in Chromium (needs Playwright; --only lessons for those)
edugame build . -o dist               # a zip for each lesson (edugame build . --package hours: just one)
edugame kolibri-test .                # plays it in a real Kolibri (needs pip install kolibri playwright)
```

| File | What it is |
|---|---|
| `times.js` | the lessons with a clock with hands: their questions, answers to choose from, and where the hands point (no drawing) |
| `clock.js` | the clock face: an SVG drawing, dragging, and the arrow keys |
| `lessons.js` | the lessons without a clock with hands: their Learn pages, tasks, and quizzes (no drawing) |
| `using-time.js` | the third unit's lessons, added to `lessons.js` |
| `figures.js` | their drawings: an hourglass, a candle, a sundial, digital clocks, and a day |
| `using-time-figures.js` | the third unit's drawings: timetables, a world map, and more |
| `tasks.js`, `learn.js`, `learn.css` | one task on the screen, the Learn pages, and how they look |
| `game.js` | the list of lessons, a round, and the results |
| `menu.html`, `menu/` | the website's menu of lessons (made by `edugame menu`; never in a zip) |
| `lang/` | every word the game shows |
| `art/rooster/` | the rooster, with five faces: `smiling`, `surprised`, `excited`, `confused`, and `winking` (not in the game yet) |
| `icon.svg` | the icon: a pocket watch just before sunrise |
| `art/wide.svg` | the wide (16:9) picture for Kolibri, with the name (`icon_wide` in `edugame.json`) |
| `art/wide/`, `art/planned/` | each lesson's wide picture, and those for lessons that aren't made yet ([docs/PICTURES.md](docs/PICTURES.md)) |
| `tools/pictures.py` | draws the lessons' pictures |
| `art/mantel-clock.svg` | a mantel clock (not in the game yet) |

The rooster's faces are all the same size and in the same place, so one can be swapped for another. The smiling face was
made with Google's Gemini for Wick Clocks, then redrawn as shapes; the other faces were made from it.

In the pictures, the letters are shapes, so they need no font. The name was drawn from Caprasimo, and the clocks' Roman
numerals from Gloock, both under the [SIL Open Font License 1.1](https://openfontlicense.org). The flame is the Togetherings one.
The globe's coastlines are from [Natural Earth](https://www.naturalearthdata.com) (public domain).

On GitHub, the **Build** workflow checks, builds and plays the game (in a real Kolibri and on the Edugame Hub
games page) on every pull request and every change to `main`, and attaches the zip to each release. A pull request
that changes only documents skips the slow checks. The **GitHub Pages** workflow publishes the web page from `main`.

---

A resource in [Faya Games](https://faya.games/), a project by [Togetherings](https://github.com/togetherings-org).

# Changelog

## 0.2.0

- **Each level is its own package**, like Lit Typing's lessons and Flame Music's: o'clock (`hours`) and half past
  (`half-hours`) each have a zip of their own, so each is its own resource in Kolibri, and each new level adds one.
  A level's zip plays only that level. The game's id and the level ids (its scoreboards) don't change, so results on
  the website and Edugame Hub's scoreboards stay together. In Kolibri, the two levels are two new resources: a
  channel that had the old single zip adds them in its place, and results kept in the old resource stay there.
- **The website opens on a menu of the levels** (Edugame Kit's menu page), each level at its own page, with the
  header's link back to the menu, "Next level" going to the next level's page, Download and the kit's footer. A
  level's page is done once passed.
- **Edugame Kit 0.7.0:** the icon beside the name in the header, and How to play (?) in place of the list of keys.
- **Levels 3 to 6** (#13, #14, #15, #16), each its own package and scoreboard:
  - **3. Quarter past and quarter to** (`quarter-hours`): the hands snap to quarters while setting the clock.
  - **4. Five-minute steps** (`five-minutes`): five past, twenty to, and the rest, counting in fives round the edge.
  - **5. Any minute** (`any-minute`): the hands move one minute at a time (Page Up and Page Down move five), and a
    minute between the fives is said from parts ("23 minutes past 4", "5 heures moins 23"), not 60 separate words.
  - **6. How long?** (`elapsed-time`): how long from the time on the clock to a time in words (choose from four
    lengths of time), and what time it will be a length of time later (set the clock), from 10 minutes to an hour
    and a half.

  Each level's wrong answers are the mix-ups learners make (past and to, the hour the short hand is nearest, a five
  out), and clock help explains each kind of time, counting small marks or counting on to the next o'clock. Screen
  readers hear where the long hand is between two numbers in small marks, never the time. Levels 1 and 2 ask exactly
  the same questions as before.
- **Text size:** the clock grows with the Text size option (Larger, Largest), so its numbers do too; on a phone it
  still fits the screen. The numbers are sized in the clock's own units, no longer in pixels. (#10)
- The website moved to **faya.games** (it was faya.togetherings.org, which still leads there), so links to it changed.
- **Edugame Kit 0.11.0** (was 0.7.0): each release also gets a ZIM file of the whole game, for Kiwix.
  A release gets one zip for all the levels, and one for each language, in place of a zip for each level.
- The README starts with the icon beside the name, and links to what's next.
- **A rooster for Wick Clocks**, as SVGs with five faces (`art/rooster/`): smiling, surprised, excited, confused, and
  winking.
- **New logos:** the icon is a copper pocket watch just before sunrise, and there's a wide picture for Kolibri
  (`art/wide.svg`), with the watch and its chain beside the name. The "i" is a candle marked with lines, as candles once
  were to tell the time, in a copper chamberstick.
- **Four new lessons and a review**, the first unit of the lesson plan (#26), in English and French:
  - **1. How we measure time** (`measuring-time`): long and short, steady things, sundials, candles and hourglasses, and
    seconds, minutes, and hours. Learners can move the sun round a sundial, burn a candle down, and try to feel 10 seconds.
  - **2. Digital clocks** (`digital-clocks`): hours and minutes, saying a time, what comes after 59, which comes first,
    and setting a clock.
  - **3. The 24-hour clock** (`24-hour-clock`): a day from 00:00 to 23:59, after 12 comes 13, and the parts of the day.
  - **4. a.m. and p.m.** (`am-and-pm`): the day in two halves, changing between 12 and 24 hours, and noon and midnight. In
    French it teaches "du matin", "de l'après-midi", and "du soir", with AM and PM as clocks show them.
  - **Review I: introduction to time** (`review-1`): ten questions from all four, and what to look at again.

  Each lesson has short **Learn** pages with something to look at or move, and a few tasks to try right there. They aren't
  scored, a wrong answer can be tried again, and **Show me** gives the answer. Then comes a **quiz** of ten new questions, and
  8 right passes the lesson. The page a learner reached is kept.
- **Learn pages for lessons 5 to 9** (#22, #26), in English and French: 23 short pages on reading a clock with hands, each with a
  clock to move or watch and two or three tasks to try, then the same quiz as before.
- **Two new lessons and a review** finish the unit on analog clocks:
  - **10. Seconds** (`seconds`): a third, thin hand, what comes after 59 seconds, reading all three hands, and setting the seconds.
  - **11. Roman numerals** (`roman-numerals`): how the numbers work, up to 100, and then on a clock, where 4 is often IIII.
  - **Review II: reading analog clocks** (`review-2`): ten questions, two or three of them with Roman numerals.
- **Setting a clock is easier:** dragging the short hand goes from hour to hour, and no longer moves the long hand away from
  where the learner put it.
- **The third unit, Using time** (#26), in English and French, with Learn pages, practice, and a quiz in each lesson:
  - **12. How long?** (`elapsed-time`) now teaches before it asks: counting round the clock, stopping at the o'clock, whole
    hours first, what time it will be, and from one digital time to another. Its quiz asks about digital times too, and some
    clocks have Roman numerals. Results from before are kept.
  - **13. Timetables** (`timetables`): reading one, the next bus, how long to wait, stops and buses, and a school timetable.
  - **14. Planning backwards** (`planning-backwards`): starting from the end, going back past the o'clock, adding up what's to
    be done, leaving time to spare, and the last bus that gets you there.
  - **15. Time around the world** (`time-zones`): day and night on a map learners can move, time zones, working out the time
    somewhere else, UTC, and when it's already tomorrow.
  - **16. Clock changes** (`clock-changes`): why some places move their clocks for summer, forward and back, where it's done,
    how the time between two places changes, and the shorter and the longer night.
  - **Review III: using time** (`review-3`): ten questions from all five.
- **The six levels are now lessons 5 to 9 and 12,** in units called Reading analog clocks and Using time, and the game says
  "lesson" where it said "level". Their ids, and so everyone's results, stay the same.
- **A new look for the whole game**, on Edugame Kit's bold look, in light and dark themes and on phones. Each unit has a place of its own:
  - **Introduction to time is outdoors.** The Learn pages are just before sunrise, and a quiz is one day: the sun rises at the first
    question, crosses the sky, and sets at the last one. The results are at night.
  - **Reading analog clocks is a clock shelf**, with the lessons' clocks in mantel clocks.
  - **Using time is a clock's enamel face.** On its menu, the lessons are round a big clock, and the short hand points to the one you're at.
  - **A candle burns down one band for each question**, in every quiz.
  - **The rooster** is there, all white now, with a face for each answer, and says "Right!" or "Not quite."
  - **The clocks** have copper rims, enamel faces, and hands shaped like arrows, and sit beside the question instead of between it and its answers.
  - Titles are in Caprasimo, like the name, and everything else is in Atkinson Hyperlegible Next, made for people with low vision.
- **The website's menu** starts with the three units, each with an hourglass that shows how much of it is done, and each unit has a page of its own.
- **No page to start from:** a lesson opens on its first Learn page, and a review on its first question. In Kolibri, Back in a quiz goes to the Learn pages.
- **Lesson numbers are gone from the game** (Kolibri's wide pictures keep them), and "look again" after a review names the lessons.
- **One style sheet** (`style.css`) in place of four.
- A spreadsheet for translators (`docs/translations/`). French is marked as a draft until a fluent speaker has checked it.
- **Edugame Kit 0.11.1** (was 0.11.0).
- **A wide picture for each lesson**, for Kolibri (`art/wide/`), with its number in the lesson plan (#26). Each unit runs from sunrise to night. `tools/pictures.py` draws them all (docs/PICTURES.md).

## 0.1.1

- **WICK is now Wick Clocks** (togetherings-org/plans#19), "Horloges Wick" in French, the same names as Edugame
  Kit's. About says that Wick stands for Workshops in Clock Knowledge. Ids, saves, scoreboards, the repository, and
  download file names don't change, so nobody's progress is lost.
- **The icon** now sits on an orange rounded square (Edugame Kit's docs/ICONS.md), so it shows on dark pages too; the flame is amber.
- Checks on Edugame Kit 0.4.0: they run once per pull request (not twice), a newer push stops the older run, a pull
  request that changes only documents skips the slow checks, and the game is also played on the Edugame Hub
  games page. The browser test uses the kit's `edugame.testing`.
- The README starts with links to play the game and to download it.
- Words players see: the writing style is noted at the top of `lang/en.json`.
- Edugame Kit 0.5.1: the header's symbol buttons, the About panel (with new `about` words in English and French)
  and the text size choice in Options. The text grows with it (sizes in `rem`).
- Colours that are easier to see: the level and answer buttons have darker edges, the "Passed" badge and the green
  "right" text use darker green in the light theme, and badges in the dark theme have dark text.
- The README links to "Download WICK", and the zip has the LICENSE file.
- Edugame Kit 0.6.5 (was 0.5.1): the list of keys and About leave the page when they close. Kolibri Games is now
  Edugame Hub: the links and names say so, and the games page check works again. The repositories moved to
  `togetherings-org`, and the sites to faya.togetherings.org.
- Edugame Kit 0.6.6 (its games page check now opens the game a second time for real). ACCESSIBILITY.md says what WICK does so that everyone can play it, and its known gaps. For the website: a `catalogue` section in edugame.json (a lesson) and a `subtitle` word.
- Edugame Kit 0.6.7 (was 0.6.6): each zip has a picture of the icon for RACHEL's home page, the website has a tab
  icon and an icon for phones' home screens, and each release has the icon's sizes in `<game>-<version>-icons.zip` (with a
  wide picture for Kolibri Studio). The Faya Games website now builds again by itself when the game's site is published
  (`secrets: inherit` in `pages.yml`).

## 0.1.0

- The first two levels: o'clock, and half past (with o'clock times mixed in). Each round is 10 questions that
  take turns to read the clock (choose from four answers) and set it (drag the hands, or use the keys).
- Clock help (coloured hands, minutes round the edge, the part of the hour gone by, and a few words after a
  wrong answer) until the learner knows the level, or as chosen in Options.
- A scoreboard per level and a total, in English and French.

# Accessibility

What Wick Clocks does so that everyone can play it, and what it doesn't do yet. If something stops you from playing,
please [open an issue](../../issues/new/choose) and say what you use (a keyboard, a screen reader, a phone ...):
we'd like to fix it.

## From Edugame Kit

- **Light, dark, and automatic themes**, and **text size** (Normal, Larger, and Largest), in Options (⚙).
- **High contrast** on the header and panels: text 4.5:1 against its background, and 3:1 for the edges of things to
  press, in both themes.
- **How to play** (?, or the `?` key): the game's keys, and on the website's menu, the menu's own (the arrow
  keys, Home and End).
- **Screen reader names** for the header's buttons, in the player's language, and panels that keep the keyboard
  inside while they're open (Escape closes them).
- **The player's language**, chosen in Options.

## What Wick Clocks does

- **Keyboard:** the clock's hands move with the arrow keys as well as by dragging (on the any-minute level, Page Up and Page Down move the long hand five minutes at a time), the answer buttons with the arrow keys and Enter, and the keys are in the list of keys.
- **Screen readers:** the clock says where its hands point (the numbers, or how many small marks past a number on the
  any-minute level), never the time itself, which is the learner's to read; each hand is a slider with its value in
  words, and right and wrong answers are read out (`EduGame.say`).
- **New questions are read out by themselves, once:** the keyboard moves to the question, and what it's about and what its picture shows
  are read after it (never the answer). On a clock's hand, the screen reader's "where am I" key (NVDA+Tab, or Insert+Tab in JAWS) reads the
  question again, and each set of answers has the question as its name.
- **Colour:** nothing is told apart by colour alone. The short hand is thicker, with a wide arrow, and the legend shows both shapes; the right answer's
  hands are dashed; right and wrong have ✓ and ✗, and words. Checked on the screens page (Edugame Kit's docs/SCREENS.md) as someone who doesn't see
  red, green, blue, or any colour sees it.
- **Clocks in the Learn pages:** their hands move with the arrow keys too, and the time under a clock is read out once the hand
  rests. In a task, H, M, and S take a hand. A clock with Roman numerals is described with them ("points to IX"), since reading
  them is the learner's job.
- **Learn pages and quizzes:** everything works with Tab, Enter, and the arrow keys, and 1 to 4
  choose an answer. A new page or question moves the keyboard to its title or question. Every drawing has a description (timetables are real tables,
  with headings, and the map says which cities are light and which are dark), and
  the sliders say in words what they show. A digital clock's description says its time, since reading its digits aloud is what
  a sighted learner does too. Right and wrong answers have words, a border, and a line through, not only a colour.
- **Text size:** text is sized in `rem`, and the clock itself grows with the Text size option (on screens wide enough
  for it), so its numbers grow with it.
- **Motion:** in the first unit's quizzes, the sun, the sky, and the hills glide on for 1.5 seconds after Next, and the candle burns down a band
  in every quiz. The next question is there at once, and nothing waits for them. When the device asks for less motion, they change at once instead, and the
  short hand on the third unit's menu jumps. Nothing else moves by itself: the drawings change only when the learner moves something or presses a button. In the lesson on
  seconds, "Let it run" moves the thin hand once a second, and the same button stops it.
- **Time:** there's no time limit. Feeling 10 seconds is only something to try: it isn't scored, and it can be skipped.
- **Touch:** the hands can be dragged with a finger.
- **Pictures are never the only sign:** the candle has "Question 3 of 10" beside it, an hourglass "3 of 8 done", and a finished lesson its badge and its
  best result. The short hand is wider and shorter than the long one, so the two can be told apart without their colours. The rooster, the sky, and the
  candle are decoration, which screen readers pass over: they read the same words from the page.
- **Fonts:** everything to read is in Atkinson Hyperlegible Next. The title font is only for titles, the time under a clock, and the numbers on the clocks.

## Known gaps

- None known yet.

## Not checked yet

- **With a real screen reader:** whether the questions sound right, and in the right order, in NVDA, JAWS, VoiceOver, or TalkBack. The browser test checks
  what's given to them, not how they say it.

Edugame Kit's [docs/ACCESSIBILITY.md](https://github.com/togetherings-org/edugame-kit/blob/main/docs/ACCESSIBILITY.md)
explains each of these and how to check them.

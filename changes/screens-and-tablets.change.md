- **Edugame Kit 0.12.0** (was 0.11.1). What a change does is now in files in `changes/`, and the next release is kept ready as a draft.
- **The screens page** (`tests/screens.js`) has five lessons, one or more from each unit, from a new player's start to the results. The checks open each of them in
  both themes, both languages, and six sizes.
- **Tablets, and Largest text:** the Learn pages' buttons and a task's picture go onto lines of their own when there's no room beside each other, and the third
  unit's quizzes have the picture above the question on a screen 761 to 1,000 pixels wide. The browser test now opens every Learn page at a tablet's and a computer's
  size too (its widest was a large phone's, since the test page has a column beside the game).
- **Screen readers:** a new question was read twice, and its picture not at all outside the lessons that read and set a clock. The hands have the question as their description.
- **Colour** was checked in four simulations of color blindness: nothing is told apart by color alone (ACCESSIBILITY.md).
- GitHub plays the lessons in Kolibri in four jobs at once.

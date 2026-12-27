# The pictures

Wick Clocks has a square icon (`icon.svg`), a wide logo (`art/wide.svg`), and a wide (16:9) picture for each lesson and
each review. Kolibri shows the wide ones on its cards, and everywhere else uses the square one.

| File | What it is |
|---|---|
| `art/wide/<lesson>.svg` | the picture of a lesson in the game (`"icon_wide"` in `edugame.json`) |
| `art/planned/<name>.svg` | a picture ready for a lesson or review that isn't made yet |
| `look/*.svg` | the game's own pictures: the name without the watch, the mantel clock, and the moon |
| `menu/pictures/*.svg` | the website's menu: each lesson's picture, cut from its wide one, and the units' |

`python tools/pictures.py` draws all of these (the last two rows are in `tools/look_pictures.py`). It only needs Python. **Never edit them by hand:** change
`tools/pictures.py` and run it again. GitHub's checks (`python tools/pictures.py --check`) fail when a picture is missing
or out of date. The icon, the wide logo, the mantel clock, and the rooster are drawn separately.

The wide pictures are never in the game's zips. They're in each release's icons zip, as PNGs to upload to Kolibri Studio.

## When a planned lesson is made

1. Give its package in `edugame.json` the same id as its line in `pictures()` (or change the line to match).
2. Add `"icon_wide": "art/wide/<id>.svg"` to the package.
3. Run `python tools/pictures.py`. It moves the picture out of `art/planned/`.

The numbers come from the order in `pictures()`, which follows the
[lesson plan](https://github.com/togetherings-org/wick/issues/26). **Show the owner** any new or changed picture before it's
merged.

## What goes in them

- **No words but the name**, so one set works in every language.
- **A number** for a lesson, and a star with a Roman numeral for a review, so the two kinds can't be mixed up.
- **Something that shows what the lesson is about,** on the right. Clocks with hands have ordinary numbers, except in the
  lesson on Roman numerals. Shading shows the part of the hour (or minute) gone by, in the size of step the lesson teaches.

## The sky

Each unit runs through one day: its first lesson is at sunrise, its last lesson at sunset, and its review at night.

- **The pictures look north.** The sun rises on the right (east), is over the middle at noon, and sets on the left (west).
  It can move a little so that more of it shows, but never to the wrong side: better hidden than in the wrong place. It's a
  plain disc, without rays.
- **The clock's time roughly matches the sun.**
- **The reviews' moons are in order:** a waxing crescent, a full moon, and a waning crescent, always at the top left of the
  clock. After sunset the sun is down on the left, so the waxing moon is lit on its left. Most charts of the moon are for
  people in the Northern Hemisphere, who look south to see it, so they show it the other way round.

## The globe

The globe looks down on the Atlantic, with its coastlines from [Natural Earth](https://www.naturalearthdata.com) (public
domain). Its clocks are on Colombia (UTC-5 all year) and Poland (UTC+1 in winter), which are six hours apart in winter. It
shows 21 December at 20:00 UTC, so it's 3 p.m. in Colombia and 9 p.m. in Poland, and the night side is worked out from where
the sun is then. In summer the two are seven hours apart, because Poland changes its clocks and Colombia doesn't.

The outlines of the letters and the land are in `tools/shapes.json`. The land is drawn for this one view: another view
needs new outlines.

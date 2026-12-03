# SY2627 Term 3 checkers: decisions and limits (Dec 3, 2026)

What was added, why it looks the way it does, and what is still open. Source of truth for the lesson
content was the day sheets in `geo-course` (generated from geo-textbook `e1c2117`); the class pages
themselves could not be read from the build session.

## Added

| Day (Term 3) | Checker | Build | Test |
|---|---|---|---|
| W1 D1 The moves | `checkers/week1-day1-the-moves.html` | `build_w1d1.js` | `tests/week1-day1-test.js` |
| W2 D1 Translations | `checkers/week2-day1-translations.html` | `build_w2d1.js` | `tests/week2-day1-test.js` |
| W7 D1 Volume of prisms and cylinders | `checkers/week7-day1-prisms-cylinders.html` | `build_w7d1.js` | `tests/week7-day1-test.js` |
| W7 D3 Volume of spheres and composite solids | `checkers/week7-day3-spheres-composite.html` | `build_w7d3.js` | `tests/week7-day3-test.js` |

Also: `terms/sy2627-term3.html` (from `build_hub.js`), the index now lists Term 3 (current), Term 2 (past),
Historical. `tests/verify_term3_math.py` recomputes every number in the four checkers in Python.
`js/tool-drag.js` gained an optional `noun` on the model tool ("Drag a move…", "Drag a rule…"); the default
is still "a model", so older checkers are unchanged (their rebuilt pages are byte-identical).

## Decisions

- **Paper format for all four.** Work shell (parchment on the left, question on the right, f button),
  label-the-sketch and drag-the-model steps, coarse first with the ladder on a miss, one relation per work line,
  each letter and its values in one ink. Same guards as Week 7 Term 2 (traps outside the pass band, no repeated
  printed answers, no "subtract"/"divide").
- **Filenames use day numbers** (`week7-day1-…`) so they never collide with Term 2's `week7-lesson1-…`, which is
  still the W7 D2 checker.
- **W2 D1 follows the Week 3+ Plan numbering** (1, 3, 4 sketch; 2 rule; 5 substitute; 6a x′ | 6b y′ side by
  side), not the old Week 2 "formula group" flow: a translations-only day has no group to choose. The sketch is
  the slide drawn across-then-up/down, so labelling a and b teaches the signs. A-4 (a triangle) stacks one block
  per vertex; three columns were too narrow on the paper.
- **W7 D1 and D3 answer to the nearest hundredth** because the Term 3 class pages ask for hundredths (pass band
  0.01 of the exact value; whole numbers exact). Term 2 used tenths after Nick's Nov 16 "we never wanted
  hundredths". If tenths are wanted again, change `TOL` and `f2` in both builds.
- **Undo moves are named "change sides, flip"** (and "change sides, change signs") in the work notes and
  ladders, matching the Week 1 moves, instead of Term 2's "× 1/P".
- **Composites are typed in one go** (the whole line in the calculator, π key), no part volumes on the side.
  Two heights are h₁ (cylinder) and h₂ (cone). The check line puts 3 in for π and says whether that lands a
  little under or a little over (over when a hole is taken away).
- **Numbers avoided on purpose:** r = 2 with a cylinder (πr²h = 2πrh, so the label slip would pass) and r = 4
  with a ball (πr³ = 4πr²). The builds throw if a slip lands on its answer.

## Open / for Nick

- **W1 D1 has no handout or class page yet.** Its 8 one-move problems, the "Read it" step and all wording are
  new. Review before Monday Dec 7.
- **Term name.** "SY2627 Term 3" is assumed; change `TERM3.name`/`id` in `build_hub.js` if it is wrong.
- **W7 D2** still uses Term 2's `week7-lesson1-volume` (solve for h or r). It has no cone-from-slant-height
  problem, which is the D2 class page's first I Do.
- **Day sheets** for W2 D1, W7 D1 and W7 D3 still say "Self-check: none": geo-textbook
  `tools_geo/outline.py` has to name the new files, then `geo-course/tools/daysheets.py` regenerates them.
- **Phone layout (existing kit behavior):** the round f button can sit over the last line of the question pane.

## Later the same day: Hudson rebuilt, old checkers converted

- **Hudson project checker** (`hudson-project.html`, same file and hub link) now follows the letter-size
  choose-your-path booklet (geo-course `intake/w5`, gen_book.py seed 1549), not the retired Q1–Q6 packet. One
  problem per computation, numbered by booklet section: §38 A, §3 B, §12 C, §37 D, §29 E, §4 F, §26 G, then the
  side trips §30, §40, §41, §27. Answer bands and error messages are the booklet's; C and E accept any speed
  from 310 to 350 ft/s and the paper shows all three. Build: `build_hudson.js`; test: `tests/hudson-project-test.js`.
  The retired page is kept as `data/hudson-project-q1q6-retired.html`, a fixture for `tests/split-test.js`
  (the split shell's surface tools are still used by Week 4).
- **Kit 1.6.1:** the numeric tool reads thousands commas (23,760). Version checks in tests accept 1.6.x.
- **Converted to the paper format** (problems, answers, traps and messages unchanged, frozen in `data/`):
  Week 1 Lessons 2 and 3 (`build_w1l2.js`, `build_w1l3.js`). The rule moved from a ladder rung to a drag onto
  the paper. Weeks 2–7 are next, in course order.

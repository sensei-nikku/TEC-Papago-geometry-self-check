# Handoff: converting the remaining checkers to the paper format (Dec 3, 2026)

Nick asked for every Term 3 checker in the paper format (suggested work on parchment on the left, the question
on the right, the f button, drag the model and the labels). This is where that stands and how to finish it.

## Status

| Checker | Term 3 day | State |
|---|---|---|
| week1-day1-the-moves, week2-day1-translations, week7-day1-prisms-cylinders, week7-day3-spheres-composite | W1 D1, W2 D1, W7 D1, W7 D3 | built new in the paper format |
| week1-lesson2-probability, week1-lesson3-rules | W1 D2, D3 | **converted** (merged, PR #11) |
| hudson-project | W5 D2–D3 | **rebuilt** to match the choose-your-path booklet (merged, PR #12) |
| week2-lesson1-translate-reflect, week2-lesson2-rotate-symmetry | W2 D2, D3 | **converted** (branch term3-week2-paper) |
| week3-lesson1-dilations | W3 D1 | to do |
| week3-lesson2-similar-figures | W3 D2 | to do |
| week3-lesson3-special-right | W3 D3 | to do |
| week4-lesson1-trig-sides, week4-lesson2-inverse-angles, week4-lesson3-elevation-depression | W4 D1–D3 | to do |
| hudson-pretest | W5 | to do (stack layout; uses the orientation picker and labeller) |
| week6-lesson1-par-perp, week6-lesson2-distance-partition, week6-lesson3-circle | W6 D1–D3 | to do |
| unit4-day1-area | W6 review | to do (stack layout; fig-area, tool-solve, tool-explain) |
| week7-lesson1-volume | W7 D2 | to do (also: Term 3's W7 D2 class page starts with a cone from its slant height; this checker has none) |

## The method (what the done ones do)

1. **Freeze the data first.** Read the problem array out of the current page into `data/<page>.json` with its
   tool list and any page `<style>` (the snippet is in the Week 1 and 2 commits). Problems, answers, traps and
   messages stay exactly as they were; the conversion only changes the format.
2. **Rewrite `build_wXlY.js` as the converter** (the old generator stays in git history). Running an old
   generator would put the split page back, so overwrite it. It reads `data/`, then:
   - moves the rule / formula / ratio choice (usually the "Plan 4" or "Which rule?" rung) to a **drag onto the
     paper** as the first step. Every card needs its own why: the right card says why it fits; a wrong card says
     what it is and why it does not fit here.
   - where there is a figure, adds a **label-the-sketch** step (drag labels onto zones, decoys doubled up where
     orientation matters). For trig this replaces the orientation picker and labeller: label opp, adj and hyp
     from the marked angle.
   - writes the **paper**: the lines a person writes, gated on the steps and rungs (`at:[step]`, `at:[step, rung]`),
     hanging = signs (one relation per line), a letter and its values in one ink, the answer boxed, a short check.
     Use Nick's moves for solving: change sides, change signs; change sides, flip. Define letters with `:=`.
   - **guards** at build time: every gate points at a real step or rung; one relation per line; every frozen answer
     is recomputed from the problem (see `paper_transform.js` and `build_w1l3.js`).
3. **Rewrite the test** for the new layout (drag first, then the frozen steps; the ladder loses the rung that became
   the drag). Carry over every trap assertion from the old test.
4. **Look at every problem** with `tools/shoot.py` (Playwright with Chrome): long `h` lines widen the left column and
   push the paper off the edge; wrap them or shorten them. Boxes around fractions need `display:inline-block`.
5. **Ship a branch per week**, and give Nick the pull-request link.

## Tools

- `tools/dump-checker.js` prints a page's problems, steps, answers, traps and ladders.
- `tools/shoot.py <page> <outdir> <script.json>` screenshots a page in states; each entry runs JS, then shoots.
  The Week 7 and Week 2 sessions used helpers like `D(text, zone)` (drop a card by its text), `E(pid, code, value)`
  and `C(pid, code, option)`, defined in the first entry.
- `paper_transform.js` has the Week 2 transformation rules (maps-to lines, their images and how the substitution is
  written) and a generic `page()`.

## Kit notes

- Engine 1.6.1: the numeric tool reads thousands commas. Tests check `1.6.x`.
- The model drag tool takes `noun` ("a rule", "a ratio", "a formula", "a move") for its hint line.
- `data/hudson-project-q1q6-retired.html` is a frozen split-layout page kept only so `tests/split-test.js` still
  covers the surface tools (orientation picker, labeller, iff chain). When Week 4 and the pre-test are converted
  and nothing uses those tools, that fixture and those tests can retire with them.

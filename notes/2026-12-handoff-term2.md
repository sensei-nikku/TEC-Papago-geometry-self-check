# Handoff: Term 3 runs Term 2's lessons (Dec 3, 2026)

Nick is going on leave; Jim teaches from Monday, Dec 7. Nick: teach Term 2 as printed, cleaned up, not the
Dec 1 next-term plan. The course source is `geo-course` (branch `handoff-setup`), where every lesson day has a
handout, slides, a facilitator guide and a sub plan made from one `day.json`.

## Changed here

- `build_hub.js`: the Term 3 page lists Term 2's lessons by class day (D1-D4). The four Dec 1 plan checkers
  (`week1-day1-the-moves`, `week2-day1-translations`, `week7-day1-prisms-cylinders`,
  `week7-day3-spheres-composite`) stay in `checkers/` but no term page links them. Their tests now check that.
- Week 1 checkers aligned with the rebuilt Week 1 handouts (6-step Plan: 1 read, 2 rule, 3 name the unknown,
  4 facts, 5 substitute or solve, 6 answer): paper step numbers, the drag step's label (Step 2), and the f card
  (the handout's Plan with its SG tags). Lesson 3 says "multiply by the reciprocal", the handout's words, in
  place of "change sides, flip". Problems, answers, traps and hashes unchanged.
- All tests pass (`for t in tests/*.js; do node $t; done`).

## Open

- Weeks 2-7 checkers get the same alignment as each week's handouts are cleaned up.

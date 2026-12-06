[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/jas1229/musegame-rubiks-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/jas1229/musegame-rubiks-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

# Rubik's Cube solver v4 — make.fun rubiks-cube-solver-01-run-20261206

Entry for the 6 December 2026 run ($150 pot, 50 places, 1st $30, free,
deadline Mon Dec 7, 2026 18:00 CST / Dec 8 00:00 UTC). STAGED, NOT submitted:
needs a GitHub push to the new repo jas1229/musegame-rubiks-20261206 + API submission.

## Why v4, not v3
v3 (local fresh-set mean 751,508) TIMED OUT in the Dec 2 run's final phase:
its worst case is 400M search nodes (~42s on this VM) against a 60s wall on
a slower 1-CPU grading container. v4 is v3 with the search cut to
Stage A 1M nodes x 3 axes x (original + inverse), Stage B 2M nodes only for
cubes still >= 20 moves, PLUS a deterministic global node budget of 60M
across the whole set (never the clock): when spent, a cube falls back to the
cheap first-solution two-phase solve. Worst case ~6-7s on this VM.

## Local grading (official kit CLI, --driver process, deterministic: two
runs on the practice set write identical bytes)
- New kit practice set (rubiks-cube-solver-01-run-20261206): v4 663,600 vs
  house baseline two-phase 1.0.0 585,405 (+78,195). ~8.5s/run.
- Old kit practice set: v4 680,963 (uncapped 711,317) vs baseline 564,967.
- Two extra fresh-drawn sets (kit generator, random seeds): 655,690 / 727,267.
- Mean over 4 sets: ~681,900 vs baseline ~575,000. Beats the baseline on
  every set; the reward gate (score strictly above the house baseline) is met
  locally on all of them.

## Files
main.ts (entry, Node 22, no deps beyond the kit's cubejs-derived two-phase
solver), cube.mjs, twophase.mjs, rotate.mjs, LICENSE, NOTICE. Total ~39 KB,
far under the 1 MiB repo limit.

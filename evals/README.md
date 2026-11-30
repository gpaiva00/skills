# Evals: simplified response style

These scripts measure whether a block of instructions (CLAUDE.md / AGENTS.md style) makes agent replies shorter and easier to read without losing content.

## What they measure

- **Formatting a reader sees:** words, sentences over 20 words, bold spans, headers, list items, table rows, em-dashes.
- **Language habits:** gerund use and vague modals, plus closing offers ("let me know", "se quiser").
- **Quality:** a blind pairwise judge (both orders) compares a variant with the baseline on correctness, clarity, and length.

## Layout

```
prompts/{pt,en}/pNN.txt        Questions, one per file
conditions/{pt,en}/*.md        Instruction blocks. An empty file means no block (baseline)
scripts/run.sh                 Generate one reply:  run.sh LANG COND IDX RUN
scripts/judge.sh               Blind judge:         judge.sh LANG COND IDX ORDER
scripts/run_pi.sh              Same as run.sh, with `pi` and the block as a REAL CLAUDE.md
scripts/judge_pi.sh            Same as judge.sh, with `pi` (use a judge from another model family)
scripts/skill_pi.py            Checks the `prompt` skill on 4 requests with `pi`
fixtures/project/              Small project for the skill test
scripts/score.py               Formatting metrics:  python3 -I scripts/score.py LANG [OUTDIR]
scripts/agg.py                 Judge summary:       python3 -I scripts/agg.py LANG [OUTDIR]
results/                       JSON results of the last run
samples/                       Raw replies of the baseline and the chosen variant
RESULTS.md                     Findings
```

## Reproduce

Requires the `claude` CLI. Run from this folder.

```bash
for i in 01 02 03 04 05 06 07 08 09 10 11 12; do
  scripts/run.sh pt A_base $i 1
  scripts/run.sh pt F_adaptive $i 1
done
for i in 01 02 03 04 05 06 07 08 09 10 11 12; do
  for o in 1 2; do scripts/judge.sh pt F_adaptive $i $o; done
done
python3 -I scripts/score.py pt
python3 -I scripts/agg.py pt
```

Replace `pt` with `en` for the English block. Raw replies go to `out/`, which Git ignores.

## Run with pi (real CLAUDE.md)

```bash
npm i -g @earendil-works/pi-coding-agent
export OPENCODE_API_KEY=...    # or configure another pi provider
scripts/run_pi.sh pt F_adaptive 01 1
scripts/judge_pi.sh pt F_adaptive 01 1     # needs A_base__p01__r1.md in out/pt-pi first
python3 -I scripts/score.py pt pt-pi
python3 -I scripts/agg.py pt pt-pi
python3 -I scripts/skill_pi.py             # skill check
```

OpenCode Go needs a `pi` build that sends the `x-opencode-session` header. `pi` 0.73.1 does not, and 1.7.0 does.

## Method notes

- The block enters through `--append-system-prompt`. In headless mode, a `CLAUDE.md` in the working directory was **not** loaded in the test container, so a file-based test would measure noise. Check this on your machine before you trust a `CLAUDE.md` test.
- Always pass `< /dev/null` to `claude -p` inside loops. Otherwise it reads the loop's stdin.
- The judge is the same model family as the replies. Use the formatting numbers as the main measure and the judge as a quality check.

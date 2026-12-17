# Diagnosis report: <short title>

Fill every section. Redact secrets first: write `<REDACTED>` in their place and quote only the lines that carry signal. No code in this report except commands and their output.

Light path (one hypothesis confirmed, fix touches one seam): post these headings in chat, a sentence or two each. Full path: write this file to the repo-defined path, otherwise `docs/diagnoses/YYYY-MM-DD-<slug>.md`, and commit it on the working branch.

## Symptom

The user's exact words, then the observed failure: error text, wrong output, or timing.

## Red command

The one command from Phase 1 that goes red on this bug. Show the invocation and its redacted output.

## Minimal repro

The smallest scenario that still goes red. Every remaining element is load-bearing: removing any one makes the loop go green.

## Root cause

The confirmed hypothesis, the prediction it made, and the evidence that confirmed it.

## Rejected hypotheses

Each hypothesis ruled out, with the probe that ruled it out.

## Proposed seam

The public boundary to test at. One line on what it catches and one on what it misses. If no seam exercises the real bug pattern, write `No correct seam exists` and say why: that is itself a finding, and `tdd` stops on it.

## Fix direction

Prose only, no code. What should change and why that removes the cause.

## Verification

The exact commands that prove the fix, for `verification-before-completion`:

- The Phase 1 repro loop against the original, un-minimised scenario.
- The regression test command (`tdd` fills this in).
- The revert-the-fix check: revert the fix, the regression test must fail, restore it, it must pass.
- `grep -rn "\[DEBUG-" .` returns nothing.

## Next

`Next: /tdd <path to this report, or "this report" for the chat form>`

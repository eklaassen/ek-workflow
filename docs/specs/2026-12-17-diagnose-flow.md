# `diagnose` → `tdd` → `verification-before-completion` Bug-Fix Flow

**Branch:** `feat/diagnose-flow` → `main` · **Scope:** Repo-agnostic agent workflow skills in `ek-workflow`

---

## 1. Objective

Give bug work the same staged, session-splittable flow that feature work already has (`brainstorm` → spec → `sdd`). Today `diagnosing-bugs` does everything in one pass: it builds the loop, finds the cause, writes the regression test, applies the fix and cleans up. That overlaps with `tdd`, has no durable artifact a fresh session can pick up, and lets the skill decide the test seam itself, which contradicts `tdd`'s rule that seams are confirmed with the user first.

New flow, each stage runnable in its own session:

1. **`diagnose`** (renamed from `diagnosing-bugs`): Phases 1–4 unchanged, then a **report** and a **hard approval gate**. Never writes a fix or a test.
2. **`tdd`**: takes the approved report as input, red → green at the seam the report proposes.
3. **`verification-before-completion`**: unchanged skill, run against the report's verification list as the last step of `tdd`.

Settled decisions (from the design interview, 2026-12-17):

- Report is a committed file on the fix branch, pruned at the end of verification. Repo-defined path wins; default `docs/diagnoses/YYYY-MM-DD-<slug>.md`.
- The report is a hard gate: no test or fix until the user approves it. Approval counts as confirming the seam `tdd` requires.
- Name is `diagnose` (`debug` collides with a built-in skill).
- `tdd` gains a small "Starting from a diagnosis report" section and a closing step. `verification-before-completion` is not edited.
- Small bugs (cause confirmed with one hypothesis, fix touches one seam) get the report in chat instead of a file. The gate still applies.
- `diagnose` removes its own `[DEBUG-…]` probes before writing the report.

---

## 2. Architecture & Contracts

### 2.1 Vendor-neutrality invariant

No project-specific identifiers (project names, repo-specific paths, ADR numbers) in `skills/` or `README.md`. The default report path `docs/diagnoses/` is generic; repo-defined paths are discovered from `AGENTS.md` / `CLAUDE.md` / `docs/` conventions at run time.

### 2.2 `skills/diagnose/SKILL.md`

- Frontmatter: `name: diagnose`; description keeps the trigger words ("diagnose", "debug this", broken/throwing/failing/slow) and states that it ends at an approved report, not a fix.
- Keep unchanged: `Redact`, Phase 1 (feedback loop, completion criterion), Phase 2 (reproduce + minimise), Phase 3 (hypotheses, shown to the user before testing), Phase 4 (instrument, `[DEBUG-xxxx]` tagging, perf branch), `scripts/hitl-loop.template.sh`.
- Replace old Phases 5 and 6 with **Phase 5: Report and gate**:
  1. Remove every `[DEBUG-…]` probe (`grep` the prefix to prove it) and delete throwaway harnesses, or move them somewhere clearly marked and name that place in the report. Instrumentation never crosses a session boundary.
  2. Choose the form. **Light path:** one hypothesis confirmed and the fix touches one seam, so the report goes in chat. **Full path:** anything else, or anything that must cross a session, so the report is a file at the repo-defined path, otherwise `docs/diagnoses/YYYY-MM-DD-<slug>.md`, committed on the working branch.
  3. Write the report using the template in 2.3.
  4. **Stop.** Do not write a test or a fix. Wait for an explicit yes. A yes approves the report and the proposed seam. If the user changes the seam or the direction, update the report and ask again.
- The seam logic from old Phase 5 survives as the report's **Proposed seam** section: a correct seam exercises the real bug pattern as it occurs at the call site; if only a shallow seam exists, say "No correct seam exists", which is itself a finding.

### 2.3 Report template (`skills/diagnose/REPORT-TEMPLATE.md`)

Required sections, in order:

1. `## Symptom`: the user's exact words and the observed failure (error text, wrong output, timing), redacted.
2. `## Red command`: the one command from Phase 1, its invocation and redacted output.
3. `## Minimal repro`: the Phase 2 minimised scenario; every element load-bearing.
4. `## Root cause`: the confirmed hypothesis, the prediction it made, and the evidence that confirmed it.
5. `## Rejected hypotheses`: each with the probe that ruled it out.
6. `## Proposed seam`: the public boundary to test at, a one-line note on what it catches and what it misses; or `No correct seam exists` with why.
7. `## Fix direction`: prose only, no code.
8. `## Verification`: exact commands, namely the original repro loop, the regression test command (filled in by `tdd`), the revert-the-fix red check, and the `[DEBUG-` grep.
9. `## Next`: a literal line: `Next: /tdd <report path>` (file path, or "this report" for chat form).

Frontmatter-free markdown. The light-path chat report uses the same headings, shortened to a sentence or two each.

### 2.4 `skills/tdd/SKILL.md` additions

- New section **Starting from a diagnosis report**: when given a diagnosis report, read it first; the seam under test is the report's `Proposed seam`, and the user's approval of the report satisfies the seam-confirmation rule (do not ask again unless the seam must change). If the report says `No correct seam exists`, stop and raise it with the user before writing any test. Rules of the loop are otherwise unchanged. Without a report, `tdd` behaves exactly as before.
- New closing step **When the slice is green**: if the work came from a diagnosis report, run `verification-before-completion` against the report's `## Verification` list, delete the report file and commit that deletion, and put the confirmed root cause in the commit message.

### 2.5 Rename housekeeping

- `git mv skills/diagnosing-bugs skills/diagnose`; update `name:` in `SKILL.md`; update `display_name` ("Diagnose") and `short_description` in `agents/openai.yaml`.
- `README.md` line 96: `diagnosing-bugs` → `diagnose`, and describe it as diagnosis through an approved report. Line 103 credits the upstream skill by its upstream name; it stays unchanged.
- Skill count stays 22.
- The symlink `~/.claude/skills/diagnosing-bugs` (and any equivalent in other harness directories) dangles after the rename. Re-run `./link.sh` to create `diagnose`, then remove the stale link. That removal is outside the repo, so it needs the user's explicit yes at execution time.

### 2.6 Untouched

`verification-before-completion`, `brainstorm` (including its pre-existing uncommitted change in the main checkout), `sdd`, `code-review`.

---

## 3. Seams & Interfaces

### Verified existing files (read directly 2026-12-17)

- `skills/diagnosing-bugs/SKILL.md` (138 lines): phases 1–6, `Redact` section, `scripts/hitl-loop.template.sh`, `agents/openai.yaml`.
- `skills/tdd/SKILL.md` (38 lines): sections `What a good test is`, `Seams: where tests go`, `Anti-patterns`, `Rules of the loop`; supporting `tests.md`, `mocking.md`.
- `skills/verification-before-completion/SKILL.md`: contains the regression red-green pattern (write, run, revert fix, must fail, restore, pass). No edit.
- `README.md` lines 96 and 103; `bin/install.mjs` (`--list`, `parseSkillDescription()`); `link.sh` (`--dry-run`).
- `docs/specs/` is the spec location (existing `2026-12-13-design-system-and-canvas.md`).

### New and modified interfaces

- `skills/diagnose/` (renamed): `SKILL.md`, `REPORT-TEMPLATE.md` (new), `scripts/hitl-loop.template.sh`, `agents/openai.yaml`.
- Handoff contract between skills = the report's nine headings above. `tdd` reads `Proposed seam` and `Verification`; `diagnose` writes them.

---

## 4. Build Order

### Task 1: Rename and rewrite `diagnose`

- Files: `skills/diagnosing-bugs/` → `skills/diagnose/` (`git mv`), `SKILL.md`, `agents/openai.yaml`.
- Produces: frontmatter `name: diagnose`; Phase 5 (Report and gate) replacing old Phases 5 and 6; probe-removal step; light/full path rule; the hard gate wording.
- Verify: `grep -rn "diagnosing-bugs" skills/ README.md` returns only the upstream credit line; `node bin/install.mjs --list` prints `Skills (22):` with a non-empty description for `diagnose`; `grep -nE "Phase 6|regression test before the fix" skills/diagnose/SKILL.md` returns nothing.

### Task 2: Add `REPORT-TEMPLATE.md`

- Files: `skills/diagnose/REPORT-TEMPLATE.md`.
- Produces: the nine-heading template from 2.3 with a one-line instruction under each heading and the light-path note. `SKILL.md` links to it.
- Verify: headings appear in the exact order of 2.3; the file contains no project-specific identifiers.

### Task 3: Wire `tdd`

- Files: `skills/tdd/SKILL.md`.
- Consumes: report headings `Proposed seam`, `Verification`, `Next`. Produces: "Starting from a diagnosis report" section and "When the slice is green" closing step per 2.4.
- Verify: `git diff skills/tdd/SKILL.md` shows additions only (no deleted or changed lines in the existing sections); the new section states that the no-report path behaves as before.

### Task 4: README, installer checks, relink

- Files: `README.md`.
- Update line 96 per 2.5; leave line 103.
- Run `node bin/install.mjs --list` (expect `Skills (22):`), `node bin/install.mjs -y --dry-run` and `./link.sh --dry-run` (both exit `0`).
- With the user's explicit yes: run `./link.sh`, then remove the dangling `~/.claude/skills/diagnosing-bugs` link, then confirm `/diagnose` resolves.
- Verify the vendor-neutrality grep over `skills/` and `README.md` (see Review Focus 1).

---

## 5. Review Focus

1. **`diagnose` never writes product code.** Phase 5 must end at the gate; no sentence may let it proceed to a test or fix without an explicit yes. The light (in-chat) path is gated identically. Pin with a read-through diff check in Task 1.
2. **No probes cross a session boundary.** The `[DEBUG-` grep is both a Phase 5 step and a `## Verification` entry; the template must list it. Pin in Tasks 1 and 2.
3. **Seam ownership has exactly one owner.** `tdd` takes the seam from the approved report; `diagnose` proposes it. Neither skill may both decide and confirm. The `No correct seam exists` case must stop `tdd`, not let it improvise. Pin in Task 3.
4. **Rename leaves nothing dangling.** The repo has no `diagnosing-bugs` references except the upstream credit line, and the `~/.claude/skills` link is replaced, not duplicated. Pin in Task 4 greps and `ls -l`.
5. **Vendor neutrality and frontmatter parse.** `grep -riE "amanuensis|deercreek|dcc-"` over `skills/` and `README.md` returns nothing; every modified `SKILL.md` parses through `parseSkillDescription()`.

---

## 6. Files & Acceptance Criteria

### Files

- **New (2):** `docs/specs/2026-12-17-diagnose-flow.md`, `skills/diagnose/REPORT-TEMPLATE.md`
- **Renamed (1 dir):** `skills/diagnosing-bugs/` → `skills/diagnose/`
- **Modified (4):** `skills/diagnose/SKILL.md`, `skills/diagnose/agents/openai.yaml`, `skills/tdd/SKILL.md`, `README.md`

### Acceptance Criteria

- `node bin/install.mjs --list` reports `Skills (22):`, with a non-empty description for `diagnose`.
- `node bin/install.mjs -y --dry-run` and `./link.sh --dry-run` exit `0`.
- `diagnose` ends at an approved report and cannot reach a fix or test without the user's yes; light and full paths both gated.
- `tdd` works unchanged with no report, and with a report takes its seam from `Proposed seam` and closes through `verification-before-completion`.
- `verification-before-completion`, `brainstorm`, `sdd` and `code-review` have an empty diff.
- All commits use the repository owner's git identity with no AI attribution lines.

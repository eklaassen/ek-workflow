---
name: grilling
description: Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrases.
---

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round: number each question and give your recommended answer. Then wait for the user's answers before the next round.

Format a round like so:

```
❓ **Q1** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>

---

❓ **Q2** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>
```

Word each question so "yes" accepts your recommended answer.

Each round the user answers reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one.

Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the environment (filesystem, tools, etc.), dispatch a sub-agent to find it (or run read-only file/search tools directly if your harness has no subagent tool); don't ask the user for anything you could look up yourself. Don't block on it: a running exploration is an unsettled prerequisite, so only the questions downstream of it wait for the sub-agent to report; ask the rest of the frontier now. The _decisions_ are the user's: put each to them and wait.

The session is done when the frontier is empty: every branch of the design tree visited, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding.

## After Shared Understanding

Once the frontier is empty and the user confirms shared understanding:

- If this was a pure decision or strategy discussion with no implementation artifact needed, summarize the settled decisions and stop.
- If this was a feature, architectural change, or PR design (and `grilling` was not already invoked from inside `brainstorm`), pass the **UI-design gate** below when it applies, then offer to write the single self-contained build spec — honoring repo-defined spec paths and templates when present (such as `docs/prs/PR-NN-*.md` in `AGENTS.md` / `docs/prs/README.md`), otherwise `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`. Include the settled decisions plus `Seams & Interfaces` (verified existing helpers to reuse + exported signatures), `Build Order` (`### Task N:` blocks), and `Review Focus` (3–5 subtle inputs/edge cases to pin with tests).
- After writing the spec and passing **Spec Self-Review** below, commit it and ask the user to review the spec and choose how to proceed:
  1. **Subagent-driven (`/sdd`)** — fresh implementer + task reviewer per `### Task N:` block, then final branch review
  2. **Direct / Native** — implement the ordered tasks sequentially in this session with TDD and a final code review
  3. **Stop here (spec-only PR / handoff)** — finish with the committed spec ready for a fresh session or cheaper model
  *(If your current harness cannot spawn subagents, recommend **Direct / Native** or **Stop here**.)*

### UI-design gate (`design-canvas`)

Applies before writing the unified spec when the feature has *meaningful UI work*: new or reshaped screens or routes, multi-state user flows, layouts, dialogs or drawers, responsive breakpoint changes, or new design-system primitives. Skip it for backend, CLI, and infrastructure work, and for trivial copy or single-token fixes.

1. Invoke `design-canvas` and iterate until the user approves the deck with `0` open review comments.
2. Embed the deck's `## Design Reference` block in the spec, and commit a tracked feature deck with it.
3. Put every Kit Gap in `Seams & Interfaces` and give it its own `### Task N:` block in `Build Order`, ahead of the screen tasks that consume it.
4. Schedule the removal of ephemeral feature decks (`Retention: Prune on PR merge`, `keep !== true`) as the final `### Task N:` block of `Build Order` (export any PNGs the PR needs first), unless `docs/agents/design-canvas.md` says otherwise. An untracked Tier 3 deck under `tmp/` needs no task.

Authoring a deck is design work, not product code. A Tier 2 canvas scaffold is source code: it is the one thing allowed ahead of spec approval, only after the user says yes to it in `design-canvas`, limited to dev-only files in its own commit or PR.

### Spec Self-Review

After writing the spec, check it with fresh eyes and fix problems inline, without announcing the pass:

1. **Placeholder scan:** Any "TBD", "TODO", incomplete sections, or vague requirements?
2. **Internal consistency:** Do any sections contradict each other? Does the architecture match the feature descriptions and contracts?
3. **Seams & interfaces check:** Were all reused helpers verified in the repo? Do `### Task N:` consumes/produces signatures match across tasks?
4. **Review focus coverage:** Is every `Review Focus` item pinned to a test in the owning task?
5. **Scope & ambiguity check:** Is this focused enough for a single build, and is every requirement unambiguous?
6. **UI check (meaningful UI work only):** Is `## Design Reference` present and complete, with `0` open review comments? Is every Kit Gap owned by a task that precedes its consumers? Is cleanup of a tracked ephemeral deck (`Prune on PR merge`) scheduled?

Never start writing product code before the user reviews and approves the spec and selects a handoff path.

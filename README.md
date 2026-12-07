# ek-workflow

A vendor-neutral collection of 20 agent workflow skills owned locally and linked (or copied) into whichever coding harnesses you use (**Claude Code**, **OpenCode**, **Antigravity**, **Hermes**, **Codex CLI**, **Cursor**, **GitHub Copilot**, **Windsurf**, **Replit**, or `~/.agents/skills/`).

No single agent vendor owns the workflow: you maintain one canonical repository and link it into every tool on your machine. All 20 skills degrade gracefully on harnesses without subagent support.

## Core Workflow

1. **Frame & Interview (`/brainstorm` or `/grill-me`):**
   - `/brainstorm` classifies work into **Spike**, **Bounded**, or **Architectural**.
   - Architectural work invokes `/grilling` to walk a round-based design tree (resolving environment/codebase facts directly, surfacing one settled frontier of decisions per round with recommended answers).
   - `/grill-with-docs` pairs `grilling` with `domain-modeling` (`GLOSSARY.md` + ADRs).
2. **Unified Build Spec (no separate `writing-plans` step):**
   - Produces a single self-contained spec (honoring repo-local paths/templates when defined, otherwise `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`) that includes:
     - **Seams & Interfaces** (verified helpers to reuse + exported signatures)
     - **Build Order** (`### Task N:` blocks with files, interfaces, and covering tests)
     - **Review Focus** (3–5 subtle inputs, races, or failure modes to pin with tests)
3. **3-Way Handoff:**
   - **Subagent-driven (`/sdd`)** — isolated worktree, fresh implementer + task reviewer per `### Task N:` block, final branch review, and PR handoff.
   - **Direct / Native** — sequential TDD in the current session followed by review.
   - **Stop here** — commit the spec as a standalone PR or handoff for another session/model.

## Quick Start

```bash
git clone https://gitlab.com/eklaassen/ek-workflow.git ~/projects/ek-workflow
cd ~/projects/ek-workflow
./link.sh
```

`./link.sh` auto-detects installed harnesses (`~/.claude`, `~/.config/opencode`, `~/.gemini/config`, `~/.hermes/skills`, `~/.codex`, `~/.cursor`, `~/.copilot`, `~/.windsurf`) and symlinks every skill in `skills/`.

Options:

```bash
./link.sh --dry-run               # Preview symlinks without modifying disk
./link.sh --codex --cursor        # Target specific harnesses only
./link.sh --agents                # Opt-in: link into ~/.agents/skills/ (universal fallback)
./link.sh --project . --copy      # Copy into <project>/.agents/skills/ (Replit / cloud containers)
./link.sh --force                 # Replace existing entries at destination
```

**Replit / ephemeral cloud workspace one-liner:**

```bash
git clone --depth 1 https://gitlab.com/eklaassen/ek-workflow.git /tmp/ek-workflow \
  && /tmp/ek-workflow/link.sh --project . --copy \
  && rm -rf /tmp/ek-workflow
```

## Included Skills (20)

| Group | Skills | Purpose |
| --- | --- | --- |
| **Design & Interview** | `brainstorm`, `grilling`, `grill-me`, `grill-with-docs`, `domain-modeling`, `codebase-design` | Classify scope, run design-tree interviews, maintain glossary/ADRs, design deep modules |
| **Execution & Lifecycle** | `sdd`, `using-git-worktrees`, `tdd`, `verification-before-completion`, `finishing-a-development-branch` | Execute unified specs task-by-task, isolate branches, enforce red-green TDD and fresh verification |
| **Review & Delivery** | `requesting-code-review`, `code-review`, `pr` | Subagent diff reviews, two-axis Standards + Spec reviews, structured PR bodies |
| **Debug, Research & Utilities** | `diagnosing-bugs`, `improve-codebase-architecture`, `research`, `handoff`, `wizard`, `visual-companion` | Root-cause debugging, refactoring proposals, source research, session handoffs, setup wizards, standalone HTML browser companion |

## Upstream Credits

Several skills in this repository are adapted or carried over from:

- [`obra/superpowers`](https://github.com/obra/superpowers) (MIT) — base `brainstorming`, `subagent-driven-development`, `using-git-worktrees`, `requesting-code-review`, `finishing-a-development-branch`, `verification-before-completion`, and `visual-companion`
- [`mattpocock/skills`](https://github.com/mattpocock/skills) (MIT) — `grilling`, `grill-me`, `grill-with-docs`, `domain-modeling`, `tdd`, `codebase-design`, `code-review`, `pr`, `diagnosing-bugs`, `improve-codebase-architecture`, `research`, `handoff`, and `wizard`
- Dex Horthy / Humanlayer — [`show-me`](https://github.com/humanlayer/skills/blob/main/plugins/show-me/skills/show-me/SKILL.md) PR summary template inside `pr`

## License

[MIT](./LICENSE)

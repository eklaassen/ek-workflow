# ek-workflow

A vendor-neutral collection of 22 agent workflow skills owned locally and linked (or copied) into whichever coding harnesses you use (**Claude Code**, **OpenCode**, **Antigravity**, **Hermes**, **Codex CLI**, **Cursor**, **GitHub Copilot**, **Windsurf**, **Replit**, or `~/.agents/skills/`).

No single agent vendor owns the workflow: you maintain one canonical repository and link it into every tool on your machine. All 22 skills degrade gracefully on harnesses without subagent support.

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
     - **Design Reference** (meaningful UI work only; see the UI-design gate below)
   - **UI-design gate:** before a spec for new screens, flows, layouts, dialogs, responsive changes, or new components is written, `/design-canvas` settles a multi-artboard deck with you until no review comments are open. It starts from the repo's `DESIGN.md` (`/design-system` extracts or creates one). The resulting `## Design Reference` goes into the spec, and `sdd` and code review check the build against it.
3. **3-Way Handoff:**
   - **Subagent-driven (`/sdd`)** — isolated worktree, fresh implementer + task reviewer per `### Task N:` block, final branch review, and PR handoff.
   - **Direct / Native** — sequential TDD in the current session followed by review.
   - **Stop here** — commit the spec as a standalone PR or handoff for another session/model.

## Quick Start

Run the interactive installation wizard with zero dependencies using `npx` (also works with `pnpx`, `bunx`, or `npm i -g ek-workflow`):

```bash
npx ek-workflow
# Or straight from GitHub without npm:
# npx github:eklaassen/ek-workflow
```

Or install via Homebrew:

```bash
brew install eklaassen/tap/ek-workflow
ek-workflow
```

Or via `curl | bash` (clones to `~/projects/ek-workflow` by default, override with `EK_WORKFLOW_DIR`):

```bash
curl -fsSL https://gitlab.com/eklaassen/ek-workflow/-/raw/main/install.sh | bash
# GitHub mirror:
# curl -fsSL https://raw.githubusercontent.com/eklaassen/ek-workflow/main/install.sh | bash
```

Or clone directly and run locally:

```bash
git clone https://gitlab.com/eklaassen/ek-workflow.git ~/projects/ek-workflow
cd ~/projects/ek-workflow
./install.sh
```

The wizard walks through **Scope** (Global vs Project/Replit), auto-detected **Harnesses** (`~/.claude`, `~/.config/opencode`, `~/.gemini/config`, `~/.hermes/skills`, `~/.codex`, `~/.cursor`, `~/.copilot`, `~/.windsurf`, plus opt-in `~/.agents/skills/`), **Skills** (all 22 or individual multi-select), and **Method** (Symlink vs Copy). Press `Enter` through the steps to accept smart defaults.

**Non-interactive CLI flags:**

```bash
ek-workflow -y                                         # Accept detected harnesses & defaults
ek-workflow -y --dry-run                               # Preview planned links without changes
ek-workflow -y --agents claude,opencode                # Target specific harnesses only
ek-workflow -y --skills brainstorm,grilling,sdd        # Install selected skills only
ek-workflow -y --scope project --project . --method copy  # Copy into ./.agents/skills/
ek-workflow --list                                     # List all skills and detected harnesses
```

**Replit / ephemeral cloud workspace one-liner:**

```bash
npx ek-workflow -y --project . --method copy
```

Or without Node.js, using the shell fallback:

```bash
git clone --depth 1 https://gitlab.com/eklaassen/ek-workflow.git /tmp/ek-workflow \
  && /tmp/ek-workflow/link.sh --project . --copy \
  && rm -rf /tmp/ek-workflow
```

**Shell-only fallback (`./link.sh`):** When Node.js >= 18 isn't installed, `./install.sh` automatically falls back to `./link.sh`, which also supports `--dry-run`, `--force`, `--copy`, `--project <dir>`, and per-harness flags (`--claude`, `--opencode`, `--antigravity`, `--hermes`, `--codex`, `--cursor`, `--copilot`, `--windsurf`, `--agents`).

Alternative: you can also install via skills.sh with `npx skills add eklaassen/ek-workflow`.

## Included Skills (22)

| Group | Skills | Purpose |
| --- | --- | --- |
| **Design & Interview** | `brainstorm`, `grilling`, `grill-me`, `grill-with-docs`, `domain-modeling`, `codebase-design`, `design-system`, `design-canvas` | Classify scope, run design-tree interviews, maintain glossary/ADRs, design deep modules, define `DESIGN.md`, review UI on artboards before building |
| **Execution & Lifecycle** | `sdd`, `using-git-worktrees`, `tdd`, `verification-before-completion`, `finishing-a-development-branch` | Execute unified specs task-by-task, isolate branches, enforce red-green TDD and fresh verification |
| **Review & Delivery** | `requesting-code-review`, `code-review`, `pr` | Subagent diff reviews, two-axis Standards + Spec reviews, structured PR bodies |
| **Debug, Research & Utilities** | `diagnose`, `improve-codebase-architecture`, `research`, `handoff`, `wizard`, `visual-companion` | Root-cause diagnosis ending at an approved report (then `tdd`, then verification), refactoring proposals, source research, session handoffs, setup wizards, browser companion for non-UI diagrams and visual option cards |

## Upstream Credits

Several skills in this repository are adapted or carried over from:

- [`obra/superpowers`](https://github.com/obra/superpowers) (MIT) — base `brainstorming`, `subagent-driven-development`, `using-git-worktrees`, `requesting-code-review`, `finishing-a-development-branch`, `verification-before-completion`, and `visual-companion`
- [`mattpocock/skills`](https://github.com/mattpocock/skills) (MIT) — `grilling`, `grill-me`, `grill-with-docs`, `domain-modeling`, `tdd`, `codebase-design`, `code-review`, `pr`, `diagnosing-bugs`, `improve-codebase-architecture`, `research`, `handoff`, and `wizard`
- Dex Horthy / Humanlayer — [`show-me`](https://github.com/humanlayer/skills/blob/main/plugins/show-me/skills/show-me/SKILL.md) PR summary template inside `pr`

## License

[MIT](./LICENSE)

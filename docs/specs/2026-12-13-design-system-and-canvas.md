# Track 2 — `design-system` & `design-canvas` Skills and UI-Design Workflow Gates

**Branch:** `feat/design-system-and-canvas` → `main` · **Scope:** Repo-agnostic agent workflow skills and cross-skill gates in `ek-workflow`

---

## 1. Objective

Add two focused, composable UI design skills (`design-system` and `design-canvas`) to `ek-workflow` and wire `design-canvas` + `## Design Reference` across planning (`brainstorm`, `grilling`), execution (`sdd`), and review/delivery (`code-review`, `requesting-code-review`, `pr`), while keeping `ek-workflow` 100% vendor-neutral and repository-agnostic:

1. **`skills/design-system/`**: Audits an existing frontend codebase to extract tokens, themes, breakpoints, components, and rules into a canonical root `DESIGN.md` (compatible with OpenDesign, Google Stitch, Paper.design, and coding agents), or walks a greenfield codebase through structured decision rounds (with optional visual previews) to establish `DESIGN.md`.
2. **`skills/design-canvas/`**: Runs multi-artboard UI design handoffs (breakpoints, themes, dialogs, edge states, live `Props` controls, spatial decision notes, inline review comments, PNG/PDF export, kit-gap tracking, and `## Design Reference` output). Checks for a design system first (handing off to `design-system` if missing), then resolves its runtime across three tiers:
   - **Tier 1:** Repo-local `docs/agents/design-canvas.md` contract when present.
   - **Tier 2:** Optional dev-only repo canvas + `docs/agents/design-canvas.md` scaffold from portable reference blueprints when a frontend kit + dev bundler exists without a canvas.
   - **Tier 3:** Self-contained token-backed HTML/CSS multi-artboard fallback under gitignored `tmp/design-canvas/<deck-id>/` when no frontend kit exists or scaffolding is declined.
3. **`skills/visual-companion/` boundary**: Narrowed strictly to non-UI browser visuals (architecture diagrams, state machines, data-flow maps, conceptual A/B option cards, and optional greenfield aesthetic comparison cards invoked from `design-system`), routing product UI screen/flow design to `design-canvas`.
4. **End-to-end UI-design gate & spec contract**:
   - `brainstorm` and `grilling` gate unified spec authoring for meaningful UI work on an approved `design-canvas` deck with `0` open review comments, `## Design Reference` embedded in the spec, every `Kit Gap` scheduled as a `### Task N:` block ahead of consuming tasks, and ephemeral feature decks (`Retention: Prune on PR merge` / `keep !== true`) scheduled for removal in the final `### Task N:` block by default.
   - `grilling` also gains the explicit Spec Self-Review checklist (matching `brainstorm`'s spec quality bar without altering `brainstorm`'s existing interview style or section-presentation flow).
   - `sdd`, `code-review`, `requesting-code-review`, and `pr` enforce `## Design Reference`, `DESIGN.md`, and `docs/agents/design-canvas.md` as binding spec and standards contracts.

---

## 2. Architecture & Contracts

### 2.1 Repo-Agnosticism & Vendor Neutrality Invariant

- Zero project-specific identifiers from reference implementations (no project names, custom CSS prefixes, proprietary theme names, or repo-specific ADR numbers) may appear in `skills/` or `README.md`. Templates use generic placeholders (`<Project Name>`, `<app-dir>`, `<ds-prefix>`, `light` / `dark`).
- Every skill degrades cleanly on single-agent harnesses without subagent tools or optional MCP servers.

### 2.2 `skills/design-system/` Contract

Files:
- `skills/design-system/SKILL.md`
- `skills/design-system/DESIGN-TEMPLATE.md`
- `skills/design-system/agents/openai.yaml`

Behavior:
1. **Discovery (facts before questions):** Inspect root `DESIGN.md`, `AGENTS.md`, `docs/`, CSS custom property files, Tailwind/PostCSS/theme configs, webfont declarations, breakpoint definitions, lint rules, and UI component directories.
2. **Mode selection:**
   - **Mode A — Extract (existing tokens/styles/components found):**
     - Synthesize or update root `DESIGN.md` following `DESIGN-TEMPLATE.md`.
     - Map raw palette values vs semantic tokens, typography roles, spacing scale, central breakpoints, radii/borders/shadows/motion tokens, existing UI component wrappers (with file paths, props, and interactive states), accessibility invariants, and Do's & Don'ts (including styling/lint guards).
     - Report **Token Drift & Gaps** (hardcoded hex/px literals, missing semantic roles, undocumented components, contrast risks) directly to the user — never silently rewrite product code during extraction.
   - **Mode B — Create (greenfield / no design system found):**
     - Walk round-based `❓ / ➡️` decision frontiers (`grilling` format, where `"yes"` accepts the recommended answer) covering:
       1. Aesthetic direction, brand mood, and theme set (`defaultTheme` + optional alternate themes).
       2. Styling engine (`vanilla-css-tokens`, `tailwind-tokens`, `css-modules`, etc.) and wrapper conventions.
       3. Semantic color roles (brand/action, surfaces/lines, text hierarchy, status tones) meeting WCAG 2.2 AA contrast.
       4. Typography scale (display, headings, body, UI, monospace data) and self-hosted vs system font policy.
       5. Spacing grid (4px/8px rhythm), minimum hit targets (`>= 32px`), breakpoints, radii, elevation, and motion tokens.
     - When visual comparison helps settle aesthetic/palette/type choices, optionally render 2–3 side-by-side preview cards via `visual-companion` (or a standalone HTML token preview sheet under gitignored `tmp/` if `visual-companion` is declined or unavailable).
     - Write root `DESIGN.md` from `DESIGN-TEMPLATE.md` once decisions are confirmed, and scaffold starter CSS token stylesheets only when the user explicitly asks for them.
3. **`DESIGN-TEMPLATE.md` schema:**
   - YAML frontmatter compatible with OpenDesign, Google Stitch, and Paper.design:
     - `name`, `defaultTheme`, `themes` (list), `breakpoints` (key/px map), `stylingEngine`
   - Required sections:
     - `## Overview & Philosophy`
     - `## Colors` (Brand/Action, Surfaces & Lines, Text Roles, Semantic Status)
     - `## Typography` (Font Stacks & Weights, Composite Type Scale)
     - `## Spacing & Layout` (Base Spacing Scale, Derived Gaps/Padding/Hit Targets, Breakpoints)
     - `## Surfaces, Borders & Motion` (Radii & Borders, Shadows & Focus Ring, Motion)
     - `## Components` (Categorized wrapper/class inventory with props, variants, and required states)
     - `## Accessibility` (WCAG 2.2 AA contrast, `:focus-visible`, hit targets, accessible naming, modal focus trapping, live regions, role/label query testing)
     - `## Do's and Don'ts`

### 2.3 `skills/design-canvas/` Contract

Files:
- `skills/design-canvas/SKILL.md`
- `skills/design-canvas/CONTRACT-TEMPLATE.md`
- `skills/design-canvas/CANVAS-ARCHITECTURE.md`
- `skills/design-canvas/HTML-FALLBACK-TEMPLATE.md`
- `skills/design-canvas/agents/openai.yaml`

Behavior:
1. **Design-system pre-check (mandatory gate):**
   - Check for root `DESIGN.md` (or repo-documented design system specs in `AGENTS.md` / `docs/`).
   - If no design system exists, pause `design-canvas` and invoke `design-system` first so artboards consume real semantic tokens rather than ad-hoc values.
2. **3-tier runtime resolution:**
   - **Tier 1 — Repo contract exists (`docs/agents/design-canvas.md`):**
     - Read `docs/agents/design-canvas.md` and `DESIGN.md` first.
     - Follow the repo's exact launch command, deck registry, board/deck types, real DS wrapper imports, lint/import rules, comments store (`tmp/canvas-comments.json` or repo-specified path), `Props` controls, print/Chrome export commands, and retention (`keep`) rules.
   - **Tier 2 — Frontend kit + dev bundler exists, no `docs/agents/design-canvas.md`:**
     - Ask the user whether to:
       1. **Bootstrap a dev-only repo canvas + `docs/agents/design-canvas.md`** using `CONTRACT-TEMPLATE.md` and `CANVAS-ARCHITECTURE.md` (recommended when the repo will have ongoing UI work; keep scaffolding cleanly scoped as a prerequisite commit/PR), or
       2. **Use the Tier 3 HTML/CSS fallback** for the current feature.
   - **Tier 3 — Standalone HTML/CSS fallback (no frontend kit, server-rendered templates, or scaffold declined):**
     - Ensure `tmp/` (or `tmp/design-canvas/`) is gitignored without dirtying unrelated tracked files (check `git check-ignore` first).
     - Author a self-contained multi-artboard HTML/CSS deck at `tmp/design-canvas/<deck-id>/index.html` using `HTML-FALLBACK-TEMPLATE.md`, mapping `DESIGN.md` tokens into CSS custom properties and rendering each artboard inside a sized `<iframe srcdoc>` (or local board HTML file) so `@media` breakpoint rules evaluate against exact board widths rather than the outer browser window.
     - Provide theme switching, per-board `Props` state toggles, spatial decision notes, `@media print` one-board-per-page print output (`?print=1`), and optional headless Chrome `execFile`/CLI PNG + PDF capture to `tmp/design-canvas/<deck-id>/exports/`.
3. **External Canvas / MCP Ingest & Live Visual Overlay Interop:**
   - **Solo-board live overlays (`?board=<boardId>&theme=<theme>`):** `CONTRACT-TEMPLATE.md` and `CANVAS-ARCHITECTURE.md` standardize the un-chromed solo artboard route so visual React/DOM overlays (such as **Onlook** or browser DevTools) can attach directly to a single live board on the local dev server.
   - **External Canvas / MCP Ingest:** When the user supplies frames, `.pen` files, or generated markup via external tools or MCP servers (**Paper.design**, **Google Stitch**, **pen.dev / Pencil**, **Kombai**), treat them strictly as **upstream visual drafts**: translate them into real `DESIGN.md` tokens and repo kit components inside the canvas deck (never drop raw Tailwind/inline-hex dumps into product code), and record any missing primitives under `### Kit Gaps` and deliberate visual adaptations under `### Differences`.
4. **Artboard Coverage Matrix & Review Loop:**
   - Author boards covering:
     - Primary desktop and mobile breakpoints (e.g., `1440` and `360` widths, or repo-defined widths).
     - Supported themes (global toolbar switch + pinned theme-comparison boards when styling is theme-sensitive).
     - Interactive overlays/dialogs/drawers (`Props` `boolean`/`enum` controls for roles, banners, open modals).
     - Edge states: loading/skeleton, empty state, validation/error state, and read-only/permission-gated state.
     - Spatial `CanvasNote` cards beside board rows explaining key layout or interaction constraints.
   - Start or confirm the viewer, share the exact URL with the user, and wait for review.
   - On each review iteration: read open inline comments (from `tmp/canvas-comments.json` / `/__canvas/comments` in Tier 1/2, or user terminal/JSON notes in Tier 3), update the boards/decisions/kit gaps, mark addressed comments `resolved`, and re-verify until **`0` open comments remain** and the user approves the deck.
5. **Canonical `## Design Reference` output block:**
   - Every approved feature deck produces a `## Design Reference` Markdown section (via the canvas Handoff copy helper or matching formatter) pasted into the unified spec:
     - `- **Deck:** <Deck Title> (\`<deck-id>\`)`
     - `- **Retention:** Permanent reference | Prune on PR merge`
     - `- **Brief:** \`<spec-or-brief-path>\`` (when applicable)
     - `### Artboards` (`| Board ID | Title | Size |`)
     - `### Settled Decisions` (bullet list; `- None.` if empty)
     - `### Kit Gaps` (bullet list; `- None.` if empty)
     - `### Differences` (optional bullet list when deliberate mockup-vs-production differences exist)
     - `### Open Review Comments` (must be `- None.` to pass the UI-design gate)

### 2.4 Portable Canvas Blueprints (`CANVAS-ARCHITECTURE.md`, `CONTRACT-TEMPLATE.md`, `HTML-FALLBACK-TEMPLATE.md`)

`CANVAS-ARCHITECTURE.md` captures the battle-tested security, fidelity, and zero-dependency invariants for Tier 2 scaffolding:
- **Dev-only bundler isolation:** Mount canvas HTML rewrites and `/__canvas/*` API middleware strictly in dev-server hooks (e.g., Vite `configureServer`, never `configurePreviewServer` or `build.rollupOptions.input`), paired with a build verification check asserting zero canvas HTML/middleware/strings in production `dist/`.
- **Iframe viewport & overlay fidelity:** Render each board at its exact pixel `width × height` inside a same-origin `<iframe>` (`?board=<boardId>&theme=<theme>`) scaled on a pan/zoom stage so `@media` queries and fixed/absolute dialog scrims stay contained to the artboard.
- **Origin-verified `postMessage` controls:** Broadcast global theme switches and per-board `Props` (`boolean` / `enum`) via `window.location.origin`; `BoardHost` verifies `event.origin === window.location.origin` and `data.boardId === boardId`, while boards with explicit `board.theme` ignore global theme broadcasts.
- **Atomic comments store (`tmp/canvas-comments.json`):** Validate `deckId`/`boardId` against `/^[a-z0-9-]+$/`, clamp/validate `xPct`/`yPct` to `0..100`, require trimmed `text` of `1..2000` chars, return `[]` when file is missing, throw loudly on corrupt JSON (never silently truncate), and serialize temp-file-then-rename writes through an in-process promise queue.
- **Zero-dependency PNG & PDF export:** Provide `?print=<deckId>&theme=<theme>` with `@media print` `break-after: page` and `-webkit-print-color-adjust: exact; print-color-adjust: exact`, plus an optional headless Chrome runner validating `deckId`/`boardId`/`theme`/`format` against allowlists and invoking `node:child_process` `execFile` with fixed argv arrays (never shell interpolation).

### 2.5 Planning, Execution & Review Gate Updates

1. **`skills/visual-companion/SKILL.md`:**
   - Remove product UI mockup/wireframe claims from description and `## When to Use`.
   - Scope explicitly to non-UI visuals (architecture diagrams, system/data-flow maps, state machines, conceptual A/B option cards, and optional greenfield token/palette direction cards when called from `design-system`).
   - Add a clear callout pointing product UI screens, responsive layouts, component states, and PR UI handoffs to `design-canvas` (and `design-system`).
2. **`skills/brainstorm/SKILL.md` (preserving existing Bounded question style and Architectural section-presentation flow):**
   - Keep Bounded 1-at-a-time clarifying questions and Architectural `Present design` section-by-section flow unchanged.
   - Add a Bounded UI ratchet note: if a UI change reveals missing design-system primitives (`Kit Gaps`) or multi-screen/multi-state layout decisions, upgrade to Architectural (or run a focused `design-canvas` deck approval before implementation).
   - Insert **UI-design gate (`design-canvas`)** on the Architectural path between `Present design` approval and `Write unified spec` whenever the work includes **meaningful UI work** (new/reshaped screens or routes, multi-state user flows, layouts, dialogs/drawers, responsive breakpoint changes, or new DS primitives; skipped for backend/CLI/infra and trivial copy/single-token fixes):
     - Require user approval of the `design-canvas` deck with `0` open review comments.
     - Embed `## Design Reference` in the unified spec.
     - Promote every `Kit Gap` into `Seams & Interfaces` and a dedicated `### Task N:` block in `Build Order` ahead of consuming screen tasks.
     - Schedule pruning of ephemeral feature decks (`Retention: Prune on PR merge` / `keep !== true`) as the final `### Task N:` block of `Build Order` (unless `docs/agents/design-canvas.md` specifies otherwise).
   - Extend `Spec Self-Review` with a conditional UI check verifying `## Design Reference` completeness (`0` open comments, `Kit Gaps` owned by tasks, ephemeral deck cleanup scheduled).
3. **`skills/grilling/SKILL.md`:**
   - Under `## After Shared Understanding`, add the same **UI-design gate (`design-canvas`)** before writing the unified spec whenever the feature involves meaningful UI work.
   - Port the explicit **Spec Self-Review** checklist (1. Placeholder scan, 2. Internal consistency, 3. Seams & interfaces check, 4. Review focus coverage, 5. Scope & ambiguity check, plus 6. Conditional UI `## Design Reference` check for `0` open comments, `Kit Gaps` task ordering, and ephemeral deck pruning) so `/grill-me` enforces the exact same silent pre-handoff spec quality bar as `brainstorm`.
4. **`skills/sdd/SKILL.md` & `skills/sdd/task-reviewer-prompt.md`:**
   - In `sdd/SKILL.md` `## Setup` (reading spec + pre-flight conflict scan): include `## Design Reference` (when present) among binding contract sections; check that `### Open Review Comments` has `0` open items (and `tmp/canvas-comments.json` has no open items for `deckId` when present), every `Kit Gap` is produced by an earlier task before tasks that consume it, and ephemeral `Prune on PR merge` decks have a cleanup task (or repo-documented retention rule).
   - In `sdd/SKILL.md` `### 1. Dispatch the implementer` & `### 3. Review the task`, and `task-reviewer-prompt.md` `[SPEC_CONSTRAINTS]`: pass relevant `## Design Reference` requirements (target artboard IDs, breakpoints, settled decisions, kit gaps, differences) plus `DESIGN.md` / `docs/agents/design-canvas.md` styling & wrapper constraints.
5. **`skills/code-review/SKILL.md`, `skills/requesting-code-review/code-reviewer.md` & `skills/pr/SKILL.md`:**
   - `code-review/SKILL.md`:
     - Step 3 (`Identify the standards sources`): explicitly include `DESIGN.md` and `docs/agents/design-canvas.md` when present in the repo (covering token/wrapper usage, inline-style/import guards, and zero prod-bundle canvas leakage).
     - Step 4 (`Spec sub-agent prompt`): when the spec contains `## Design Reference`, verify artboard coverage/states, settled decisions, `Kit Gaps` built in the kit rather than worked around ad-hoc in routes, documented `Differences`, and removal of ephemeral `Prune on PR merge` (`keep !== true`) feature decks.
   - `requesting-code-review/code-reviewer.md`: add a conditional **UI & Design System alignment** check under `## What to Check` covering `## Design Reference` fidelity, `DESIGN.md` / kit wrapper usage, and ephemeral canvas deck cleanup.
   - `pr/SKILL.md`: note under `### Evidence` that `design-canvas` PNG exports (e.g. `canvas:export` / headless Chrome artboard screenshots) provide S-tier visual evidence for UI PRs.

---

## 3. Seams & Interfaces

### Verified existing files & helpers in `ek-workflow`

- Dynamic skill discovery (no code edits required in installer/linker logic):
  - `bin/install.mjs`: `loadSkills(skillsDir)` scans `skills/*/SKILL.md` and parses YAML frontmatter `description:` via `parseSkillDescription(skillMdPath)` (supports plain, single/double-quoted, and `|` / `>` block scalars).
  - `link.sh`: loops `for dir in "$SKILLS_SRC"/*` checking `[ -f "$dir/SKILL.md" ]`.
- SDD task extractor compatibility:
  - `skills/sdd/scripts/task-brief`: extracts `### Task N:` blocks via `awk` matching `!infence && /^#+[ \t]+Task[ \t]+[0-9]+/` while toggling `infence` on `/^```/`. Every code fence inside spec task blocks must remain balanced.
- Codex CLI metadata convention across existing skills:
  - `skills/<skill-name>/agents/openai.yaml` with `interface.display_name` and `interface.short_description`.
- Hardcoded skill-count locations verified via `grep`:
  - `README.md` lines 3, 5, 56, 87 (`20` → `22`) and skill table lines 91, 94.
  - `package.json` line 4 (`"description"` `20` → `22`; keep `"version": "1.0.0"` unchanged; `"files"` array already excludes `docs/`).

### New & modified skill interfaces

- **New skill:** `skills/design-system/SKILL.md` (`name: design-system`) + `DESIGN-TEMPLATE.md` + `agents/openai.yaml`
- **New skill:** `skills/design-canvas/SKILL.md` (`name: design-canvas`) + `CONTRACT-TEMPLATE.md` + `CANVAS-ARCHITECTURE.md` + `HTML-FALLBACK-TEMPLATE.md` + `agents/openai.yaml`
- **Shared Markdown contract (`## Design Reference`):**
  - Produced by `design-canvas`, required by `brainstorm` and `grilling` for meaningful UI specs, consumed by `sdd` pre-flight/task dispatches and `code-review` / `requesting-code-review` spec compliance checks.
- **Shared repo-local contracts (optional in target repos):**
  - `DESIGN.md` (produced by `design-system`, read by `design-canvas`, `sdd`, `code-review`).
  - `docs/agents/design-canvas.md` (scaffolded from `CONTRACT-TEMPLATE.md`, read by `design-canvas`, `sdd`, `code-review`).

---

## 4. Build Order

### Task 1: Create `design-system` skill and `DESIGN-TEMPLATE.md`

- **Files:**
  - `skills/design-system/SKILL.md` (new)
  - `skills/design-system/DESIGN-TEMPLATE.md` (new)
  - `skills/design-system/agents/openai.yaml` (new)
- **Produces:**
  - `skills/design-system/SKILL.md` with YAML frontmatter (`name: design-system`, clear trigger `description`), pre-flight repo discovery, **Mode A: Extract** (audit CSS/tokens/Tailwind/fonts/breakpoints/wrappers → write root `DESIGN.md` → output drift/gap report without mutating product code), **Mode B: Create** (greenfield `❓ / ➡️` frontier rounds + optional `visual-companion` or standalone HTML preview cards → write root `DESIGN.md` + optional user-requested starter token stylesheet), and QA checklist.
  - `skills/design-system/DESIGN-TEMPLATE.md` with OpenDesign / Google Stitch / Paper.design YAML frontmatter (`name`, `defaultTheme`, `themes`, `breakpoints`, `stylingEngine`) and repo-agnostic sections (`Overview & Philosophy`, `Colors`, `Typography`, `Spacing & Layout`, `Surfaces, Borders & Motion`, `Components`, `Accessibility`, `Do's and Don'ts`).
  - `skills/design-system/agents/openai.yaml` (`display_name: "Design System"`, `short_description`).
- **Verify:**
  - `node bin/install.mjs --list | grep -E "design-system"`
  - `! grep -riE "amanuensis|deercreek|dcc-|ADR-0014|Silkscreen" skills/design-system`

### Task 2: Create `design-canvas` skill and portable canvas blueprints

- **Files:**
  - `skills/design-canvas/SKILL.md` (new)
  - `skills/design-canvas/CONTRACT-TEMPLATE.md` (new)
  - `skills/design-canvas/CANVAS-ARCHITECTURE.md` (new)
  - `skills/design-canvas/HTML-FALLBACK-TEMPLATE.md` (new)
  - `skills/design-canvas/agents/openai.yaml` (new)
- **Consumes:** `DESIGN.md` contract from Task 1 (`design-system` handoff when missing).
- **Produces:**
  - `skills/design-canvas/SKILL.md` defining: design-system pre-check (`DESIGN.md` / repo DS → invoke `design-system` if absent), 3-tier runtime resolution (Tier 1 `docs/agents/design-canvas.md` → Tier 2 offer dev-only canvas scaffold from `CONTRACT-TEMPLATE.md` + `CANVAS-ARCHITECTURE.md` → Tier 3 gitignored `tmp/design-canvas/<deck-id>/index.html` from `HTML-FALLBACK-TEMPLATE.md`), External Canvas / MCP Ingest (`Paper.design`, `Google Stitch`, `pen.dev` / `.pen`, `Kombai` treated as upstream visual drafts translated into real tokens/wrappers with `Kit Gaps` + `Differences` logged) & live solo-board overlay interop (`?board=<boardId>&theme=<theme>` for **Onlook** / DevTools), artboard coverage matrix (breakpoints, themes, dialogs, loading/empty/error/permission edge states, `Props`, spatial notes), inline comment resolution loop (`0` open comments required), ephemeral deck retention (`keep: true` vs `Prune on PR merge`), and canonical `## Design Reference` output format.
  - `skills/design-canvas/CONTRACT-TEMPLATE.md`: repo-agnostic template for `docs/agents/design-canvas.md` (including solo board URL note for **Onlook** / DevTools, paths table, retention rules, styling/lint guards, comments API, `## Design Reference`, Chrome/print export, dev-only bundle isolation).
  - `skills/design-canvas/CANVAS-ARCHITECTURE.md`: portable zero-dependency implementation blueprint covering dev-only bundler mounting, `CanvasDeck`/`CanvasBoard`/`CanvasComment` types, `formatDesignReferenceMarkdown`, `<iframe width>` isolation, origin-checked `postMessage` theme & `Props` controls (preserving pinned `board.theme`), atomic promise-queued `tmp/canvas-comments.json` store (loud corrupt-JSON failure, `/^[a-z0-9-]+$/` slug checks, `0..100` bounds), and `@media print` + fixed-argv `execFile` headless Chrome PNG/PDF export.
  - `skills/design-canvas/HTML-FALLBACK-TEMPLATE.md`: self-contained multi-artboard HTML/CSS template consuming `DESIGN.md` CSS custom properties inside sized `<iframe srcdoc>` viewports with theme switch, `Props` toggles, spatial notes, `@media print` page breaks, and headless Chrome capture command.
  - `skills/design-canvas/agents/openai.yaml` (`display_name: "Design Canvas"`, `short_description`).
- **Verify:**
  - `node bin/install.mjs --list | grep -E "design-canvas"`
  - `grep -q "configureServer" skills/design-canvas/CANVAS-ARCHITECTURE.md && grep -q "execFile" skills/design-canvas/CANVAS-ARCHITECTURE.md && grep -q "window.location.origin" skills/design-canvas/CANVAS-ARCHITECTURE.md`
  - `! grep -riE "amanuensis|deercreek|dcc-|ADR-0014|Silkscreen" skills/design-canvas`

### Task 3: Narrow `visual-companion` and wire UI-design gate into `brainstorm` and `grilling`

- **Files:**
  - `skills/visual-companion/SKILL.md`
  - `skills/brainstorm/SKILL.md`
  - `skills/grilling/SKILL.md`
- **Consumes:** `design-system`, `design-canvas`, and `## Design Reference` contracts from Tasks 1–2.
- **Produces:**
  - `skills/visual-companion/SKILL.md`: updated description and `## When to Use` scoped strictly to non-UI visuals (architecture diagrams, data-flow/state diagrams, conceptual A/B option cards, and optional greenfield aesthetic cards called by `design-system`), explicitly routing UI screen/flow mockups and PR handoffs to `design-canvas`.
  - `skills/brainstorm/SKILL.md`: preserves existing Bounded 1-at-a-time question style and Architectural section-by-section design presentation; adds Bounded UI ratchet note (`Kit Gaps` or multi-screen/state UI flows upgrade to Architectural or run a focused `design-canvas` deck approval); adds Architectural **UI-design gate (`design-canvas`)** between `Present design` approval and `Write unified spec` (checklist, DOT digraph, `## After the Design`, and `Spec Self-Review`) requiring `0` open review comments, `## Design Reference` in the spec, `Kit Gaps` scheduled as `### Task N:` blocks before consumers, and `keep !== true` ephemeral feature decks scheduled for pruning in the final `### Task N:` block by default.
  - `skills/grilling/SKILL.md`: adds the same **UI-design gate (`design-canvas`)** under `## After Shared Understanding` before writing the unified spec for meaningful UI work, and ports the explicit 6-point **Spec Self-Review** checklist (1. Placeholder scan, 2. Internal consistency, 3. Seams & interfaces check, 4. Review focus coverage, 5. Scope & ambiguity check, 6. Conditional UI `## Design Reference` check).
- **Verify:**
  - `grep -n "design-canvas" skills/visual-companion/SKILL.md skills/brainstorm/SKILL.md skills/grilling/SKILL.md`
  - `grep -n "Spec Self-Review" skills/grilling/SKILL.md`
  - `grep -q "one at a time" skills/brainstorm/SKILL.md && grep -q "Ask after each section" skills/brainstorm/SKILL.md`
  - `grep -n "Prune on PR merge" skills/brainstorm/SKILL.md skills/grilling/SKILL.md`

### Task 4: Wire `## Design Reference` and `DESIGN.md` into `sdd`, `code-review`, `requesting-code-review`, and `pr`

- **Files:**
  - `skills/sdd/SKILL.md`
  - `skills/sdd/task-reviewer-prompt.md`
  - `skills/code-review/SKILL.md`
  - `skills/requesting-code-review/code-reviewer.md`
  - `skills/pr/SKILL.md`
- **Consumes:** `## Design Reference`, `DESIGN.md`, and `docs/agents/design-canvas.md` contracts from Tasks 1–3.
- **Produces:**
  - `skills/sdd/SKILL.md` & `skills/sdd/task-reviewer-prompt.md`: `## Setup` treats `## Design Reference` as a binding spec contract and checks in pre-flight that `0` review comments remain open, every `Kit Gap` is produced by an earlier task before consuming tasks, and ephemeral `Prune on PR merge` decks have a cleanup task (or repo-override rule); implementer and task-reviewer `[SPEC_CONSTRAINTS]` carry `## Design Reference` + `DESIGN.md` / `docs/agents/design-canvas.md` rules for UI tasks.
  - `skills/code-review/SKILL.md`: Step 3 (`Identify the standards sources`) includes `DESIGN.md` and `docs/agents/design-canvas.md` when present (token/wrapper compliance, style/import lint guards, zero prod-bundle canvas leakage); Step 4 (`Spec sub-agent prompt`) checks `## Design Reference` compliance (artboards, breakpoints, settled decisions, `Kit Gaps` implemented in the kit rather than ad-hoc in routes, `Differences`, and pruning of `keep !== true` ephemeral feature decks).
  - `skills/requesting-code-review/code-reviewer.md`: adds conditional **UI & Design System alignment** bullets under `## What to Check` (`## Design Reference`, `DESIGN.md` tokens/wrappers, ephemeral deck cleanup, zero prod-bundle canvas leakage).
  - `skills/pr/SKILL.md`: adds a concise tip under `### Evidence` noting that `design-canvas` PNG exports provide S-tier visual evidence for UI PRs.
- **Verify:**
  - `grep -n "Design Reference" skills/sdd/SKILL.md skills/sdd/task-reviewer-prompt.md skills/code-review/SKILL.md skills/requesting-code-review/code-reviewer.md`
  - `grep -n "Prune on PR merge" skills/sdd/SKILL.md skills/code-review/SKILL.md skills/requesting-code-review/code-reviewer.md`
  - `grep -n "design-canvas" skills/code-review/SKILL.md skills/pr/SKILL.md`

### Task 5: Update `.gitignore`, `package.json`, and `README.md` and run full installer verification

- **Files:**
  - `.gitignore`
  - `package.json`
  - `README.md`
- **Consumes:** All 22 skills in `skills/`.
- **Produces:**
  - `.gitignore`: ignores `.worktrees/` and `.sdd/` alongside `.DS_Store`.
  - `package.json`: updates `"description"` from `20` to `22` skills while keeping `"version": "1.0.0"` unchanged.
  - `README.md`: updates skill count `20` → `22` (lines 3, 5, 56, 87), documents the `design-system` + `design-canvas` UI-design gate and `## Design Reference` spec section in `## Core Workflow`, updates the `Design & Interview` table row to include `design-system` and `design-canvas`, and updates `visual-companion`'s description in `Debug, Research & Utilities` to reflect non-UI diagrams and visual option cards.
- **Verify:**
  - `node -e 'const pkg = JSON.parse(require("node:fs").readFileSync("package.json", "utf8")); if (pkg.version !== "1.0.0" || !pkg.description.includes("22")) process.exit(1);'`
  - `node bin/install.mjs --list` (assert `Skills (22):` with non-empty descriptions for all 22 skills)
  - `node bin/install.mjs -y --dry-run`
  - `./link.sh --dry-run`
  - `bash -n link.sh install.sh`
  - `! grep -rn "20 agent workflow skills\|All 20 skills\|all 20 or\|Included Skills (20)" README.md package.json`
  - `! grep -riE "amanuensis|deercreek|dcc-|ADR-0014|Silkscreen" skills/ README.md package.json`

---

## 5. Review Focus

1. **Zero reference-repo leakage (`skills/`, `README.md`, `package.json`):** No identifier from Amanuensis (`amanuensis`, `deercreek`, `dcc-`, `ADR-0014`, `Silkscreen`, `vintage` as an assumed default theme) may appear anywhere in tracked skill files or templates. Verified by `grep -riE` in Tasks 1, 2, and 5.
2. **Security & bundle-isolation invariants in `CANVAS-ARCHITECTURE.md`:** Tier 2 scaffolding blueprints must explicitly preserve (a) dev-only server mounting (`configureServer` only, zero `dist/` leakage check), (b) slug allowlist validation (`/^[a-z0-9-]+$/`) + `execFile` fixed-argv Chrome invocation with zero shell interpolation, (c) atomic temp-then-rename comments persistence that throws on corrupt JSON rather than truncating, and (d) origin-checked (`event.origin === window.location.origin`) `postMessage` handling in `BoardHost`. Verified in Task 2 review.
3. **Frontmatter parser compatibility (`bin/install.mjs` + `link.sh`):** Every new and modified `SKILL.md` must parse cleanly through `parseSkillDescription()` in `bin/install.mjs` so `node bin/install.mjs --list` prints `Skills (22):` with non-empty descriptions for all 22 skills. Verified in Tasks 1, 2, and 5.
4. **Preservation of `brainstorm` interview & section-presentation flow:** Task 3 must NOT alter `brainstorm/SKILL.md`'s Bounded 1-at-a-time question style or Architectural section-by-section `Present design` flow — only adding the Bounded UI ratchet note and the Architectural `design-canvas` UI-design gate before `Write unified spec`, while `grilling/SKILL.md` receives both the UI-design gate and the explicit 6-point `Spec Self-Review`. Verified in Task 3 diff check.
5. **Ephemeral deck lifecycle consistency across planning, SDD & review:** `design-canvas`, `brainstorm`, `grilling`, `sdd`, `code-review`, and `requesting-code-review` must agree on the default retention rule (`keep: true` permanent decks stay; `keep !== true` / `Prune on PR merge` ephemeral feature decks are removed in the final `### Task N:` block of the build unless overridden by `docs/agents/design-canvas.md`). Verified across Tasks 2, 3, and 4.

---

## 6. Files & Acceptance Criteria

### Files

- **New (9):**
  - `docs/specs/2026-12-13-design-system-and-canvas.md`
  - `skills/design-system/SKILL.md`
  - `skills/design-system/DESIGN-TEMPLATE.md`
  - `skills/design-system/agents/openai.yaml`
  - `skills/design-canvas/SKILL.md`
  - `skills/design-canvas/CONTRACT-TEMPLATE.md`
  - `skills/design-canvas/CANVAS-ARCHITECTURE.md`
  - `skills/design-canvas/HTML-FALLBACK-TEMPLATE.md`
  - `skills/design-canvas/agents/openai.yaml`
- **Modified (11):**
  - `.gitignore`
  - `package.json`
  - `README.md`
  - `skills/visual-companion/SKILL.md`
  - `skills/brainstorm/SKILL.md`
  - `skills/grilling/SKILL.md`
  - `skills/sdd/SKILL.md`
  - `skills/sdd/task-reviewer-prompt.md`
  - `skills/code-review/SKILL.md`
  - `skills/requesting-code-review/code-reviewer.md`
  - `skills/pr/SKILL.md`

### Acceptance Criteria

- `node bin/install.mjs --list` reports `Skills (22):` with valid descriptions for `design-system`, `design-canvas`, and all 20 existing skills.
- `node bin/install.mjs -y --dry-run` and `./link.sh --dry-run` succeed with exit code `0`.
- `skills/` and `README.md` contain zero Amanuensis-specific names, prefixes, or assumptions.
- `design-system` supports both Extract and Create modes and ships an OpenDesign/Stitch/Paper-compatible `DESIGN-TEMPLATE.md`.
- `design-canvas` enforces the `DESIGN.md` pre-check, 3-tier resolution (`docs/agents/design-canvas.md` → dev-only scaffold blueprints → `tmp/design-canvas/` HTML/CSS fallback), solo-board live overlay interop (**Onlook** / DevTools), External Canvas / MCP draft translation (**Paper**, **Stitch**, **Pencil `.pen`**, **Kombai**), inline comment resolution (`0` open comments), and `## Design Reference` output.
- `brainstorm`, `grilling`, `sdd`, `code-review`, `requesting-code-review`, and `pr` enforce the UI-design gate, `## Design Reference` contract, `Kit Gaps` task ordering, and ephemeral deck pruning, with the 6-point Spec Self-Review ported into `grilling`.
- All commits use the repository owner's git identity with zero AI attribution.

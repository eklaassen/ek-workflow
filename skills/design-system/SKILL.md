---
name: design-system
description: "Use when a repo needs a DESIGN.md: auditing an existing frontend's tokens, themes, breakpoints and components into one spec, or defining a design system for a greenfield UI. Also use before design-canvas when no design system exists."
---

# Design System

Produce one canonical `DESIGN.md` at the repo root that people and coding agents (and tools such as OpenDesign, Google Stitch, and Paper.design) can all read. `DESIGN-TEMPLATE.md`, next to this file, is the schema.

## Discovery: facts before questions

Look these up yourself before asking the user anything:

- Root `DESIGN.md`, `AGENTS.md`, `docs/`
- CSS custom property files, theme stylesheets, Tailwind / PostCSS / theme configs
- Webfont declarations (`@font-face`, font packages, `<link>` tags)
- Breakpoint definitions (media queries, custom media, config keys)
- Lint rules that constrain styling or imports
- UI component directories and their wrappers

Then pick the mode from what you found:

| Found | Mode |
| --- | --- |
| Existing tokens, styles, or components | **A: Extract** |
| Nothing to extract (greenfield, or no design system) | **B: Create** |

Say which mode you picked and why, so the user can override it.

## Mode A: Extract

Synthesize or update the root `DESIGN.md` following `DESIGN-TEMPLATE.md`. Map:

- Raw palette values versus semantic tokens
- Typography roles, spacing scale, central breakpoints
- Radii, borders, shadows, and motion tokens
- Existing component wrappers, each with file path, props, variants, and interactive states
- Accessibility invariants already enforced
- Do's and Don'ts, including styling and lint guards

Record what the code does today. Where the code disagrees with itself, document the dominant convention and list the exceptions as drift. When updating an existing `DESIGN.md`, keep its deliberate rules unless the code or the user says they are obsolete.

**Report Token Drift & Gaps to the user**, with file paths:

- Hardcoded hex or px literals that bypass tokens
- Missing semantic roles
- Undocumented or duplicated components
- Contrast risks

Extraction never rewrites product code. Fixing drift is separate work that the user asks for.

## Mode B: Create

Settle the system in rounds, using the `grilling` format: ask every question whose prerequisites are settled, number them, give a recommendation for each, and wait. A "yes" accepts the recommendation.

```
❓ **Q1** - **<question title>**: <question and options>

➡️ <recommended answer>
```

Cover, in roughly this order:

1. Aesthetic direction, brand mood, and theme set (`defaultTheme` plus any alternates)
2. Styling engine (`vanilla-css-tokens`, `tailwind-tokens`, `css-modules`, etc.) and wrapper conventions
3. Semantic color roles (brand/action, surfaces and lines, text hierarchy, status tones) that meet WCAG 2.2 AA contrast
4. Typography scale (display, headings, body, UI, monospace data) and self-hosted versus system fonts
5. Spacing grid (4px or 8px rhythm), minimum hit targets (`>= 32px`), breakpoints, radii, elevation, and motion tokens

**Visual previews.** When seeing would settle an aesthetic, palette, or type question faster than describing it, offer 2-3 side-by-side preview cards:

- If the user accepts a browser companion, read `../visual-companion/SKILL.md` and follow it.
- Otherwise write a standalone HTML token preview sheet under `tmp/` (confirm with `git check-ignore tmp/` that it is ignored; if not, add it to the file `git rev-parse --git-path info/exclude` names, on its own line).

**Write** the root `DESIGN.md` from `DESIGN-TEMPLATE.md` once the decisions are confirmed. Scaffold starter CSS token stylesheets only when the user explicitly asks for them.

## QA checklist

Before handing back:

- [ ] Frontmatter has `name`, `defaultTheme`, `themes`, `breakpoints`, `stylingEngine`, and every theme listed is defined
- [ ] Every required template section is present; none holds a placeholder
- [ ] Every token, file path, and component named exists in the repo (Mode A) or was confirmed by the user (Mode B)
- [ ] Text and UI color pairs meet WCAG 2.2 AA in every theme, or the failure is listed as a gap
- [ ] Drift and gaps were reported to the user, and no product code changed

If another skill sent you here (for example `design-canvas`), return to it once `DESIGN.md` is written.

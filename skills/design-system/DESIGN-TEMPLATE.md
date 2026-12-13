---
name: <Project Name>
defaultTheme: light
themes:
  - light
  - dark
breakpoints:
  sm: 640
  md: 768
  lg: 1024
stylingEngine: vanilla-css-tokens
---

# <Project Name> Design System

<!--
Template notes (delete from the generated DESIGN.md):
- Replace every <placeholder> and the example values with the repo's real ones.
- Keep all `##` sections and their order. Write "None." under a subsection that does not apply.
- `breakpoints` values are CSS pixels. `themes` must include `defaultTheme`.
- Token names use `<ds-prefix>`; replace it with the repo's own prefix, or drop it.
-->

## Overview & Philosophy

<What the product should feel like, who it is for, and two or three principles that settle arguments.>

- **Source of truth:** <token stylesheet or config path>
- **Component directory:** <path>
- **Theme switching:** <mechanism, e.g. `data-theme` attribute on `<html>`>

## Colors

Product code uses semantic tokens. Raw palette values appear only in token definitions.

### Brand/Action

| Token | light | dark | Use |
| --- | --- | --- | --- |
| `--<ds-prefix>-action` | `#...` | `#...` | Primary buttons, links |
| `--<ds-prefix>-action-text` | `#...` | `#...` | Text on action fills |

### Surfaces & Lines

| Token | light | dark | Use |
| --- | --- | --- | --- |
| `--<ds-prefix>-surface` | `#...` | `#...` | Page background |
| `--<ds-prefix>-surface-raised` | `#...` | `#...` | Cards, dialogs |
| `--<ds-prefix>-line` | `#...` | `#...` | Borders, dividers |

### Text Roles

| Token | light | dark | Use |
| --- | --- | --- | --- |
| `--<ds-prefix>-text` | `#...` | `#...` | Body copy |
| `--<ds-prefix>-text-muted` | `#...` | `#...` | Secondary copy |

### Semantic Status

| Token | light | dark | Use |
| --- | --- | --- | --- |
| `--<ds-prefix>-success` | `#...` | `#...` | Confirmation |
| `--<ds-prefix>-warning` | `#...` | `#...` | Caution |
| `--<ds-prefix>-danger` | `#...` | `#...` | Errors, destructive actions |

## Typography

### Font Stacks & Weights

| Role | Stack | Weights | Loading |
| --- | --- | --- | --- |
| Display | `<font>, <fallbacks>` | <weights> | <self-hosted \| system> |
| Body / UI | `<font>, <fallbacks>` | <weights> | <self-hosted \| system> |
| Monospace data | `<font>, monospace` | <weights> | <self-hosted \| system> |

### Composite Type Scale

| Name | Size / line height | Weight | Stack | Use |
| --- | --- | --- | --- | --- |
| display | <px / lh> | <w> | Display | <use> |
| heading | <px / lh> | <w> | Display | <use> |
| body | <px / lh> | <w> | Body / UI | <use> |
| label | <px / lh> | <w> | Body / UI | <use> |
| data | <px / lh> | <w> | Monospace data | <use> |

## Spacing & Layout

### Base Spacing Scale

Base unit: <4px \| 8px>.

| Token | Value |
| --- | --- |
| `--<ds-prefix>-space-1` | <px> |
| `--<ds-prefix>-space-2` | <px> |
| `--<ds-prefix>-space-3` | <px> |
| `--<ds-prefix>-space-4` | <px> |

### Derived Gaps, Padding & Hit Targets

- Control padding: <tokens>
- Card and dialog padding: <tokens>
- Stack and section gaps: <tokens>
- Minimum hit target: 32px or larger

### Breakpoints

| Key | Min width | Layout change |
| --- | --- | --- |
| `sm` | 640px | <what changes> |
| `md` | 768px | <what changes> |
| `lg` | 1024px | <what changes> |

## Surfaces, Borders & Motion

### Radii & Borders

<Radius and border-width tokens, and which components use each.>

### Shadows & Focus Ring

<Elevation tokens, and the single focus-ring definition used by `:focus-visible`.>

### Motion

<Duration and easing tokens. State what happens under `prefers-reduced-motion: reduce`.>

## Components

Use these wrappers before writing new markup or classes. A missing primitive is a kit gap: build it here, not ad hoc in a screen.

### <Category, e.g. Actions>

| Component / class | Path | Props & variants | Required states |
| --- | --- | --- | --- |
| `<Button>` | `<path>` | <props, variants> | default, hover, focus-visible, active, disabled, loading |

### <Category, e.g. Forms>

| Component / class | Path | Props & variants | Required states |
| --- | --- | --- | --- |
| `<TextField>` | `<path>` | <props> | default, focus-visible, disabled, read-only, error |

### <Category, e.g. Overlays & Feedback>

| Component / class | Path | Props & variants | Required states |
| --- | --- | --- | --- |
| `<Dialog>` | `<path>` | <props> | open, closing, busy, error |

## Accessibility

- WCAG 2.2 AA contrast: 4.5:1 for body text, 3:1 for large text and UI boundaries, in every theme
- A visible `:focus-visible` ring on every interactive element
- Hit targets of at least 32px
- Every control has an accessible name; icon-only controls set one explicitly
- Modals trap focus, close on Escape, and return focus to the trigger
- Asynchronous status changes are announced through live regions
- Tests query by role and label, not by class name or test id where a role exists

## Do's and Don'ts

**Do**

- Use semantic tokens and the wrappers above
- <repo-specific rule>

**Don't**

- Hardcode colors or dimensions in product code
- <styling or lint guard, with the rule name that enforces it>

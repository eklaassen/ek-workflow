---
name: design-canvas
description: "Use when product UI needs to be designed or reviewed before it is built: new or reshaped screens, multi-state flows, layouts, dialogs, responsive changes, new components, or a UI handoff for a spec or PR. Produces multi-artboard decks, a review loop, and a Design Reference block."
---

# Design Canvas

Show the UI as a deck of artboards at real sizes, settle it with the user through review comments, and hand the build a `## Design Reference` it can be checked against.

For diagrams and conceptual option cards, read `../visual-companion/SKILL.md` and follow it instead.

## 1. Design-system gate

Check for a root `DESIGN.md`, or a design system documented in `AGENTS.md` or `docs/`. **If there is none, stop and run `design-system` first**, then come back. Artboards use real semantic tokens, never ad hoc values.

## 2. Resolve the runtime

Take the first tier that applies, and say which one.

**Tier 1: `docs/agents/design-canvas.md` exists.** Read it and `DESIGN.md` first. Follow it exactly: launch command, deck registry, board and deck types, real wrapper imports, lint and import rules, comments store, `Props` controls, export commands, and retention rules. It overrides the defaults below.

**Tier 2: a frontend kit and a dev bundler exist, but no contract.** Ask the user to choose:

1. **Bootstrap a dev-only canvas** plus `docs/agents/design-canvas.md`, from `CONTRACT-TEMPLATE.md` and `CANVAS-ARCHITECTURE.md`. Recommend this when the repo will keep getting UI work. Keep the scaffold in its own commit or PR, ahead of the feature
2. **Use the Tier 3 fallback** for this feature only

**Tier 3: no frontend kit, server-rendered templates, or the scaffold was declined.** Follow `HTML-FALLBACK-TEMPLATE.md`: one self-contained file at `tmp/design-canvas/<deck-id>/index.html`, gitignored without dirtying tracked files (`git check-ignore` first), with `DESIGN.md` tokens as CSS custom properties and every board in a sized `<iframe srcdoc>` so breakpoints evaluate at the board's width.

## 3. Upstream drafts and live overlays

Frames, `.pen` files, or generated markup from external tools or MCP servers (Paper.design, Google Stitch, pen.dev / Pencil, Kombai) are **upstream visual drafts**, not code:

- Rebuild them in the deck with `DESIGN.md` tokens and the repo's kit components
- Never paste their utility classes or inline hex into product code
- Log each missing primitive under **Kit Gaps**, and each deliberate departure from the draft under **Differences**

For live tweaking, give the user the solo-board URL (`?board=<boardId>&theme=<theme>`): a single un-chromed artboard that Onlook or browser DevTools can attach to on the local dev server.

## 4. Author the boards

Cover every row that applies, and say why you skipped any:

| Coverage | Boards |
| --- | --- |
| Breakpoints | Primary desktop and phone widths (e.g. 1440 and 360, or the repo's) |
| Themes | A global theme switch, plus pinned side-by-side boards where styling is theme-sensitive |
| Overlays | Dialogs and drawers, opened with `boolean` / `enum` `Props` controls (also roles and banners) |
| Edge states | Loading, empty, validation or error, read-only or permission-gated |
| Notes | A spatial note beside each row explaining the layout or interaction constraint |

`Props` controls are for exploring. PNG and PDF exports use each board's starting values, so give every state that must appear in an export its own board that starts in that state.

Use realistic content, including long names and large counts. Anything the kit cannot express is a Kit Gap: show it, and log it.

## 5. Review loop

1. Start or confirm the viewer, give the user the exact URL (or file path), and **wait**
2. Read the open comments: `tmp/canvas-comments.json` or `/__canvas/comments` (Tiers 1 and 2), or the user's terminal or JSON notes (Tier 3)
3. Update boards, decisions, and Kit Gaps. Mark each addressed comment `resolved`
4. Re-check the boards, then report what changed

Repeat until **0 comments are open** and the user approves the deck. Silence is not approval.

## 6. Retention

| Deck | Flag | Fate |
| --- | --- | --- |
| Permanent reference (e.g. primitives showcase) | `keep: true` | Stays |
| Feature deck | `keep` absent or `false` (**Prune on PR merge**) | Removed in the final `### Task N:` block of the build, or as the last implementation step when there is no spec |

`docs/agents/design-canvas.md` can override this.

- **Commit a Tier 1 or 2 feature deck** with the spec. Builds often run in a fresh worktree, which only sees committed files
- **Export before pruning:** if the PR will show canvas PNGs, export them before the deck is removed
- **A Tier 3 deck is untracked**, so it never reaches the build and needs no task. The spec's `## Design Reference` carries the decisions. Delete `tmp/design-canvas/<deck-id>/` once the PR merges
- **Review comments live in untracked `tmp/`**, so confirm `0` open comments where the deck was reviewed. The `### Open Review Comments` section is the record that travels

## 7. Output: `## Design Reference`

Every approved feature deck produces this block, from the canvas's Handoff copy button or written to match. Paste it into the spec, or keep it with the in-chat design when there is no spec.

```markdown
## Design Reference

- **Deck:** <Deck Title> (`<deck-id>`)
- **Retention:** Permanent reference | Prune on PR merge
- **Brief:** `<spec-or-brief-path>`

### Artboards

| Board ID | Title | Size |
| --- | --- | --- |
| `<board-id>` | <title> | <width> × <height> |

### Settled Decisions

- <decision>

### Kit Gaps

- <missing primitive or variant>

### Differences

- <deliberate mockup-versus-production difference>

### Open Review Comments

- None.
```

- Omit **Brief** when there is no brief file, and **Differences** when there are none
- Write `- None.` for empty Settled Decisions or Kit Gaps
- **Open Review Comments must be `- None.`** for the block to pass a UI-design gate

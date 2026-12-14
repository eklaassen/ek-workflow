# Repo contract template

Copy the block below to `docs/agents/design-canvas.md` when scaffolding a canvas (Tier 2). Replace every `<placeholder>`, and delete rows the repo does not have. The file must describe what was actually built: agents follow it literally.

```markdown
# Design canvas: `<app-dir>` dev viewer

Repo-local contract for <Project Name>'s dev-only multi-artboard design canvas. It renders the real component wrappers and tokens inside isolated `<iframe>` artboards.

## Launch and URLs

- **Start the viewer:** `<command>` (opens `<url>/canvas`)
- **Solo artboard:** `/canvas.html?board=<boardId>&theme=<theme>`. Visual overlays (Onlook, browser DevTools) attach to this route on the local dev server
- **Export frame:** `/canvas.html?frame=<boardId>&theme=<theme>`
- **Print view:** `/canvas.html?print=<deckId>&theme=<theme>`

## Key paths

| Purpose | Path |
| --- | --- |
| Deck registry | `<app-dir>/src/canvas/decks/index.ts` |
| Deck and board types | `<app-dir>/src/canvas/types.ts` |
| Tokens and CSS | `<path>` |
| Component wrappers | `<path>` |
| Design system spec | `DESIGN.md` |
| Review comments | `tmp/canvas-comments.json` (gitignored) |
| Exports | `tmp/canvas-exports/<deckId>/` (gitignored) |

## Decks and retention

1. Add a deck module under `<decks dir>` and register it in the deck registry
2. `deck.id` and every `board.id` match `/^[a-z0-9-]+$/`
3. Standard artboard widths: `<desktop>` and `<phone>`, plus `<width>` for dialogs and edge states
4. **Retention:** `keep: true` only for permanent reference decks. Feature decks omit `keep` and are removed (file deleted, unregistered) in the last task of the build that implements them

## Themes, kit, and lint rules

- **Themes:** `<themes>`, default `<theme>`. A board with `theme` set stays pinned
- **Breakpoints:** `<keys and px>`
- **Composition:** artboards compose from `<wrapper dir>` and `<class prefix>` classes. <Disallowed approaches, e.g. utility CSS or CSS-in-JS>
- **Style guard:** <lint rule that rejects raw values, and where viewer-only styles go>
- **Imports:** <module resolution rules>

## States, notes, and comments

- **Props controls:** `board.controls`, `boolean` or `enum`
- **Spatial notes:** `deck.notes`, placed beside the boards they explain
- **Comments:** pin in Comment mode. Stored in `tmp/canvas-comments.json`
  - `GET /__canvas/comments?deckId=<id>`
  - `POST /__canvas/comments` `{ deckId, boardId, xPct, yPct, text }`
  - `PATCH /__canvas/comments/:id` `{ status?, text? }`
  - `DELETE /__canvas/comments/:id`
  - Agents read the file or the API, and resolve addressed comments with `PATCH`

## Handoff

Fill `deck.handoff` (`briefPath?`, `decisions`, `kitGaps`, `differences?`) on every feature deck. **Copy Design Reference** in the toolbar produces the `## Design Reference` block to paste into the spec under `<spec path>`.

## Export

- **Browser:** open the print view and use the print dialog
- **Toolbar / API:** `POST /__canvas/export` `{ deckId, theme, format }` (`200 { outputDir, files }`, `501` without Chrome)
- **Headless Chrome CLI:** `<export command> -- <deckId> [--theme=<theme>] [--format=png|pdf|all]`. Set `CHROME_BIN` if Chrome is not found

## Dev-only isolation

The canvas middleware and HTML rewrite are mounted only in `<dev-server hook>`; `canvas.html` is not a build input. **Check:** `<build check command>` finds no canvas code in `<dist dir>`.
```

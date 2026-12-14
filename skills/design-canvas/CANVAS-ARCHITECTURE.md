# Dev-only canvas: implementation blueprint

For Tier 2: scaffolding a canvas inside a repo that has a frontend kit and a dev bundler. Adapt names, language, and framework to the repo. Add **no new runtime or build dependencies**. Examples use TypeScript and Vite; with another bundler, keep the invariants and change the hooks.

The sections marked **Invariant** are security or fidelity requirements. Keep them, and test them.

## Layout

```
<app-dir>/canvas.html                 # dev-only entry, never a build input
<app-dir>/src/canvas/
  main.tsx                            # routes: viewer, ?board=, ?frame=, ?print=
  types.ts
  decks/index.ts                      # deck registry
  CanvasApp.tsx                       # pan/zoom stage, toolbar, comment pins, Handoff
  BoardHost.tsx                       # one artboard, one document
  PrintDeckHost.tsx
  handoff.ts                          # formatDesignReferenceMarkdown
  comments-store.ts                   # node only
  dev-middleware.ts                   # node only
  export-runner.ts                    # node only
  canvas.css                          # viewer chrome
```

## Types

```ts
export type Theme = 'light' | 'dark'; // the themes in DESIGN.md
export type BoardControlDef =
  | { type: 'boolean'; label: string; default: boolean }
  | { type: 'enum'; label: string; options: string[]; default: string };
export type BoardControlValues = Record<string, boolean | string>;

export interface CanvasNote { id: string; x: number; y: number; maxWidth?: number; tone?: 'info' | 'warning'; title: string; body: string }

export interface CanvasBoard {
  id: string; title: string; width: number; height: number; x: number; y: number;
  theme?: Theme; // pinned: ignores the global theme switch
  controls?: Record<string, BoardControlDef>;
  render: (controls?: BoardControlValues) => ReactNode;
}

export interface CanvasDeck {
  id: string; title: string; description: string;
  boards: CanvasBoard[];
  notes?: CanvasNote[];
  handoff?: { briefPath?: string; decisions: string[]; kitGaps: string[]; differences?: string[] };
  keep?: boolean; // true: permanent reference. Otherwise pruned on PR merge.
}

export interface CanvasComment {
  id: string; deckId: string; boardId: string;
  xPct: number; yPct: number; text: string;
  status: 'open' | 'resolved'; createdAt: string;
}
```

`deck.id` and `board.id` match `/^[a-z0-9-]+$/`. Board ids are unique across decks.

Exports use each control's `default`, so a state that must appear in a PNG or PDF gets its own board whose control defaults to it.

Make sure `tmp/` is gitignored before the first run: review comments and exports are written there.

## Routes

| URL | Renders |
| --- | --- |
| `/canvas` | Viewer (rewrite to `/canvas.html` in dev) |
| `/canvas.html?board=<boardId>&theme=<theme>` | The board alone, un-chromed, in the top document. Visual overlays (Onlook, browser DevTools) attach here |
| `/canvas.html?frame=<boardId>&theme=<theme>` | One `<iframe width height>` of the `?board=` URL at 0,0. Used for PNG capture |
| `/canvas.html?print=<deckId>&theme=<theme>` | Every board, one per page |

## Invariant: dev-only isolation

Mount the HTML rewrite and the `/__canvas/*` API only in the dev-server hook:

```ts
function designCanvas(): Plugin {
  return {
    name: 'design-canvas',
    configureServer(server) {
      server.middlewares.use(rewriteCanvasHtml);
      server.middlewares.use(createCanvasApiMiddleware({ repoRoot }));
    },
    // no configurePreviewServer
  };
}
```

`canvas.html` never appears in `build.rolldownOptions.input` (`build.rollupOptions.input` before Vite 8). Add a build check that fails if production output contains canvas code:

```bash
# dist/ is the real output directory; `test -d` stops a wrong path from passing
npm run build && test -d dist && ! grep -rlE "__canvas|CanvasApp|canvas-comments" dist/ && test ! -e dist/canvas.html
```

## Invariant: iframe viewport and overlay fidelity

The viewer renders each board as a same-origin `<iframe src="/canvas.html?board=…" width={board.width} height={board.height}>` and scales the iframe's wrapper with a CSS transform on a pan/zoom stage. Never render boards as sized `div`s: `@media` queries would read the outer window, and `position: fixed` dialog scrims would cover the whole viewer.

## Invariant: origin-verified postMessage

The viewer sends theme and `Props` changes to board iframes with `window.location.origin` as the target origin:

```ts
frame.contentWindow?.postMessage({ type: 'canvas:theme', theme }, window.location.origin);
frame.contentWindow?.postMessage({ type: 'canvas:controls', boardId, values }, window.location.origin);
```

`BoardHost` checks the sender before reading the data:

```ts
function onMessage(event: MessageEvent<unknown>) {
  if (event.origin !== window.location.origin) return;
  if (event.source !== window.parent) return;
  if (!isPlainObject(event.data)) return;

  if (event.data.type === 'canvas:theme') {
    if (!board.theme && isTheme(event.data.theme)) applyTheme(event.data.theme); // pinned boards ignore it
    return;
  }
  if (event.data.type === 'canvas:controls') {
    if (event.data.boardId !== boardId) return;
    if (!isPlainObject(event.data.values)) return;
    applyDeclaredControls(board.controls, event.data.values); // drop unknown keys, wrong types, unlisted enum options
  }
}
```

A message sent before `BoardHost` is listening is lost. After attaching its listener, `BoardHost` posts `{ type: 'canvas:ready', boardId }` to `window.parent` (same target origin); the viewer checks origin the same way and replies with the current theme and that board's values.

## Invariant: atomic comments store

`tmp/canvas-comments.json` holds `{ "version": 1, "comments": [...] }`.

- `deckId` and `boardId` match `/^[a-z0-9-]+$/` and name a registered deck and board
- `xPct`, `yPct` are finite numbers in `0..100` (the client clamps clicks; the server rejects anything outside)
- `text` is `1..2000` characters after trimming
- A missing file reads as `[]`. Corrupt JSON or a wrong shape **throws**: treating it as empty would let the next write erase every comment
- Writes go to a temp file then `rename`, serialized through an in-process promise queue

```ts
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const next = queue.then(task, task);
  queue = next.catch(() => undefined);
  return next;
}

async function write(filePath: string, comments: CanvasComment[]) {
  await mkdir(dirname(filePath), { recursive: true });
  const temp = `${filePath}.tmp.${randomUUID()}`;
  await writeFile(temp, `${JSON.stringify({ version: 1, comments }, null, 2)}\n`);
  await rename(temp, filePath);
}
// every mutation: enqueue(async () => write(path, change(await read(path))))
```

API:

| Request | Response |
| --- | --- |
| `GET /__canvas/comments?deckId=<id>` | `200 { comments }` |
| `POST /__canvas/comments` `{ deckId, boardId, xPct, yPct, text }` | `201 { comment }` |
| `PATCH /__canvas/comments/:id` `{ status?, text? }` | `200 { comment }` or `404` |
| `DELETE /__canvas/comments/:id` | `204` or `404` |
| `POST /__canvas/export` `{ deckId, theme, format }` | `200 { outputDir, files }`, `501` without Chrome |

## Invariant: reject cross-site writes

A dev server is reachable from any page open in the same browser. On every mutating request:

- Reject `Sec-Fetch-Site` values other than `same-origin` and `none`
- If `Origin` is present, require a loopback host on the server's own port
- Require `Content-Type: application/json` (except `DELETE`)
- Cap the body size (64 KiB is plenty)

## Handoff formatter

`formatDesignReferenceMarkdown(deck, comments): string` backs the toolbar's **Copy Design Reference** button and emits the block defined in `SKILL.md`:

- `Retention` is `Permanent reference` when `deck.keep === true`, else `Prune on PR merge`
- Empty lists render as `- None.`; `### Differences` is omitted when empty
- Collapse newlines in free text and escape `|` in table cells
- `### Open Review Comments` lists only this deck's `open` comments as ``- [`boardId` @ x%, y%] text``

## PNG and PDF export

No screenshot library. Print styles:

```css
@media print {
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .print-board { break-after: page; }
}
```

`PrintDeckHost` renders each board as an exact-size iframe and injects `@page { size: <max width>px <max height>px; margin: 0; }`.

### Invariant: fixed-argv Chrome

Validate `deckId` and `boardId` against the registry and the slug pattern, and `theme` and `format` against allowlists, **before** building arguments. Invoke Chrome with `execFile` from `node:child_process` and an argument array. Never build a shell string.

```ts
execFile(chrome, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=2500',
  `--window-size=${board.width},${board.height}`,
  `--screenshot=${outFile}`,
  `${origin}/canvas.html?frame=${board.id}&theme=${encodeURIComponent(board.theme ?? theme)}`,
], { timeout: 30_000 }, callback);

execFile(chrome, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=2500',
  `--print-to-pdf=${pdfFile}`,
  `${origin}/canvas.html?print=${deck.id}&theme=${encodeURIComponent(theme)}`,
], { timeout: 30_000 }, callback);
```

Capture PNGs from `?frame=`, not `?board=`: headless Chrome does not make its viewport narrower than about 500px, so a 360px board screenshotted directly is a cropped 500px layout.

Resolve Chrome from `CHROME_BIN`, then the platform's usual locations and `PATH`. After each run, check that the output file exists and is not empty. Write to `tmp/canvas-exports/<deckId>/`.

## Verify the scaffold

- Unit tests: comments store (missing file, corrupt file, concurrent writes, bounds), middleware (cross-site and wrong-content-type rejected), formatter, export argument builders, `BoardHost` ignoring a foreign-origin message
- Build check: no canvas code in `dist/`
- By eye: a phone board shows the phone layout, a dialog scrim stays inside its board, and an exported phone PNG matches the viewer

# HTML/CSS fallback deck (Tier 3)

A single self-contained file, no build step and no dependencies. Copy the block below to `tmp/design-canvas/<deck-id>/index.html` and edit the parts marked `EDIT`.

Each artboard is an `<iframe srcdoc>` at its exact pixel size, so `@media` rules and fixed-position dialog scrims respond to the board, not to the outer window.

## Before writing

```bash
# run from the repo root; the leading newline protects a last line with no newline
git check-ignore -q tmp/design-canvas/probe || printf '\ntmp/design-canvas/\n' >> "$(git rev-parse --git-path info/exclude)"
```

The repo's `info/exclude` file keeps the deck untracked without editing a tracked file.

## What to edit

| Block | Put there |
| --- | --- |
| `#board-css` | `DESIGN.md` tokens as CSS custom properties (one block per theme), then the screen styles |
| `DECK`, `THEMES` | Deck id, title, retention, theme names from `DESIGN.md` (first is the default) |
| `ROWS` | Boards with `id`, `title`, `width`, `height`, optional `theme` (pins it), `controls`, and `values` (starting state), plus a spatial `note` per row |

Board ids must match `/^[a-z0-9-]+$/`. `render(props)` returns the board's body markup. Exports use each board's starting state, so give every state that must be exported its own board with `values`.

## Template

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Design canvas</title>
<style>
  /* Viewer chrome only. Artboard styles belong in #board-css. */
  body { margin: 0; font-family: system-ui, sans-serif; background: #e8e8ec; color: #1b1b1f; }
  header { position: sticky; top: 0; z-index: 1; display: flex; gap: 16px; align-items: center; padding: 8px 16px; background: #fff; border-bottom: 1px solid #ccc; }
  main { padding: 24px; width: max-content; }
  .row { display: flex; gap: 32px; align-items: flex-start; margin-bottom: 48px; }
  .note { width: 260px; padding: 12px; background: #fff6c9; border: 1px solid #c9a227; }
  .note h3 { margin: 0 0 4px; font-size: 14px; }
  .note p { margin: 0; font-size: 13px; }
  .board h2 { margin: 0 0 4px; font-size: 14px; }
  .controls { display: flex; gap: 12px; margin-bottom: 8px; font-size: 13px; min-height: 24px; }
  iframe { display: block; border: 1px solid #999; background: #fff; }
  .solo header, .solo .note, .solo h2, .solo .controls { display: none; }
  .solo main { padding: 0; }
  .solo .row { margin: 0; }
  .solo iframe { border: 0; }
  .print header, .print .note, .print h2, .print .controls { display: none; }
  .print main { padding: 0; }
  .print .row { display: block; margin: 0; }
  .print .board { break-after: page; }
  .print iframe { border: 0; }
  @media print {
    * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    header, .note, h2, .controls { display: none; }
    body { background: none; }
    main { padding: 0; }
    .row { display: block; margin: 0; }
    .board { break-after: page; }
    iframe { border: 0; }
  }
</style>
</head>
<body>
<header>
  <strong id="deck-title"></strong>
  <label>Theme <select id="theme"></select></label>
  <a id="print-link" href="?print=1">Print view</a>
</header>
<main id="stage"></main>

<!-- EDIT: DESIGN.md tokens, then screen styles -->
<script type="text/plain" id="board-css">
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  :root { --surface: #ffffff; --text: #1b1b1f; --line: #c7c7cc; --action: #1d4ed8; --action-text: #ffffff; }
  :root[data-theme="dark"] { --surface: #17171a; --text: #f2f2f5; --line: #3a3a40; --action: #8ab4ff; --action-text: #0b1220; }
  body { margin: 0; min-height: 100vh; font-family: system-ui, sans-serif; background: var(--surface); color: var(--text); }
  .screen { padding: 24px; }
  .toolbar { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--line); padding-bottom: 12px; }
  button { min-height: 32px; padding: 0 12px; border: 0; background: var(--action); color: var(--action-text); }
  button:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
  .scrim { position: fixed; inset: 0; display: grid; place-items: center; background: rgb(0 0 0 / 50%); }
  .dialog { width: min(420px, calc(100vw - 32px)); padding: 24px; background: var(--surface); border: 1px solid var(--line); }
  @media (max-width: 640px) {
    .screen { padding: 12px; }
    .toolbar { flex-direction: column; align-items: stretch; gap: 8px; }
  }
</script>

<script>
// EDIT: deck metadata and themes (first theme is the default)
const DECK = { id: 'example-deck', title: 'Example deck', keep: false };
const THEMES = ['light', 'dark'];

const controls = {
  state: { type: 'enum', label: 'State', options: ['ready', 'loading', 'empty', 'error', 'read-only'], default: 'ready' },
  dialog: { type: 'boolean', label: 'Dialog open', default: false },
};

// EDIT: screen markup
function screen(props) {
  const body = {
    ready: '<p>Content rows go here.</p>',
    loading: '<p role="status">Loading…</p>',
    empty: '<p>Nothing yet. Create the first item.</p>',
    error: '<p role="alert">Could not load. Try again.</p>',
    'read-only': '<p>You can view this but not change it.</p>',
  }[props.state];
  const action = props.state === 'read-only' ? '' : '<button type="button">New item</button>';
  const dialog = props.dialog
    ? '<div class="scrim"><div class="dialog" role="dialog" aria-label="New item"><h2>New item</h2><button type="button">Save</button></div></div>'
    : '';
  return `<div class="screen"><div class="toolbar"><h1>Items</h1>${action}</div>${body}</div>${dialog}`;
}

// EDIT: rows of boards, each with a spatial decision note
const ROWS = [
  {
    note: { title: 'Layout', body: 'The toolbar stacks at 640px and below.' },
    boards: [
      { id: 'items-desktop', title: 'Desktop', width: 1440, height: 900, controls, render: screen },
      { id: 'items-phone', title: 'Phone', width: 360, height: 740, controls, render: screen },
    ],
  },
  {
    note: { title: 'States', body: 'Each exported state has its own board.' },
    boards: [
      { id: 'items-error', title: 'Load error', width: 360, height: 740, controls, values: { state: 'error' }, render: screen },
      { id: 'items-dialog', title: 'New item dialog', width: 960, height: 600, controls, values: { dialog: true }, render: screen },
    ],
  },
  {
    note: { title: 'Themes', body: 'Both boards are pinned for side-by-side comparison.' },
    boards: THEMES.map((theme) => ({ id: `items-${theme}`, title: `Pinned ${theme}`, width: 960, height: 600, theme, controls, render: screen })),
  },
];

// Viewer. No edits needed below this line.
const params = new URLSearchParams(location.search);
const solo = params.get('board');
const printing = params.get('print') === '1';
let theme = THEMES.includes(params.get('theme')) ? params.get('theme') : THEMES[0];
const boardCss = document.getElementById('board-css').textContent;
const stage = document.getElementById('stage');
const frames = [];

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function paint({ frame, board, values }) {
  frame.srcdoc = `<!doctype html><html lang="en" data-theme="${board.theme ?? theme}"><head><meta charset="utf-8"><style>${boardCss}</style></head><body>${board.render(values)}</body></html>`;
}

function renderBoard(board) {
  const defaults = Object.entries(board.controls ?? {}).map(([key, def]) => [key, def.default]);
  const values = { ...Object.fromEntries(defaults), ...board.values };
  const frame = el('iframe', { title: board.title, width: board.width, height: board.height });
  const entry = { frame, board, values };
  const bar = el('div', { className: 'controls' });
  for (const [key, def] of Object.entries(board.controls ?? {})) {
    const input = def.type === 'boolean'
      ? el('input', { type: 'checkbox', checked: values[key] })
      : el('select', {}, ...def.options.map((option) => el('option', { value: option, textContent: option })));
    if (def.type === 'enum') input.value = values[key];
    input.addEventListener('change', () => {
      values[key] = def.type === 'boolean' ? input.checked : input.value;
      paint(entry);
    });
    bar.append(el('label', {}, `${def.label} `, input));
  }
  frames.push(entry);
  paint(entry);
  const heading = el('h2', { textContent: `${board.title} (${board.id}, ${board.width} × ${board.height})` });
  return el('div', { className: 'board' }, heading, bar, frame);
}

const boards = ROWS.flatMap((row) => row.boards);
document.title = `Design canvas: ${DECK.title}`;
document.getElementById('deck-title').textContent = DECK.title;

if (solo) {
  document.body.classList.add('solo');
  const board = boards.find((candidate) => candidate.id === solo);
  stage.append(board ? renderBoard(board) : el('p', { textContent: 'Unknown board id' }));
} else {
  if (printing) {
    document.body.classList.add('print');
    const width = Math.max(...boards.map((board) => board.width));
    const height = Math.max(...boards.map((board) => board.height));
    document.head.append(el('style', { textContent: `@page { size: ${width}px ${height}px; margin: 0; }` }));
  }
  for (const row of ROWS) {
    const note = el('aside', { className: 'note' }, el('h3', { textContent: row.note.title }), el('p', { textContent: row.note.body }));
    stage.append(el('section', { className: 'row' }, note, ...row.boards.map(renderBoard)));
  }
}

const select = document.getElementById('theme');
select.append(...THEMES.map((name) => el('option', { value: name, textContent: name })));
select.value = theme;
select.addEventListener('change', () => {
  theme = select.value;
  frames.filter(({ board }) => !board.theme).forEach(paint);
  linkPrintView();
});
function linkPrintView() {
  document.getElementById('print-link').href = `?print=1&theme=${encodeURIComponent(theme)}`;
}
linkPrintView();
</script>
</body>
</html>
```

## Review

Open the file (`open tmp/design-canvas/<deck-id>/index.html`) and give the user the absolute path. This tier has no comment pins: the user replies in the terminal or with JSON notes such as `{"boardId": "items-phone", "text": "..."}`. Track each note until it is resolved.

## PNG and PDF export (optional)

Set `CHROME` to a Chrome or Chromium binary, then:

```bash
CHROME="${CHROME_BIN:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
DECK_DIR="$PWD/tmp/design-canvas/<deck-id>"
mkdir -p "$DECK_DIR/exports"

# One board: window size equals the board size
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=2500 \
  --window-size=1440,900 --screenshot="$DECK_DIR/exports/items-desktop.png" \
  "file://$DECK_DIR/index.html?board=items-desktop&theme=light"

# Whole deck, one board per page
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=2500 \
  --print-to-pdf="$DECK_DIR/exports/deck.pdf" \
  "file://$DECK_DIR/index.html?print=1&theme=light"
```

Percent-encode spaces and `#` in the `file://` path if the repo path has them.

Headless Chrome does not make its viewport narrower than about 500px: `--window-size=360,740` yields a 360px image cropped from a 500px layout. The `?board=` view renders the board inside an exact-size iframe for that reason. Keep it that way, or phone boards export with the wrong layout.

#!/usr/bin/env node

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import readlinePromises from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const GITLAB_URL = 'https://gitlab.com/eklaassen/ek-workflow.git';
const GITHUB_URL = 'https://github.com/eklaassen/ek-workflow.git';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACKAGE_ROOT = process.env.EK_WORKFLOW_SOURCE_DIR
  ? path.resolve(process.env.EK_WORKFLOW_SOURCE_DIR)
  : path.resolve(__dirname, '..');

const HOME = os.homedir();

const HARNESSES = [
  {
    id: 'claude',
    label: 'Claude Code',
    detectDir: path.join(HOME, '.claude'),
    destDir: path.join(HOME, '.claude', 'skills'),
  },
  {
    id: 'opencode',
    label: 'OpenCode',
    detectDir: path.join(HOME, '.config', 'opencode'),
    destDir: path.join(HOME, '.config', 'opencode', 'skills'),
  },
  {
    id: 'antigravity',
    label: 'Antigravity',
    detectDir: path.join(HOME, '.gemini', 'config'),
    destDir: path.join(HOME, '.gemini', 'config', 'skills'),
  },
  {
    id: 'hermes',
    label: 'Hermes',
    detectDir: path.join(HOME, '.hermes', 'skills'),
    destDir: path.join(HOME, '.hermes', 'skills', 'ek-workflow'),
    hermesDescription: true,
  },
  {
    id: 'codex',
    label: 'Codex CLI',
    detectDir: path.join(HOME, '.codex'),
    destDir: path.join(HOME, '.codex', 'skills'),
  },
  {
    id: 'cursor',
    label: 'Cursor',
    detectDir: path.join(HOME, '.cursor'),
    destDir: path.join(HOME, '.cursor', 'skills'),
  },
  {
    id: 'copilot',
    label: 'GitHub Copilot',
    detectDir: path.join(HOME, '.copilot'),
    destDir: path.join(HOME, '.copilot', 'skills'),
  },
  {
    id: 'windsurf',
    label: 'Windsurf',
    detectDir: path.join(HOME, '.windsurf'),
    destDir: path.join(HOME, '.windsurf', 'skills'),
  },
  {
    id: 'agents',
    label: 'Universal (~/.agents/skills)',
    detectDir: path.join(HOME, '.agents', 'skills'),
    destDir: path.join(HOME, '.agents', 'skills'),
    optInOnly: true,
  },
];

const USE_COLOR = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;
const c = {
  reset: (s) => (USE_COLOR ? `\x1b[0m${s}\x1b[0m` : s),
  bold: (s) => (USE_COLOR ? `\x1b[1m${s}\x1b[0m` : s),
  dim: (s) => (USE_COLOR ? `\x1b[2m${s}\x1b[0m` : s),
  cyan: (s) => (USE_COLOR ? `\x1b[36m${s}\x1b[0m` : s),
  green: (s) => (USE_COLOR ? `\x1b[32m${s}\x1b[0m` : s),
  yellow: (s) => (USE_COLOR ? `\x1b[33m${s}\x1b[0m` : s),
  red: (s) => (USE_COLOR ? `\x1b[31m${s}\x1b[0m` : s),
};

function expandHome(p) {
  if (!p) return p;
  if (p === '~') return HOME;
  if (p.startsWith('~/') || p.startsWith('~\\')) {
    return path.join(HOME, p.slice(2));
  }
  return p;
}

function shortenHome(p) {
  if (!p) return p;
  if (p === HOME) return '~';
  const prefix = HOME.endsWith(path.sep) ? HOME : HOME + path.sep;
  if (p.startsWith(prefix)) {
    return '~' + path.sep + p.slice(prefix.length);
  }
  return p;
}

function isDir(p) {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function isFile(p) {
  try {
    return fs.statSync(p).isFile();
  } catch {
    return false;
  }
}

function lstatOrNull(p) {
  try {
    return fs.lstatSync(p);
  } catch (err) {
    if (err && err.code === 'ENOENT') return null;
    throw err;
  }
}

function isEphemeralSource(root) {
  const resolved = path.resolve(root);
  const normalized = resolved.replaceAll('\\', '/');
  const tmpResolved = path.resolve(os.tmpdir());
  if (
    resolved === tmpResolved ||
    resolved.startsWith(tmpResolved + path.sep) ||
    normalized.includes('/_npx/') ||
    normalized.includes('/pnpm/dlx/') ||
    normalized.includes('/dlx/') ||
    normalized.includes('/.bun/install/cache/') ||
    normalized.startsWith('/tmp/') ||
    normalized.startsWith('/var/folders/') ||
    resolved.includes('\\Temp\\')
  ) {
    return true;
  }
  return false;
}

function parseSkillDescription(skillMdPath) {
  let content;
  try {
    content = fs.readFileSync(skillMdPath, 'utf8');
  } catch {
    return '';
  }

  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!fmMatch) return '';
  const lines = fmMatch[1].split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const match = line.match(/^description:\s*(.*)$/);
    if (!match) continue;

    const rest = match[1].trim();
    if (rest === '|' || rest === '|-' || rest === '>' || rest === '>-') {
      const blockLines = [];
      for (let j = i + 1; j < lines.length; j += 1) {
        const next = lines[j];
        if (next.trim() === '') {
          blockLines.push('');
          continue;
        }
        if (/^[A-Za-z0-9_-]+:\s*/.test(next) && !/^\s/.test(next)) {
          break;
        }
        if (!/^\s+/.test(next)) break;
        blockLines.push(next.trim());
      }
      return blockLines.join(' ').replace(/\s+/g, ' ').trim();
    }

    if (rest.startsWith('"') && rest.endsWith('"') && rest.length >= 2) {
      return rest
        .slice(1, -1)
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\')
        .replace(/\s+/g, ' ')
        .trim();
    }

    if (rest.startsWith("'") && rest.endsWith("'") && rest.length >= 2) {
      return rest.slice(1, -1).replace(/''/g, "'").replace(/\s+/g, ' ').trim();
    }

    return rest.replace(/\s+/g, ' ').trim();
  }

  return '';
}

function loadSkills(skillsDir) {
  if (!isDir(skillsDir)) {
    throw new Error(`Missing skills directory: ${skillsDir}`);
  }
  const entries = fs.readdirSync(skillsDir, { withFileTypes: true });
  const skills = [];
  for (const entry of entries) {
    if (!entry.isDirectory() && !entry.isSymbolicLink()) continue;
    const skillDir = path.join(skillsDir, entry.name);
    const skillMd = path.join(skillDir, 'SKILL.md');
    if (!isFile(skillMd)) continue;
    skills.push({
      name: entry.name,
      description: parseSkillDescription(skillMd),
      srcDir: skillDir,
    });
  }
  skills.sort((a, b) => a.name.localeCompare(b.name));
  if (skills.length === 0) {
    throw new Error(`No skills containing SKILL.md found in ${skillsDir}`);
  }
  return skills;
}

function detectHarnesses() {
  return HARNESSES.map((h) => ({
    ...h,
    detected: !h.optInOnly && isDir(h.detectDir),
  }));
}

function truncate(text, maxLen) {
  if (!text) return '';
  if (text.length <= maxLen) return text;
  return text.slice(0, Math.max(0, maxLen - 1)).trimEnd() + '…';
}

function printUsage() {
  console.log(`Usage: ek-workflow [options]

Interactive wizard to install ek-workflow skills into coding agent harnesses.
Without flags in a TTY, launches an interactive selector. Pass -y for defaults.

Options:
  -y, --yes              Non-interactive mode (accept smart defaults + flags)
  --dry-run              Preview planned actions without changing files
  --force                Replace existing entries at destination
  --scope <mode>         Install scope: global | project (default: global)
  --project <dir>        Target project dir (implies --scope project, default method: copy)
  --method <mode>        Install method: symlink | copy (defaults: global=symlink, project=copy)
  --agents <csv>         Comma-separated harness IDs (repeatable --agent <id> also works)
  --agent <id>           Target a specific harness ID (repeatable)
  --skills <csv|all>     Comma-separated skill names, or "all" (default: all)
  --dir <path>           Persistent clone path when symlinking from npx (default: ~/projects/ek-workflow)
  --list                 List available skills and detected harnesses, then exit
  -h, --help             Show this help message

Harness IDs:
  claude, opencode, antigravity, hermes, codex, cursor, copilot, windsurf, agents`);
}

function parseArgs(argv) {
  const opts = {
    yes: false,
    dryRun: false,
    force: false,
    scope: null,
    projectDir: null,
    method: null,
    agents: [],
    skills: null,
    cloneDir: null,
    list: false,
    help: false,
  };

  function requireValue(flag, i, inlineVal) {
    if (inlineVal !== undefined) {
      if (!inlineVal) {
        throw new Error(`${flag} requires a value`);
      }
      return { val: inlineVal, nextIndex: i };
    }
    if (i + 1 >= argv.length || !argv[i + 1] || argv[i + 1].startsWith('-')) {
      throw new Error(`${flag} requires a value`);
    }
    return { val: argv[i + 1], nextIndex: i + 1 };
  }

  for (let i = 0; i < argv.length; i += 1) {
    const raw = argv[i];
    const eqIdx = raw.indexOf('=');
    const flag = eqIdx > -1 && raw.startsWith('--') ? raw.slice(0, eqIdx) : raw;
    const inlineVal = eqIdx > -1 && raw.startsWith('--') ? raw.slice(eqIdx + 1) : undefined;

    switch (flag) {
      case '-y':
      case '--yes':
        opts.yes = true;
        break;
      case '--dry-run':
        opts.dryRun = true;
        break;
      case '--force':
        opts.force = true;
        break;
      case '--list':
        opts.list = true;
        break;
      case '-h':
      case '--help':
        opts.help = true;
        break;
      case '--scope': {
        const { val, nextIndex } = requireValue('--scope', i, inlineVal);
        i = nextIndex;
        if (val !== 'global' && val !== 'project') {
          throw new Error(`Invalid --scope "${val}". Expected "global" or "project".`);
        }
        opts.scope = val;
        break;
      }
      case '--project': {
        const { val, nextIndex } = requireValue('--project', i, inlineVal);
        i = nextIndex;
        opts.projectDir = val;
        opts.scope = 'project';
        break;
      }
      case '--method': {
        const { val, nextIndex } = requireValue('--method', i, inlineVal);
        i = nextIndex;
        if (val !== 'symlink' && val !== 'copy') {
          throw new Error(`Invalid --method "${val}". Expected "symlink" or "copy".`);
        }
        opts.method = val;
        break;
      }
      case '--agents': {
        const { val, nextIndex } = requireValue('--agents', i, inlineVal);
        i = nextIndex;
        for (const item of val.split(',')) {
          const trimmed = item.trim();
          if (trimmed) opts.agents.push(trimmed);
        }
        break;
      }
      case '--agent': {
        const { val, nextIndex } = requireValue('--agent', i, inlineVal);
        i = nextIndex;
        const trimmed = val.trim();
        if (trimmed) opts.agents.push(trimmed);
        break;
      }
      case '--skills': {
        const { val, nextIndex } = requireValue('--skills', i, inlineVal);
        i = nextIndex;
        if (val.trim().toLowerCase() === 'all') {
          opts.skills = 'all';
        } else {
          const list = val
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          if (list.length === 0) {
            throw new Error('--skills requires at least one skill name or "all"');
          }
          opts.skills = Array.isArray(opts.skills) ? [...opts.skills, ...list] : list;
        }
        break;
      }
      case '--dir': {
        const { val, nextIndex } = requireValue('--dir', i, inlineVal);
        i = nextIndex;
        opts.cloneDir = expandHome(val);
        break;
      }
      default:
        throw new Error(`Unknown option: ${raw}`);
    }
  }

  return opts;
}

function validateAgents(requestedIds, harnesses) {
  const validIds = new Set(harnesses.map((h) => h.id));
  const unique = [];
  const seen = new Set();
  for (const id of requestedIds) {
    if (!validIds.has(id)) {
      throw new Error(
        `Unknown harness "${id}". Valid IDs: ${harnesses.map((h) => h.id).join(', ')}`,
      );
    }
    if (!seen.has(id)) {
      seen.add(id);
      unique.push(id);
    }
  }
  return unique;
}

function validateSkills(requestedSkills, availableSkills) {
  if (!requestedSkills || requestedSkills === 'all') {
    return availableSkills.map((s) => s.name);
  }
  const validNames = new Set(availableSkills.map((s) => s.name));
  const unique = [];
  const seen = new Set();
  for (const name of requestedSkills) {
    if (!validNames.has(name)) {
      throw new Error(
        `Unknown skill "${name}". Run with --list to see available skills.`,
      );
    }
    if (!seen.has(name)) {
      seen.add(name);
      unique.push(name);
    }
  }
  return unique;
}

function printList(harnesses, skills) {
  console.log(c.bold('Harnesses:'));
  for (const h of harnesses) {
    const status = h.optInOnly
      ? c.dim('(opt-in)')
      : h.detected
        ? c.green('(detected)')
        : c.dim('(not detected)');
    console.log(`  ${h.id.padEnd(13)} ${h.label.padEnd(28)} ${status}  ${c.dim(shortenHome(h.destDir))}`);
  }
  console.log('');
  console.log(c.bold(`Skills (${skills.length}):`));
  for (const s of skills) {
    const desc = truncate(s.description, 72);
    console.log(`  ${c.cyan(s.name.padEnd(32))} ${c.dim(desc)}`);
  }
}

// --- Zero-dependency TTY UI helpers ---

let activeCleanup = null;

function restoreTerminal() {
  if (activeCleanup) {
    try {
      activeCleanup();
    } catch {
      // ignore cleanup errors on exit
    }
    activeCleanup = null;
  }
  if (process.stdout.isTTY) {
    process.stdout.write('\x1b[?25h');
  }
}

process.on('SIGINT', () => {
  restoreTerminal();
  console.log('\nCancelled.');
  process.exit(130);
});

process.on('SIGTERM', () => {
  restoreTerminal();
  process.exit(143);
});

function renderStepDone(label, valueText) {
  console.log(`${c.green('◇')}  ${c.bold(label)} ${c.dim('·')} ${c.cyan(valueText)}`);
  console.log(c.dim('│'));
}

function runKeyPrompt({ render, onKey }) {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    const stdout = process.stdout;
    const wasRaw = Boolean(stdin.isRaw);

    readline.emitKeypressEvents(stdin);
    if (stdin.isTTY) stdin.setRawMode(true);
    stdin.resume();
    if (stdout.isTTY) stdout.write('\x1b[?25l');

    let renderedLines = 0;

    const clearRendered = () => {
      if (!stdout.isTTY || renderedLines === 0) return;
      stdout.write(`\x1b[${renderedLines}A`);
      for (let i = 0; i < renderedLines; i += 1) {
        stdout.write('\x1b[2K\r');
        if (i < renderedLines - 1) stdout.write('\x1b[1B');
      }
      if (renderedLines > 1) {
        stdout.write(`\x1b[${renderedLines - 1}A`);
      }
      stdout.write('\r');
    };

    const draw = () => {
      clearRendered();
      const lines = render();
      stdout.write(lines.join('\n') + '\n');
      renderedLines = lines.length;
    };

    const cleanup = () => {
      stdin.removeListener('keypress', handleKeypress);
      if (stdin.isTTY) stdin.setRawMode(wasRaw);
      stdin.pause();
      if (stdout.isTTY) stdout.write('\x1b[?25h');
      activeCleanup = null;
    };

    activeCleanup = cleanup;

    const finish = (result, cancelled = false) => {
      clearRendered();
      cleanup();
      if (cancelled) {
        console.log(`${c.red('■')}  Cancelled.`);
        process.exit(130);
      }
      resolve(result);
    };

    const handleKeypress = (str, key = {}) => {
      if (key.ctrl && key.name === 'c') {
        finish(null, true);
        return;
      }
      const outcome = onKey(str, key);
      if (!outcome) {
        draw();
        return;
      }
      if (outcome.cancel) {
        finish(null, true);
        return;
      }
      if (outcome.done) {
        finish(outcome.value, false);
        return;
      }
      draw();
    };

    stdin.on('keypress', handleKeypress);
    draw();
  });
}

async function selectOne({ title, hint, options, initialIndex = 0 }) {
  let cursor = Math.max(0, Math.min(initialIndex, options.length - 1));
  const selected = await runKeyPrompt({
    render: () => {
      const lines = [`${c.cyan('◆')}  ${c.bold(title)}`];
      if (hint) lines.push(`${c.dim('│')}  ${c.dim(hint)}`);
      for (let i = 0; i < options.length; i += 1) {
        const opt = options[i];
        const active = i === cursor;
        const radio = active ? c.green('●') : c.dim('○');
        const label = active ? c.bold(opt.label) : opt.label;
        const detail = opt.detail ? ` ${c.dim(opt.detail)}` : '';
        lines.push(`${c.dim('│')}  ${radio} ${label}${detail}`);
      }
      lines.push(`${c.dim('│')}  ${c.dim('↑/↓ move · Enter confirm · q cancel')}`);
      return lines;
    },
    onKey: (str, key) => {
      if (key.name === 'up' || key.name === 'k') {
        cursor = (cursor - 1 + options.length) % options.length;
        return null;
      }
      if (key.name === 'down' || key.name === 'j') {
        cursor = (cursor + 1) % options.length;
        return null;
      }
      if (key.name === 'return' || key.name === 'enter') {
        return { done: true, value: options[cursor] };
      }
      if (key.name === 'escape' || str === 'q') {
        return { cancel: true };
      }
      return null;
    },
  });

  renderStepDone(title, selected.summary ?? selected.label);
  return selected.value;
}

async function selectMany({ title, hint, options, initialSelected = [], maxVisible = 12 }) {
  let cursor = 0;
  let scrollTop = 0;
  let errorMsg = '';
  const selected = new Set(initialSelected);

  const ensureVisible = () => {
    if (cursor < scrollTop) scrollTop = cursor;
    if (cursor >= scrollTop + maxVisible) scrollTop = cursor - maxVisible + 1;
  };

  const result = await runKeyPrompt({
    render: () => {
      const lines = [`${c.cyan('◆')}  ${c.bold(title)}`];
      if (hint) lines.push(`${c.dim('│')}  ${c.dim(hint)}`);

      const visibleCount = Math.min(maxVisible, options.length);
      const aboveCount = scrollTop;
      const belowCount = Math.max(0, options.length - (scrollTop + visibleCount));

      if (aboveCount > 0) {
        lines.push(`${c.dim('│')}  ${c.dim(`▲ ${aboveCount} more`)}`);
      }

      for (let i = scrollTop; i < scrollTop + visibleCount; i += 1) {
        const opt = options[i];
        const active = i === cursor;
        const checked = selected.has(opt.value);
        const box = checked ? c.green('[x]') : c.dim('[ ]');
        const pointer = active ? c.cyan('›') : ' ';
        const label = active ? c.bold(opt.label) : opt.label;
        const badge = opt.badge ? ` ${opt.badge}` : '';
        const detail = opt.detail ? ` ${c.dim(opt.detail)}` : '';
        lines.push(`${c.dim('│')} ${pointer}${box} ${label}${badge}${detail}`);
      }

      if (belowCount > 0) {
        lines.push(`${c.dim('│')}  ${c.dim(`▼ ${belowCount} more`)}`);
      }

      if (errorMsg) {
        lines.push(`${c.dim('│')}  ${c.red(errorMsg)}`);
      }
      lines.push(
        `${c.dim('│')}  ${c.dim(`↑/↓ move · Space toggle · a all/none · Enter confirm (${selected.size} selected)`)}`,
      );
      return lines;
    },
    onKey: (str, key) => {
      errorMsg = '';
      if (key.name === 'up' || key.name === 'k') {
        cursor = (cursor - 1 + options.length) % options.length;
        ensureVisible();
        return null;
      }
      if (key.name === 'down' || key.name === 'j') {
        cursor = (cursor + 1) % options.length;
        ensureVisible();
        return null;
      }
      if (str === ' ') {
        const val = options[cursor].value;
        if (selected.has(val)) selected.delete(val);
        else selected.add(val);
        return null;
      }
      if (str === 'a' || str === 'A') {
        if (selected.size === options.length) {
          selected.clear();
        } else {
          for (const opt of options) selected.add(opt.value);
        }
        return null;
      }
      if (key.name === 'return' || key.name === 'enter') {
        if (selected.size === 0) {
          errorMsg = 'Select at least one option.';
          return null;
        }
        const ordered = options.filter((o) => selected.has(o.value)).map((o) => o.value);
        return { done: true, value: ordered };
      }
      if (key.name === 'escape' || str === 'q') {
        return { cancel: true };
      }
      return null;
    },
  });

  const summary =
    result.length <= 4
      ? result.join(', ')
      : `${result.length} selected (${result.slice(0, 3).join(', ')}, …)`;
  renderStepDone(title, summary);
  return result;
}

async function promptText({ title, defaultValue, expandPath = false }) {
  const rl = readlinePromises.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  try {
    const answer = await rl.question(
      `${c.cyan('◆')}  ${c.bold(title)} ${c.dim(`[${defaultValue}]`)}: `,
    );
    const trimmed = answer.trim();
    const rawVal = trimmed || defaultValue;
    const finalVal = expandPath ? expandHome(rawVal) : rawVal;
    renderStepDone(title, expandPath ? shortenHome(finalVal) : finalVal);
    return finalVal;
  } finally {
    rl.close();
  }
}

async function confirmPrompt(title, defaultYes = true) {
  const hint = defaultYes ? 'Y/n' : 'y/N';
  const rl = readlinePromises.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  try {
    const answer = await rl.question(`${c.cyan('◆')}  ${c.bold(title)} ${c.dim(`[${hint}]`)}: `);
    const trimmed = answer.trim().toLowerCase();
    if (!trimmed) return defaultYes;
    return trimmed === 'y' || trimmed === 'yes';
  } finally {
    rl.close();
  }
}

function ensurePersistentClone(cloneDir, dryRun) {
  const targetDir = path.resolve(expandHome(cloneDir));
  if (dryRun) {
    console.log(`${c.dim('[dry-run]')} clone/update ek-workflow at ${shortenHome(targetDir)}`);
    return path.join(targetDir, 'skills');
  }

  if (isDir(path.join(targetDir, '.git'))) {
    console.log(`Updating existing checkout at ${shortenHome(targetDir)}...`);
    try {
      execFileSync('git', ['-C', targetDir, 'pull', '--ff-only'], { stdio: 'inherit' });
    } catch {
      console.warn(
        c.yellow(
          `Warning: could not fast-forward ${shortenHome(targetDir)}; continuing with existing files.`,
        ),
      );
    }
    return path.join(targetDir, 'skills');
  }

  if (!lstatOrNull(targetDir)) {
    fs.mkdirSync(path.dirname(targetDir), { recursive: true });
    console.log(`Cloning ek-workflow into ${shortenHome(targetDir)}...`);
    try {
      execFileSync('git', ['clone', GITLAB_URL, targetDir], { stdio: 'inherit' });
    } catch {
      console.warn(c.yellow('GitLab clone failed; retrying from GitHub mirror...'));
      execFileSync('git', ['clone', GITHUB_URL, targetDir], { stdio: 'inherit' });
    }
    return path.join(targetDir, 'skills');
  }

  const skillsSubdir = path.join(targetDir, 'skills');
  if (isDir(skillsSubdir)) {
    return skillsSubdir;
  }

  throw new Error(
    `${shortenHome(targetDir)} already exists and is not a git checkout or skills repository.`,
  );
}

function ensureHermesDescription(destDir, dryRun) {
  const descFile = path.join(destDir, 'DESCRIPTION.md');
  if (lstatOrNull(descFile)) return;
  if (dryRun) {
    console.log(`${c.dim('[dry-run]')} write ${shortenHome(descFile)}`);
    return;
  }
  fs.writeFileSync(
    descFile,
    `---\ndescription: Personal software engineering workflow skills (brainstorm, grilling, sdd, tdd, code-review, domain-modeling, etc.)\n---\n`,
    'utf8',
  );
}

function installSkill({ targetLabel, skillName, srcDir, dstDir, method, force, dryRun }) {
  const existing = lstatOrNull(dstDir);

  if (method === 'copy') {
    if (existing) {
      if (!force) {
        console.warn(
          c.yellow(`WARN [${targetLabel}]: ${shortenHome(dstDir)} already exists; skipping (pass --force to replace)`),
        );
        return false;
      }
      if (dryRun) {
        console.log(`${c.dim('[dry-run]')} rm -rf ${shortenHome(dstDir)} && cp -Rp ${shortenHome(srcDir)} ${shortenHome(dstDir)}`);
      } else {
        fs.rmSync(dstDir, { recursive: true, force: true });
        fs.cpSync(srcDir, dstDir, { recursive: true });
      }
      return true;
    }

    if (dryRun) {
      console.log(`${c.dim('[dry-run]')} cp -Rp ${shortenHome(srcDir)} ${shortenHome(dstDir)}`);
    } else {
      fs.cpSync(srcDir, dstDir, { recursive: true });
    }
    return true;
  }

  // Symlink mode
  const symlinkType = process.platform === 'win32' ? 'junction' : 'dir';
  if (existing && !existing.isSymbolicLink()) {
    if (!force) {
      console.warn(
        c.yellow(
          `WARN [${targetLabel}]: ${shortenHome(dstDir)} exists and is not a symlink; skipping (pass --force to replace)`,
        ),
      );
      return false;
    }
    if (dryRun) {
      console.log(`${c.dim('[dry-run]')} rm -rf ${shortenHome(dstDir)} && ln -sfn ${shortenHome(srcDir)} ${shortenHome(dstDir)}`);
    } else {
      fs.rmSync(dstDir, { recursive: true, force: true });
      fs.symlinkSync(srcDir, dstDir, symlinkType);
    }
    return true;
  }

  if (dryRun) {
    console.log(`${c.dim('[dry-run]')} ln -sfn ${shortenHome(srcDir)} ${shortenHome(dstDir)}`);
  } else {
    if (existing && existing.isSymbolicLink()) {
      fs.unlinkSync(dstDir);
    }
    fs.symlinkSync(srcDir, dstDir, symlinkType);
  }
  return true;
}

function executePlan({ targets, skillNames, skillsSourceDir, method, force, dryRun }) {
  console.log('');
  for (const target of targets) {
    if (dryRun) {
      if (!isDir(target.destDir)) {
        console.log(`${c.dim('[dry-run]')} mkdir -p ${shortenHome(target.destDir)}`);
      }
    } else {
      fs.mkdirSync(target.destDir, { recursive: true });
    }

    if (target.hermesDescription) {
      ensureHermesDescription(target.destDir, dryRun);
    }

    let installed = 0;
    let skipped = 0;
    for (const skillName of skillNames) {
      const srcDir = path.join(skillsSourceDir, skillName);
      const dstDir = path.join(target.destDir, skillName);
      const ok = installSkill({
        targetLabel: target.id,
        skillName,
        srcDir,
        dstDir,
        method,
        force,
        dryRun,
      });
      if (ok) installed += 1;
      else skipped += 1;
    }

    const verb = method === 'copy' ? 'copied' : 'linked';
    const prefix = dryRun ? c.dim('[dry-run] ') : c.green('✓ ');
    console.log(`${prefix}${c.bold(target.id)} (${shortenHome(target.destDir)}): ${installed} ${verb}, ${skipped} skipped`);
  }
  console.log('');
  console.log(dryRun ? 'Dry run complete.' : c.green('Done.'));
}

async function run() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(c.red(`Error: ${err.message}`));
    console.error('Run with --help for usage.');
    process.exit(2);
  }

  if (opts.help) {
    printUsage();
    process.exit(0);
  }

  const packageSkillsDir = path.join(PACKAGE_ROOT, 'skills');
  const availableSkills = loadSkills(packageSkillsDir);
  const harnesses = detectHarnesses();

  if (opts.list) {
    printList(harnesses, availableSkills);
    process.exit(0);
  }

  let explicitAgentIds = null;
  if (opts.agents.length > 0) {
    try {
      explicitAgentIds = validateAgents(opts.agents, harnesses);
    } catch (err) {
      console.error(c.red(`Error: ${err.message}`));
      process.exit(2);
    }
  }

  let explicitSkillNames = null;
  if (opts.skills !== null) {
    try {
      explicitSkillNames = validateSkills(opts.skills, availableSkills);
    } catch (err) {
      console.error(c.red(`Error: ${err.message}`));
      process.exit(2);
    }
  }

  const detectedHarnesses = harnesses.filter((h) => h.detected);
  const ephemeral = isEphemeralSource(PACKAGE_ROOT);

  let scope = opts.scope;
  let projectDir = opts.projectDir;
  let selectedAgentIds = explicitAgentIds;
  let selectedSkillNames = explicitSkillNames;
  let method = opts.method;
  let cloneDir = opts.cloneDir;

  if (opts.yes) {
    scope = scope ?? 'global';
    if (scope === 'project') {
      projectDir = projectDir ?? '.';
      method = method ?? 'copy';
    } else {
      method = method ?? 'symlink';
      if (!selectedAgentIds) {
        selectedAgentIds = detectedHarnesses.map((h) => h.id);
        if (selectedAgentIds.length === 0) {
          console.log(
            'No supported harnesses detected under $HOME (pass --agents <ids> or --project <dir>).',
          );
          process.exit(0);
        }
      }
    }
    selectedSkillNames = selectedSkillNames ?? availableSkills.map((s) => s.name);
    if (ephemeral && method === 'symlink' && !cloneDir) {
      cloneDir = path.join(HOME, 'projects', 'ek-workflow');
    }
  } else {
    if (!process.stdin.isTTY) {
      console.error(
        'Interactive mode requires a TTY. Pass -y (--yes) for non-interactive defaults, or --help for flags.',
      );
      process.exit(1);
    }

    console.log('');
    console.log(c.bold('┌  ek-workflow installer'));
    console.log(c.dim(`│  ${availableSkills.length} workflow skills ready`));
    console.log(c.dim('│'));

    // Step 1: Scope
    if (!scope) {
      scope = await selectOne({
        title: 'Install scope',
        options: [
          {
            label: 'Global (~/<agent>/skills)',
            detail: 'recommended',
            summary: 'Global',
            value: 'global',
          },
          {
            label: 'Project / Replit (./.agents/skills)',
            detail: 'repo-local',
            summary: 'Project',
            value: 'project',
          },
        ],
        initialIndex: 0,
      });
    } else {
      renderStepDone('Install scope', scope === 'project' ? 'Project' : 'Global');
    }

    if (scope === 'project') {
      if (!projectDir) {
        projectDir = await promptText({
          title: 'Project directory',
          defaultValue: '.',
          expandPath: true,
        });
      } else {
        renderStepDone('Project directory', projectDir);
      }
    }

    // Step 2: Harnesses (Global scope only)
    if (scope === 'global') {
      if (!selectedAgentIds) {
        const preselected = detectedHarnesses.map((h) => h.id);
        const hint =
          detectedHarnesses.length > 0
            ? 'Detected harnesses are pre-selected.'
            : 'No harnesses auto-detected under ~; press Space to pick targets.';
        selectedAgentIds = await selectMany({
          title: 'Target harnesses',
          hint,
          options: harnesses.map((h) => ({
            value: h.id,
            label: h.label,
            badge: h.optInOnly
              ? c.dim('(opt-in)')
              : h.detected
                ? c.green('(detected)')
                : c.dim('(not detected)'),
          })),
          initialSelected: preselected,
          maxVisible: 12,
        });
      } else {
        renderStepDone('Target harnesses', selectedAgentIds.join(', '));
      }
    }

    // Step 3: Skills
    if (!selectedSkillNames) {
      const skillMode = await selectOne({
        title: 'Skills to install',
        options: [
          {
            label: `All ${availableSkills.length} skills`,
            detail: 'recommended',
            summary: `All ${availableSkills.length} skills`,
            value: 'all',
          },
          {
            label: 'Select individual skills',
            summary: 'Custom selection',
            value: 'custom',
          },
        ],
        initialIndex: 0,
      });

      if (skillMode === 'all') {
        selectedSkillNames = availableSkills.map((s) => s.name);
      } else {
        selectedSkillNames = await selectMany({
          title: 'Select skills',
          options: availableSkills.map((s) => ({
            value: s.name,
            label: s.name,
            detail: truncate(s.description, 48),
          })),
          initialSelected: availableSkills.map((s) => s.name),
          maxVisible: 12,
        });
      }
    } else {
      renderStepDone(
        'Skills to install',
        selectedSkillNames.length === availableSkills.length
          ? `All ${selectedSkillNames.length} skills`
          : `${selectedSkillNames.length} skills`,
      );
    }

    // Step 4: Method
    if (!method) {
      const defaultIsCopy = scope === 'project';
      const methodOptions = defaultIsCopy
        ? [
            {
              label: 'Copy (recommended for Replit / ephemeral workspaces)',
              summary: 'Copy',
              value: 'copy',
            },
            {
              label: 'Symlink (stay in sync with git pull)',
              summary: 'Symlink',
              value: 'symlink',
            },
          ]
        : [
            {
              label: 'Symlink (recommended — stay in sync with git pull)',
              summary: 'Symlink',
              value: 'symlink',
            },
            {
              label: 'Copy (standalone files)',
              summary: 'Copy',
              value: 'copy',
            },
          ];

      method = await selectOne({
        title: 'Install method',
        options: methodOptions,
        initialIndex: 0,
      });
    } else {
      renderStepDone('Install method', method === 'copy' ? 'Copy' : 'Symlink');
    }

    // Step 5: Persistent clone dir (only when ephemeral + symlink and --dir not passed)
    if (ephemeral && method === 'symlink' && !cloneDir) {
      cloneDir = await promptText({
        title: 'Install location (persistent repo for symlinks)',
        defaultValue: '~/projects/ek-workflow',
        expandPath: true,
      });
    }

    // Step 6: Summary & confirm
    const resolvedProjectAbs =
      scope === 'project' ? path.resolve(expandHome(projectDir ?? '.')) : null;
    const summaryTargets =
      scope === 'project'
        ? [`project (${shortenHome(path.join(resolvedProjectAbs, '.agents', 'skills'))})`]
        : selectedAgentIds.map((id) => {
            const h = harnesses.find((item) => item.id === id);
            return `${h.id} (${shortenHome(h.destDir)})`;
          });

    console.log(`${c.cyan('◆')}  ${c.bold('Install summary')}`);
    console.log(
      `${c.dim('│')}  Source:  ${shortenHome(ephemeral && method === 'symlink' ? cloneDir : PACKAGE_ROOT)}`,
    );
    console.log(`${c.dim('│')}  Scope:   ${scope === 'project' ? 'Project' : 'Global'}`);
    console.log(`${c.dim('│')}  Method:  ${method}${opts.dryRun ? ' (dry-run)' : ''}${opts.force ? ' (force)' : ''}`);
    console.log(
      `${c.dim('│')}  Skills:  ${selectedSkillNames.length === availableSkills.length ? `All ${selectedSkillNames.length}` : selectedSkillNames.join(', ')}`,
    );
    console.log(`${c.dim('│')}  Targets: ${summaryTargets.join(', ')}`);
    console.log(c.dim('│'));

    const proceed = await confirmPrompt('Proceed?', true);
    if (!proceed) {
      console.log('Cancelled.');
      process.exit(0);
    }
  }

  // Build final targets
  const targets = [];
  if (scope === 'project') {
    const projectAbs = opts.dryRun
      ? path.resolve(expandHome(projectDir ?? '.'))
      : (() => {
          const p = path.resolve(expandHome(projectDir ?? '.'));
          fs.mkdirSync(p, { recursive: true });
          return fs.realpathSync(p);
        })();
    targets.push({
      id: 'project',
      destDir: path.join(projectAbs, '.agents', 'skills'),
      hermesDescription: false,
    });
  } else {
    for (const id of selectedAgentIds) {
      const h = harnesses.find((item) => item.id === id);
      if (h) targets.push(h);
    }
  }

  let skillsSourceDir = packageSkillsDir;
  if (ephemeral && method === 'symlink') {
    skillsSourceDir = ensurePersistentClone(
      cloneDir ?? path.join(HOME, 'projects', 'ek-workflow'),
      opts.dryRun,
    );
  }

  executePlan({
    targets,
    skillNames: selectedSkillNames,
    skillsSourceDir,
    method,
    force: opts.force,
    dryRun: opts.dryRun,
  });
}

run().catch((err) => {
  restoreTerminal();
  console.error(c.red(`Error: ${err.message}`));
  process.exit(1);
});

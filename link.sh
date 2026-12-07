#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
SKILLS_SRC="$SCRIPT_DIR/skills"

DRY_RUN=0
FORCE=0
FILTER_CLAUDE=0
FILTER_OPENCODE=0
FILTER_ANTIGRAVITY=0
FILTER_HERMES=0
FILTER_CODEX=0
FILTER_CURSOR=0
FILTER_COPILOT=0
FILTER_WINDSURF=0
FILTER_AGENTS=0
ANY_FILTER=0

usage() {
  cat <<'EOF'
Usage: ./link.sh [options]

Symlink all skills from ./skills/<name> into installed agent harnesses.
Without target flags, auto-detects installed harnesses under $HOME
(excluding ~/.agents/skills/, which is opt-in via --agents).

Options:
  --dry-run       Print planned actions without changing files
  --force         Replace existing non-symlink directories at destination
  --claude        Link into ~/.claude/skills/
  --opencode      Link into ~/.config/opencode/skills/
  --antigravity   Link into ~/.gemini/config/skills/
  --hermes        Link into ~/.hermes/skills/ek-workflow/
  --codex         Link into ~/.codex/skills/
  --cursor        Link into ~/.cursor/skills/
  --copilot       Link into ~/.copilot/skills/
  --windsurf      Link into ~/.windsurf/skills/
  --agents        Link into ~/.agents/skills/ (opt-in universal fallback)
  -h, --help      Show this help message
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) DRY_RUN=1 ;;
    --force) FORCE=1 ;;
    --claude) FILTER_CLAUDE=1; ANY_FILTER=1 ;;
    --opencode) FILTER_OPENCODE=1; ANY_FILTER=1 ;;
    --antigravity) FILTER_ANTIGRAVITY=1; ANY_FILTER=1 ;;
    --hermes) FILTER_HERMES=1; ANY_FILTER=1 ;;
    --codex) FILTER_CODEX=1; ANY_FILTER=1 ;;
    --cursor) FILTER_CURSOR=1; ANY_FILTER=1 ;;
    --copilot) FILTER_COPILOT=1; ANY_FILTER=1 ;;
    --windsurf) FILTER_WINDSURF=1; ANY_FILTER=1 ;;
    --agents) FILTER_AGENTS=1; ANY_FILTER=1 ;;
    -h|--help) usage; exit 0 ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
  shift
done

if [ ! -d "$SKILLS_SRC" ]; then
  echo "Missing skills directory: $SKILLS_SRC" >&2
  exit 1
fi

SKILLS=()
for dir in "$SKILLS_SRC"/*; do
  [ -d "$dir" ] || continue
  [ -f "$dir/SKILL.md" ] || continue
  SKILLS+=("$(basename "$dir")")
done

if [ ${#SKILLS[@]} -eq 0 ]; then
  echo "No skills containing SKILL.md found in $SKILLS_SRC" >&2
  exit 1
fi

TARGETS=()
if [ "$ANY_FILTER" -eq 1 ]; then
  [ "$FILTER_CLAUDE" -eq 1 ] && TARGETS+=("claude:$HOME/.claude/skills")
  [ "$FILTER_OPENCODE" -eq 1 ] && TARGETS+=("opencode:$HOME/.config/opencode/skills")
  [ "$FILTER_ANTIGRAVITY" -eq 1 ] && TARGETS+=("antigravity:$HOME/.gemini/config/skills")
  [ "$FILTER_HERMES" -eq 1 ] && TARGETS+=("hermes:$HOME/.hermes/skills/ek-workflow")
  [ "$FILTER_CODEX" -eq 1 ] && TARGETS+=("codex:$HOME/.codex/skills")
  [ "$FILTER_CURSOR" -eq 1 ] && TARGETS+=("cursor:$HOME/.cursor/skills")
  [ "$FILTER_COPILOT" -eq 1 ] && TARGETS+=("copilot:$HOME/.copilot/skills")
  [ "$FILTER_WINDSURF" -eq 1 ] && TARGETS+=("windsurf:$HOME/.windsurf/skills")
  [ "$FILTER_AGENTS" -eq 1 ] && TARGETS+=("agents:$HOME/.agents/skills")
else
  [ -d "$HOME/.claude" ] && TARGETS+=("claude:$HOME/.claude/skills")
  [ -d "$HOME/.config/opencode" ] && TARGETS+=("opencode:$HOME/.config/opencode/skills")
  [ -d "$HOME/.gemini/config" ] && TARGETS+=("antigravity:$HOME/.gemini/config/skills")
  [ -d "$HOME/.hermes/skills" ] && TARGETS+=("hermes:$HOME/.hermes/skills/ek-workflow")
  [ -d "$HOME/.codex" ] && TARGETS+=("codex:$HOME/.codex/skills")
  [ -d "$HOME/.cursor" ] && TARGETS+=("cursor:$HOME/.cursor/skills")
  [ -d "$HOME/.copilot" ] && TARGETS+=("copilot:$HOME/.copilot/skills")
  [ -d "$HOME/.windsurf" ] && TARGETS+=("windsurf:$HOME/.windsurf/skills")
fi

if [ ${#TARGETS[@]} -eq 0 ]; then
  echo "No supported harnesses detected under $HOME (pass --claude, --opencode, --antigravity, --hermes, --codex, --cursor, --copilot, --windsurf, or --agents)."
  exit 0
fi

ensure_hermes_description() {
  local dir="$1"
  local desc_file="$dir/DESCRIPTION.md"
  if [ -e "$desc_file" ]; then
    return 0
  fi
  if [ "$DRY_RUN" -eq 1 ]; then
    echo "[dry-run] write $desc_file"
  else
    cat >"$desc_file" <<'EOF'
---
description: Personal software engineering workflow skills (brainstorm, grilling, sdd, tdd, code-review, domain-modeling, etc.)
---
EOF
  fi
}

link_harness() {
  local name="$1"
  local dest_dir="$2"
  local linked=0
  local skipped=0

  if [ "$DRY_RUN" -eq 1 ]; then
    [ -d "$dest_dir" ] || echo "[dry-run] mkdir -p $dest_dir"
  else
    mkdir -p "$dest_dir"
  fi

  if [ "$name" = "hermes" ]; then
    ensure_hermes_description "$dest_dir"
  fi

  for skill in "${SKILLS[@]}"; do
    local src="$SKILLS_SRC/$skill"
    local dst="$dest_dir/$skill"

    if [ -e "$dst" ] && [ ! -L "$dst" ]; then
      if [ "$FORCE" -eq 1 ]; then
        if [ "$DRY_RUN" -eq 1 ]; then
          echo "[dry-run] rm -rf $dst && ln -sfn $src $dst"
        else
          rm -rf "$dst"
          ln -sfn "$src" "$dst"
        fi
        linked=$((linked + 1))
      else
        echo "WARN [$name]: $dst exists and is not a symlink; skipping (pass --force to replace)" >&2
        skipped=$((skipped + 1))
      fi
    else
      if [ "$DRY_RUN" -eq 1 ]; then
        echo "[dry-run] ln -sfn $src $dst"
      else
        ln -sfn "$src" "$dst"
      fi
      linked=$((linked + 1))
    fi
  done

  echo "$name ($dest_dir): $linked linked, $skipped skipped"
}

for entry in "${TARGETS[@]}"; do
  harness="${entry%%:*}"
  dest="${entry#*:}"
  link_harness "$harness" "$dest"
done

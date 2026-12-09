#!/usr/bin/env bash
set -euo pipefail

GITLAB_URL="https://gitlab.com/eklaassen/ek-workflow.git"
GITHUB_URL="https://github.com/eklaassen/ek-workflow.git"

REPO_DIR=""
SOURCE_SCRIPT="${BASH_SOURCE[0]:-}"
if [ -n "$SOURCE_SCRIPT" ] && [ -f "$SOURCE_SCRIPT" ]; then
  CANDIDATE_DIR="$(cd "$(dirname "$SOURCE_SCRIPT")" && pwd -P)"
  if [ -f "$CANDIDATE_DIR/bin/install.mjs" ] && [ -d "$CANDIDATE_DIR/skills" ]; then
    REPO_DIR="$CANDIDATE_DIR"
  fi
fi

if [ -z "$REPO_DIR" ]; then
  REPO_DIR="${EK_WORKFLOW_DIR:-$HOME/projects/ek-workflow}"
  if [ -d "$REPO_DIR/.git" ]; then
    echo "Updating existing checkout at $REPO_DIR..."
    git -C "$REPO_DIR" pull --ff-only || echo "Warning: could not fast-forward $REPO_DIR; using existing checkout." >&2
  elif [ ! -e "$REPO_DIR" ]; then
    mkdir -p "$(dirname "$REPO_DIR")"
    echo "Cloning ek-workflow into $REPO_DIR..."
    if ! git clone "$GITLAB_URL" "$REPO_DIR"; then
      echo "GitLab clone failed; retrying from GitHub mirror..." >&2
      git clone "$GITHUB_URL" "$REPO_DIR"
    fi
  elif [ ! -d "$REPO_DIR/skills" ]; then
    echo "Error: $REPO_DIR exists and is not an ek-workflow checkout." >&2
    exit 1
  fi
fi

if [ ! -t 0 ] && [ -r /dev/tty ]; then
  exec </dev/tty
fi

if command -v node >/dev/null 2>&1 && node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 18 ? 0 : 1)'; then
  exec node "$REPO_DIR/bin/install.mjs" "$@"
fi

echo "Node.js >= 18 not found; falling back to link.sh..." >&2
exec "$REPO_DIR/link.sh" "$@"

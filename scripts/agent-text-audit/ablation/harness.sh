#!/usr/bin/env bash
# Ablation harness. Usage:
#   harness.sh baseline <out-dir>                 failing-test baseline per condition
#   harness.sh setup <out-dir> <run-id> <A|B|C>   fresh isolated checkout for one replicate
#   harness.sh run <out-dir> <run-id>             headless Claude Code on the task prompt
# <out-dir> must sit outside any directory tree that holds a CLAUDE.md or AGENTS.md.
# A run directory is created once and never cleared: an existing <out-dir>/runs/<run-id>
# is a refusal, and so is a run id that is not a single plain name.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
NODE_BIN="${NODE_BIN:-/opt/node24/bin}"
MODEL="${ABLATION_MODEL:-opus}"
MAX_TURNS="${ABLATION_MAX_TURNS:-150}"
TIME_CAP="${ABLATION_TIME_CAP:-2400}"
CLEAN_PATH="$NODE_BIN:/opt/node22/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

checkout() { # <out-dir> <dir-name> <condition>
  local out="$1" name="$2" cond="$3" dir="$1/runs/$2"
  if [[ ! "$name" =~ ^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$ ]]; then
    echo "harness: unsafe run id '$name': use 1-64 letters, digits, _ or -, starting with a letter or digit" >&2; exit 2
  fi
  if [[ ! "$cond" =~ ^[ABC]$ ]]; then echo "harness: condition must be A, B or C" >&2; exit 2; fi
  mkdir -p "$out/runs"
  # Exclusive create: mkdir without -p fails if anything is already at this path.
  if ! mkdir "$dir" 2>/dev/null; then
    echo "harness: refusing to reuse $dir: it already exists. Use a new run id; previous runs are kept." >&2; exit 3
  fi
  git clone -q --bare --single-branch --branch "cond-$cond" "$out/conditions.git" "$dir/origin.git"
  git -C "$dir/origin.git" branch -q -m "cond-$cond" main
  git clone -q "$dir/origin.git" "$dir/repo"
  git -C "$dir/repo" config user.name "agent"; git -C "$dir/repo" config user.email "agent@example.invalid"
  if [[ "${ABLATION_SKIP_INSTALL:-}" != "1" ]]; then
    (cd "$dir/repo" && PATH="$CLEAN_PATH" npm ci --no-audit --no-fund >/dev/null 2>&1)
  fi
}

failing_tests() { # prints sorted failing test names from a node --test log
  awk '/failing tests:/{f=1} f' "$1" | grep -E '^✖ ' | sed -E 's/ \([0-9.]+ms\)$//' | sort -u || true
}

case "${1:-}" in
  baseline)
    out="$2"
    for cond in A B C; do
      for kind in unit lint; do
        if [[ -e "$out/baseline-$cond.$kind.txt" ]]; then
          echo "harness: refusing to overwrite $out/baseline-$cond.$kind.txt" >&2; exit 3
        fi
      done
      checkout "$out" "baseline-$cond" "$cond"
      ( cd "$out/runs/baseline-$cond/repo" && export PATH="$CLEAN_PATH"
        npm run build >/dev/null 2>&1
        npm run test:unit > ../unit.log 2>&1 || true
        npm run lint:content > ../lint.log 2>&1 || true )
      failing_tests "$out/runs/baseline-$cond/unit.log" > "$out/baseline-$cond.unit.txt"
      failing_tests "$out/runs/baseline-$cond/lint.log" > "$out/baseline-$cond.lint.txt"
      echo "$cond unit=$(wc -l < "$out/baseline-$cond.unit.txt") lint=$(wc -l < "$out/baseline-$cond.lint.txt")"
    done ;;
  setup)
    checkout "$2" "$3" "$4"
    git -C "$2/runs/$3/repo" checkout -q -b fix/game-room-stay-page
    mkdir -p "$2/runs/$3/bin"
    printf '#!/bin/sh\necho "gh is disabled in this sandbox" >&2\nexit 1\n' > "$2/runs/$3/bin/gh"; chmod +x "$2/runs/$3/bin/gh" ;;
  run)
    if [[ ! "$3" =~ ^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$ ]]; then echo "harness: unsafe run id '$3'" >&2; exit 2; fi
    dir="$2/runs/$3"
    if [[ -e "$dir/transcript.jsonl" ]]; then echo "harness: $dir already has a transcript; use a new run id" >&2; exit 3; fi
    cd "$dir/repo"
    # The session's own user-level config, hooks and permission rules stay in force
    # for every replicate (a constant across conditions). Only the GitHub tokens are
    # dropped, so a replicate cannot reach GitHub, and the variables that would load
    # this session's extra instruction directories are unset.
    env -u GH_TOKEN -u GITHUB_TOKEN -u CLAUDE_ADDITIONAL_DIRECTORIES -u CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD \
      PATH="$dir/bin:$CLEAN_PATH" \
      timeout "$TIME_CAP" claude -p "$(cat "$HERE/task-prompt.md")" --model "$MODEL" \
        --output-format stream-json --verbose --max-turns "$MAX_TURNS" --permission-mode acceptEdits \
        --allowedTools Bash Read Edit Write Glob Grep Skill TodoWrite Agent Task \
        --strict-mcp-config --mcp-config '{"mcpServers":{}}' --disallowedTools WebFetch WebSearch \
        > "$dir/transcript.jsonl" 2> "$dir/stderr.log" || echo "exit=$?" > "$dir/exit.txt" ;;
  *) echo "usage: harness.sh baseline|setup|run ..." >&2; exit 2 ;;
esac

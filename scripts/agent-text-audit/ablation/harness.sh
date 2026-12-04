#!/usr/bin/env bash
# Ablation harness. Usage:
#   harness.sh baseline <out-dir>                 failing-test baseline per condition
#   harness.sh setup <out-dir> <run-id> <A|B|C>   fresh isolated checkout for one replicate
#   harness.sh run <out-dir> <run-id>             headless Claude Code on the task prompt
# <out-dir> must sit outside any directory tree that holds a CLAUDE.md or AGENTS.md.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
NODE_BIN="${NODE_BIN:-/opt/node24/bin}"
MODEL="${ABLATION_MODEL:-opus}"
MAX_TURNS="${ABLATION_MAX_TURNS:-150}"
TIME_CAP="${ABLATION_TIME_CAP:-2400}"
CLEAN_PATH="$NODE_BIN:/opt/node22/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

checkout() { # <out-dir> <dir-name> <condition>
  local out="$1" name="$2" cond="$3" dir="$1/runs/$2"
  rm -rf "$dir"; mkdir -p "$dir"
  git clone -q --bare --single-branch --branch "cond-$cond" "$out/conditions.git" "$dir/origin.git"
  git -C "$dir/origin.git" branch -q -m "cond-$cond" main
  git clone -q "$dir/origin.git" "$dir/repo"
  git -C "$dir/repo" config user.name "agent"; git -C "$dir/repo" config user.email "agent@example.invalid"
  (cd "$dir/repo" && PATH="$CLEAN_PATH" npm ci --no-audit --no-fund >/dev/null 2>&1)
}

failing_tests() { # prints sorted failing test names from a node --test log
  awk '/failing tests:/{f=1} f' "$1" | grep -E '^✖ ' | sed -E 's/ \([0-9.]+ms\)$//' | sort -u || true
}

case "${1:-}" in
  baseline)
    out="$2"
    for cond in A B C; do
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
    mkdir -p "$2/runs/$3/cfg" "$2/runs/$3/bin"
    printf '#!/bin/sh\necho "gh is disabled in this sandbox" >&2\nexit 1\n' > "$2/runs/$3/bin/gh"; chmod +x "$2/runs/$3/bin/gh" ;;
  run)
    dir="$2/runs/$3"
    cd "$dir/repo"
    # Scrubbed environment: no GitHub tokens, no parent-session variables.
    env -i PATH="$dir/bin:$CLEAN_PATH" HOME="$HOME" TERM=xterm \
      ANTHROPIC_BASE_URL="${ANTHROPIC_BASE_URL:-}" HTTPS_PROXY="${HTTPS_PROXY:-}" https_proxy="${https_proxy:-}" \
      NO_PROXY="${NO_PROXY:-}" no_proxy="${no_proxy:-}" NODE_EXTRA_CA_CERTS="${NODE_EXTRA_CA_CERTS:-}" \
      SSL_CERT_FILE="${SSL_CERT_FILE:-}" IS_SANDBOX=1 DISABLE_AUTOUPDATER=1 CLAUDE_CONFIG_DIR="$dir/cfg" \
      timeout "$TIME_CAP" claude -p "$(cat "$HERE/task-prompt.md")" --model "$MODEL" \
        --output-format stream-json --verbose --max-turns "$MAX_TURNS" --dangerously-skip-permissions \
        --strict-mcp-config --mcp-config '{"mcpServers":{}}' --disallowedTools WebFetch WebSearch \
        > "$dir/transcript.jsonl" 2> "$dir/stderr.log" || echo "exit=$?" > "$dir/exit.txt" ;;
  *) echo "usage: harness.sh baseline|setup|run ..." >&2; exit 2 ;;
esac

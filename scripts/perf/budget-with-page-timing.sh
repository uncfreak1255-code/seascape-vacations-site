#!/usr/bin/env bash
# Runs the Lighthouse budget and, on pull requests and manual runs, the
# every-page timing check at the same time. The page check spends most of its
# time waiting on each page's 1.1 s observation window, so running it beside
# Lighthouse keeps performance-budget near its CI budget (#1378 added it after
# Lighthouse and pushed the job from about 5 minutes to about 6.5).
# Both results still count: the step fails if either check fails, and the page
# timings are still written to page-loads.json for the artifact upload.
set -u

page_pid=""
if [ "${GITHUB_EVENT_NAME:-}" != "schedule" ] && [ "${PAGE_BROWSER_OUTCOME:-}" = "success" ]; then
  node scripts/perf/page-load.js > page-loads.json 2> page-loads.err &
  page_pid=$!
fi

npx --no-install lhci autorun --config=./lighthouserc.js
lh_status=$?

page_status=0
if [ -n "$page_pid" ]; then
  wait "$page_pid"
  page_status=$?
  if [ -s page-loads.err ]; then cat page-loads.err >&2; fi
fi

if [ "$lh_status" -ne 0 ]; then
  echo "performance-budget: Lighthouse budget failed (exit $lh_status)." >&2
  exit "$lh_status"
fi
if [ "$page_status" -ne 0 ]; then
  echo "performance-budget: built-page timing failed (exit $page_status)." >&2
  exit "$page_status"
fi
exit 0

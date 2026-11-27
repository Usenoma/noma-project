#!/usr/bin/env bash
# Deploys the NOMA frontend (Next.js) on the host, proxying /api to the API on 3100.
#
# Stops the old server BEFORE building so the running process never serves HTML
# whose chunk/css files are being replaced under it: a build that overwrites
# .next/ while the old server is live leaves the site unstyled (assets 404).
#
# Idempotent: only ever touches port 3101, never another project's services.
set -euo pipefail
cd "$(dirname "$0")/frontend"

BUILD_LOG=/home/ubuntu/noma-frontend-build.log
RUN_LOG=/home/ubuntu/noma-frontend.log

if command -v fuser >/dev/null; then fuser -k 3101/tcp 2>/dev/null || true; fi
sleep 2

echo "building..."
npm run build > "$BUILD_LOG" 2>&1

export API_ORIGIN=http://localhost:3100
nohup npm run start > "$RUN_LOG" 2>&1 &
sleep 4

if ss -ltn 2>/dev/null | grep -q ':3101'; then
  echo "noma frontend started on :3101"
else
  echo "frontend FAILED to bind :3101" >&2
  tail -20 "$RUN_LOG" >&2
  exit 1
fi

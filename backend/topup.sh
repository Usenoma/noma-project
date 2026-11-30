#!/bin/sh
# NOMA reward top-up — one command. Reads keys from ~/.topup.env (server) or .topup.env (repo root).
#   ./topup.sh <token> <amount> <decimals>
# e.g. ./topup.sh 0x1234... 100 18
set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
if [ -f "$SCRIPT_DIR/package.json" ]; then
  cd "$SCRIPT_DIR"          # repo root: backend/topup.sh
else
  cd "$SCRIPT_DIR/backend"  # run from repo root
fi
ENVF="$HOME/.topup.env"
[ -f "$ENVF" ] || ENVF="$SCRIPT_DIR/.topup.env"
[ -f "$ENVF" ] || { echo "missing $ENVF (ADMIN_KEY, TOPUP_KEY)"; exit 1; }
. "$ENVF"

[ $# -eq 3 ] || { echo "usage: topup.sh <token> <amount> <decimals>"; exit 1; }
TOKEN=$1; AMOUNT=$2; DECIMALS=$3

echo "registering reward asset (idempotent)…"
ADMIN_KEY="$ADMIN_KEY" npx tsx --env-file=.env scripts/admin-staking.ts addAsset "$TOKEN" || true

echo "top-up: approve + notifyReward($AMOUNT)…"
TOPUP_KEY="$TOPUP_KEY" npx tsx --env-file=.env scripts/topup-reward.ts "$TOKEN" "$AMOUNT" "$DECIMALS"
echo "done — stream is live for 7 days"

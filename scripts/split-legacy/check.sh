#!/usr/bin/env bash
# Phase 2 per-step gate: regenerate, then typecheck, lint, unit+parity tests, build, side-by-side smoke.
set -euo pipefail
cd "$(dirname "$0")/../.."
node scripts/split-legacy/split.ts | grep -E "shared lets|Math.random|TDZ|written" || true
npm run -s typecheck
npm run -s lint
npx vitest run 2>&1 | grep -E "Tests |FAIL" || true
npx vitest run >/dev/null 2>&1 || { echo "vitest failed"; exit 1; }
npm run -s build >/dev/null && echo "build ok"
mkdir -p node_modules/.cache
timeout 400 node scripts/split-legacy/smoke.ts > node_modules/.cache/dc-smoke.txt 2>&1 || { cat node_modules/.cache/dc-smoke.txt; exit 1; }
tail -3 node_modules/.cache/dc-smoke.txt

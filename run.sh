#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

PR=30725
REPO=https://github.com/oven-sh/bun
RUNS="${RUNS:-3}"
SKIP_BUILD=0
[[ "${1:-}" == "--skip-build" ]] && SKIP_BUILD=1

if [[ $SKIP_BUILD -eq 0 ]]; then
  if [[ ! -d bun-src ]]; then
    echo "==> Cloning oven-sh/bun (PR head)"
    git clone --filter=blob:none "$REPO" bun-src
  fi
  pushd bun-src >/dev/null
  git fetch origin "pull/$PR/head:pr-$PR" --force
  git checkout "pr-$PR"
  git checkout -- . && git clean -fd src test 2>/dev/null || true

  echo "==> Building PR binary (release)"
  bun run build:release --build-dir=build/release-pr

  echo "==> Reverse-applying PR diff for baseline"
  curl -fsSL "$REPO/pull/$PR.diff" | git apply -R --3way

  echo "==> Building baseline binary (release)"
  bun run build:release --build-dir=build/release-base

  git checkout -- . # restore tree to PR head
  popd >/dev/null

  export BUN_PR_BIN="$PWD/bun-src/build/release-pr/bun"
  export BUN_BASE_BIN="$PWD/bun-src/build/release-base/bun"
fi

: "${BUN_PR_BIN:?set BUN_PR_BIN or run without --skip-build}"
: "${BUN_BASE_BIN:?set BUN_BASE_BIN or run without --skip-build}"

echo "==> PR:       $("$BUN_PR_BIN" --version) ($BUN_PR_BIN)"
echo "==> baseline: $("$BUN_BASE_BIN" --version) ($BUN_BASE_BIN)"

echo "==> Installing bench deps (express)"
bun install --silent

mkdir -p results
rm -f results/*.jsonl

for run in $(seq 1 "$RUNS"); do
  for variant in base pr; do
    bin_var="BUN_BASE_BIN"; [[ $variant == pr ]] && bin_var="BUN_PR_BIN"
    for scenario in hello express cli-burst cli-pure; do
      echo "==> run $run/$RUNS  $variant  $scenario"
      bun driver.ts --bin "${!bin_var}" --variant "$variant" --scenario "$scenario" \
        >> "results/$scenario.jsonl"
    done
  done
done

echo ""
bun report.ts results

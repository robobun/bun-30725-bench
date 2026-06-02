Run context: robobun's core-capped CI container (noisy neighbors), RUNS=1,
IDLE_SECS=60, LOAD_SECS=8, CONCURRENCY=16. Binaries built from the same tree
(oven-sh/bun @ 61bd9976e1) differing only by the PR diff.

Caveats:
- Single run per scenario: RPS/RTT swings of ±20-30% appear in BOTH directions
  across scenarios; treat CPU-during-idle and RSS as the reliable columns.
- Oneshot rows that looked slow in the single-run table (json-roundtrip,
  url-churn, alloc-promises, spawn-chain) were re-run 3x interleaved: medians
  show parity or PR slightly faster (json-roundtrip base 6418ms vs PR 5649ms).
  The originals ran ~1h apart under different container load.
- cli-burst-idle-40mb: PR's JS heap dropped 38.62 -> 0.21 MB (workload line)
  but OS page return lagged in this run (RSS ~flat); buffers/repeated-bursts
  variants returned pages fully (97.8 -> 34.7, 77.5 -> 37.5). Block decommit
  timing varies by allocation type; heapMB is the direct effect.

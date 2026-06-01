# bun-30725-bench

A/B benchmark for [oven-sh/bun#30725](https://github.com/oven-sh/bun/pull/30725)
(GarbageCollectionController: fire up to 2 Full GCs before going to slow interval).

Builds two release binaries from the **same tree** — PR head, and PR head with the
PR's diff reverse-applied, so the only delta is the GC change — then runs **53
scenarios** against both and prints comparison tables.

Expected outcome across the board: **RTT and e2e wall time unchanged, CPU flat,
RSS clearly down** in the idle-after-work scenarios.

## Scenario matrix

| Kind | Count | What it measures |
|---|---|---|
| `server-*` (12) | Bun.serve ×7 (hello, JSON, POST echo, 256 KB, streaming, routes, headers), node:http ×2, Express ×3 (hello, JSON bodies, middleware stack) | 15 s load → 75 s idle → 15 s load. RTT p50/p99 + RPS per phase, CPU consumed during idle, RSS at idle start/end. |
| `ws-echo` (1) | WebSocket echo, connections held open across idle | message RTT per burst phase, idle CPU/RSS |
| `cli-*` (12) | pure idle, 40 MB/200 MB garbage bursts, 200 MB fully-live (worst case), repeated bursts, heartbeat timer, 1000 pending timers, pending promise, JIT-warmed code, string burst, Buffer burst, child process | CPU + RSS trajectory at 1 Hz over a 120 s window |
| `duty-*` (3) | 1 s busy/2 s pause, 5 s busy/35 s pause (re-arms the transition each cycle), 100 ms microbursts (never idle long enough) | CPU flatness across fast/slow transitions |
| oneshot (25) | object/array/string/rope/Buffer/TypedArray/closure/Map/promise/class churn, mixed lifetimes, retained growth, JSON round-trip, regex, Headers/Response/URL/TextEncoder/CryptoHasher/WeakRef churn, startup ×2, small bun:test suite, fs walk, spawn chain | wall time, user+sys CPU, max RSS — fixed work, parity expected |

## Usage

On a Linux box able to build bun from source
([build docs](https://github.com/oven-sh/bun/blob/main/CONTRIBUTING.md)), with `bun` installed:

```sh
git clone https://github.com/robobun/bun-30725-bench
cd bun-30725-bench
./run.sh              # full suite: 2 builds + 53 scenarios × 2 variants × 2 runs
```

Useful variations:

```sh
./run.sh --quick                         # IDLE 45 s, LOAD 8 s, 1 run (~45 min after builds)
ONLY='server-*' ./run.sh --skip-build    # one kind only, with existing binaries:
BUN_PR_BIN=... BUN_BASE_BIN=... ./run.sh --skip-build
RUNS=5 IDLE_SECS=120 ./run.sh            # more runs / longer idle
```

Results land in `results/*.jsonl` + `results/report.md`.

### Runtime budget

Servers/ws dominate: 13 scenarios × (5+15+75+15) s × 2 variants × RUNS. With the
defaults (RUNS=2) the suite is ≈ 2.5 h after the two builds (~15 min each on a
big machine). `--quick` cuts that to ≈ 45 min.

## Method notes

- The driver samples the target's `/proc/<pid>/stat` (utime+stime) and `VmRSS` at
  1 Hz from a separate process; for oneshots it uses wait4 rusage (user/sys CPU,
  maxRSS) so short runs aren't quantized by the sampler.
- Load generation is a fixed-concurrency in-process fetch/WebSocket loop —
  deliberately identical across variants. Compare A vs B, not absolute numbers.
- Keep `IDLE_SECS ≥ 45`: the controller's fast→slow transition needs ~30 s of
  stable heap at the default 1 s tick. `duty-5s-busy-35s-pause` and
  `cli-repeated-bursts` only exercise repeated transitions with
  `IDLE_SECS ≥ 120` / `≥ 180` respectively.
- Run on an otherwise-quiet machine; pin with `taskset` for cleaner isolation.

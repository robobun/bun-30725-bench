# bun-30725-bench

A/B benchmark for [oven-sh/bun#30725](https://github.com/oven-sh/bun/pull/30725)
(GarbageCollectionController: fire up to 2 Full GCs before going to slow interval).

Builds two release binaries from the **same tree** — PR head, and PR head with the
PR's diff reverse-applied (so the only delta is the GC change) — then runs three
scenarios against both and prints a comparison table:

| Scenario | What it shows |
|---|---|
| `hello` | Long-lived `Bun.serve` hello-world: load burst → 75 s idle → load burst. RTT p50/p99 per phase, CPU during idle, RSS before/after idle. |
| `express` | Express server echoing ~8 KB JSON request/response bodies, same phase pattern. |
| `cli-burst` | CLI that allocates ~40 MB of garbage then idles 120 s. CPU + RSS trajectory. |
| `cli-pure` | CLI that just idles 120 s with a trivial heap. CPU floor. |

Expected result: RTT and CPU flat; RSS clearly down after the idle window on the PR binary.

## Usage

On a Linux box able to build bun from source
([build docs](https://github.com/oven-sh/bun/blob/main/CONTRIBUTING.md)), with `bun` installed:

```sh
git clone https://github.com/robobun/bun-30725-bench
cd bun-30725-bench
./run.sh
```

`run.sh` clones oven-sh/bun into `./bun-src`, builds both binaries (~10–20 min each on a
big machine), runs the suite (~12 min), and prints the table. Results also land in
`results/` as JSONL.

Already have binaries? Skip the builds:

```sh
BUN_PR_BIN=/path/to/bun-with-pr BUN_BASE_BIN=/path/to/bun-baseline ./run.sh --skip-build
```

Knobs:

- `IDLE_SECS` (default 75 for servers, 120 for CLIs) — idle window length. The GC
  controller's fast→slow transition is at ~30 s of stable heap with the default 1 s tick,
  so keep this ≥ 45.
- `LOAD_SECS` (default 15), `CONCURRENCY` (default 32) — load phases.
- `RUNS` (default 3) — repetitions per scenario per binary (interleaved; medians reported).

## Method notes

- The driver samples the target process's `/proc/<pid>/stat` (utime+stime) and
  `/proc/<pid>/status` (VmRSS) at 1 Hz from a separate process; sampling cost is not
  attributed to the target.
- Load generation is a plain in-process `fetch` loop with fixed concurrency — not a
  max-throughput rig. It's deliberately identical across binaries; compare A vs B,
  not absolute numbers.
- Servers and the load driver run on the same host. Pin with `taskset` if you want
  cleaner isolation.

// Declarative scenario registry. Four kinds:
//
//  server  — long-lived HTTP process: load → idle → load. RTT p50/p99 per
//            phase, CPU during the idle window, RSS at idle start/end.
//  ws      — long-lived WebSocket echo server: message bursts with open
//            connections held across the idle window.
//  cli     — long-lived idle-ish process: CPU + RSS trajectory at 1 Hz.
//  oneshot — fixed amount of work then exit: wall time, user/sys CPU, max RSS
//            (throughput/e2e parity checks — the GC change must not move these).

export type Scenario =
  | { kind: "server"; script: string; body?: string }
  | { kind: "ws"; script: string }
  | { kind: "cli"; script: string }
  | { kind: "oneshot"; script: string };

const JSON_BODY_8K = JSON.stringify({
  items: Array.from({ length: 200 }, (_, i) => ({ i, payload: "x".repeat(24) })),
});

export const SCENARIOS: Record<string, Scenario> = {
  // ── servers: Bun.serve ────────────────────────────────────────────────
  "server-bun-hello": { kind: "server", script: "servers/bun-hello.ts" },
  "server-bun-json": { kind: "server", script: "servers/bun-json.ts" },
  "server-bun-post-echo": { kind: "server", script: "servers/bun-post-echo.ts", body: JSON_BODY_8K },
  "server-bun-big-response": { kind: "server", script: "servers/bun-big-response.ts" },
  "server-bun-streaming": { kind: "server", script: "servers/bun-streaming.ts" },
  "server-bun-routes": { kind: "server", script: "servers/bun-routes.ts" },
  "server-bun-headers": { kind: "server", script: "servers/bun-headers.ts" },

  // ── servers: node:http ────────────────────────────────────────────────
  "server-node-hello": { kind: "server", script: "servers/node-hello.mjs" },
  "server-node-post-echo": { kind: "server", script: "servers/node-post-echo.mjs", body: JSON_BODY_8K },

  // ── servers: Express ──────────────────────────────────────────────────
  "server-express-hello": { kind: "server", script: "servers/express-hello.mjs" },
  "server-express-bodies": { kind: "server", script: "servers/express-bodies.mjs", body: JSON_BODY_8K },
  "server-express-middleware": { kind: "server", script: "servers/express-middleware.mjs", body: JSON_BODY_8K },

  // ── websocket ─────────────────────────────────────────────────────────
  "ws-echo": { kind: "ws", script: "servers/ws-echo.ts" },

  // ── CLI idle (the scenario this PR targets) ──────────────────────────
  "cli-pure-idle": { kind: "cli", script: "workloads/cli-pure-idle.ts" },
  "cli-burst-idle-40mb": { kind: "cli", script: "workloads/cli-burst-idle.ts" },
  "cli-burst-idle-200mb": { kind: "cli", script: "workloads/cli-burst-idle-200mb.ts" },
  "cli-live-idle-200mb": { kind: "cli", script: "workloads/cli-live-idle-200mb.ts" },
  "cli-repeated-bursts": { kind: "cli", script: "workloads/cli-repeated-bursts.ts" },
  "cli-timer-idle": { kind: "cli", script: "workloads/cli-timer-idle.ts" },
  "cli-many-timers-idle": { kind: "cli", script: "workloads/cli-many-timers-idle.ts" },
  "cli-pending-promise-idle": { kind: "cli", script: "workloads/cli-pending-promise-idle.ts" },
  "cli-jit-warm-idle": { kind: "cli", script: "workloads/cli-jit-warm-idle.ts" },
  "cli-strings-burst-idle": { kind: "cli", script: "workloads/cli-strings-burst-idle.ts" },
  "cli-buffers-burst-idle": { kind: "cli", script: "workloads/cli-buffers-burst-idle.ts" },
  "cli-child-idle": { kind: "cli", script: "workloads/cli-child-idle.ts" },

  // ── duty cycles (CPU flatness across fast/slow transitions) ──────────
  "duty-1s-busy-2s-pause": { kind: "cli", script: "workloads/duty-cycle.ts" },
  "duty-5s-busy-35s-pause": { kind: "cli", script: "workloads/duty-cycle-long.ts" },
  "duty-microbursts": { kind: "cli", script: "workloads/duty-microbursts.ts" },

  // ── oneshot throughput / e2e parity (fixed work) ──────────────────────
  "alloc-objects": { kind: "oneshot", script: "workloads/alloc-objects.ts" },
  "alloc-arrays": { kind: "oneshot", script: "workloads/alloc-arrays.ts" },
  "alloc-strings": { kind: "oneshot", script: "workloads/alloc-strings.ts" },
  "alloc-ropes": { kind: "oneshot", script: "workloads/alloc-ropes.ts" },
  "alloc-buffers": { kind: "oneshot", script: "workloads/alloc-buffers.ts" },
  "alloc-typed-arrays": { kind: "oneshot", script: "workloads/alloc-typed-arrays.ts" },
  "alloc-closures": { kind: "oneshot", script: "workloads/alloc-closures.ts" },
  "alloc-maps-sets": { kind: "oneshot", script: "workloads/alloc-maps-sets.ts" },
  "alloc-promises": { kind: "oneshot", script: "workloads/alloc-promises.ts" },
  "alloc-classes": { kind: "oneshot", script: "workloads/alloc-classes.ts" },
  "alloc-mixed-lifetimes": { kind: "oneshot", script: "workloads/alloc-mixed-lifetimes.ts" },
  "alloc-retained-growth": { kind: "oneshot", script: "workloads/alloc-retained-growth.ts" },
  "json-roundtrip": { kind: "oneshot", script: "workloads/json-roundtrip.ts" },
  "regex-churn": { kind: "oneshot", script: "workloads/regex-churn.ts" },
  "headers-churn": { kind: "oneshot", script: "workloads/headers-churn.ts" },
  "response-churn": { kind: "oneshot", script: "workloads/response-churn.ts" },
  "url-churn": { kind: "oneshot", script: "workloads/url-churn.ts" },
  "textencoder-churn": { kind: "oneshot", script: "workloads/textencoder-churn.ts" },
  "crypto-hash-churn": { kind: "oneshot", script: "workloads/crypto-hash-churn.ts" },
  "weakrefs-churn": { kind: "oneshot", script: "workloads/weakrefs-churn.ts" },

  // ── oneshot startup / tooling e2e ─────────────────────────────────────
  "startup-hello": { kind: "oneshot", script: "workloads/startup-hello.ts" },
  "startup-require-express": { kind: "oneshot", script: "workloads/startup-require-express.mjs" },
  "test-runner-small": { kind: "oneshot", script: "workloads/run-small-test-suite.ts" },
  "fs-walk": { kind: "oneshot", script: "workloads/fs-walk.ts" },
  "spawn-chain": { kind: "oneshot", script: "workloads/spawn-chain.ts" },
};

if (import.meta.main) {
  const names = Object.keys(SCENARIOS);
  if (process.argv.includes("--list")) console.log(names.join("\n"));
  else console.log(`${names.length} scenarios`);
}

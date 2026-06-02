
# bun#30725 benchmark — medians of 1 run(s) per variant

### server-bun-hello

| metric | baseline | PR |
|---|---|---|
| RPS before idle | 71352 | 55627 |
| RTT p50 before idle (ms) | 0.18 | 0.23 |
| RTT p99 before idle (ms) | 0.90 | 1.22 |
| RPS after idle | 70174 | 72232 |
| RTT p50 after idle (ms) | 0.19 | 0.19 |
| RTT p99 after idle (ms) | 0.93 | 0.92 |
| CPU during idle (s) | 0.080 | 0.100 |
| RSS at idle start (MB) | 40.0 | 40.0 |
| RSS at idle end (MB) | 39.9 | 39.4 |

### server-bun-json

| metric | baseline | PR |
|---|---|---|
| RPS before idle | 15958 | 17867 |
| RTT p50 before idle (ms) | 0.89 | 0.78 |
| RTT p99 before idle (ms) | 2.54 | 2.15 |
| RPS after idle | 15920 | 14222 |
| RTT p50 after idle (ms) | 0.90 | 1.23 |
| RTT p99 after idle (ms) | 2.51 | 2.62 |
| CPU during idle (s) | 0.120 | 0.090 |
| RSS at idle start (MB) | 42.3 | 41.9 |
| RSS at idle end (MB) | 41.6 | 41.2 |

### server-bun-post-echo

| metric | baseline | PR |
|---|---|---|
| RPS before idle | 8203 | 10125 |
| RTT p50 before idle (ms) | 1.93 | 1.40 |
| RTT p99 before idle (ms) | 4.51 | 3.67 |
| RPS after idle | 10034 | 8402 |
| RTT p50 after idle (ms) | 1.38 | 1.77 |
| RTT p99 after idle (ms) | 3.95 | 4.74 |
| CPU during idle (s) | 0.090 | 0.180 |
| RSS at idle start (MB) | 42.5 | 41.9 |
| RSS at idle end (MB) | 42.3 | 41.8 |

### server-bun-big-response

| metric | baseline | PR |
|---|---|---|
| RPS before idle | 11642 | 8387 |
| RTT p50 before idle (ms) | 1.34 | 1.66 |
| RTT p99 before idle (ms) | 2.85 | 5.57 |
| RPS after idle | 11132 | 9367 |
| RTT p50 after idle (ms) | 1.40 | 1.54 |
| RTT p99 after idle (ms) | 3.02 | 4.80 |
| CPU during idle (s) | 0.110 | 0.090 |
| RSS at idle start (MB) | 40.7 | 40.3 |
| RSS at idle end (MB) | 40.5 | 40.1 |

### server-bun-streaming

| metric | baseline | PR |
|---|---|---|
| RPS before idle | 11528 | 10400 |
| RTT p50 before idle (ms) | 1.30 | 1.48 |
| RTT p99 before idle (ms) | 3.21 | 4.00 |
| RPS after idle | 11121 | 11108 |
| RTT p50 after idle (ms) | 1.41 | 1.31 |
| RTT p99 after idle (ms) | 3.32 | 3.82 |
| CPU during idle (s) | 0.120 | 0.110 |
| RSS at idle start (MB) | 47.4 | 47.2 |
| RSS at idle end (MB) | 47.3 | 46.0 |

### server-bun-routes

| metric | baseline | PR |
|---|---|---|
| RPS before idle | 72990 | 59786 |
| RTT p50 before idle (ms) | 0.19 | 0.23 |
| RTT p99 before idle (ms) | 0.99 | 1.09 |
| RPS after idle | 67582 | 64204 |
| RTT p50 after idle (ms) | 0.20 | 0.20 |
| RTT p99 after idle (ms) | 1.08 | 1.13 |
| CPU during idle (s) | 0.080 | 0.080 |
| RSS at idle start (MB) | 34.4 | 34.1 |
| RSS at idle end (MB) | 34.4 | 34.2 |

### server-bun-headers

| metric | baseline | PR |
|---|---|---|
| RPS before idle | 52784 | 51447 |
| RTT p50 before idle (ms) | 0.27 | 0.26 |
| RTT p99 before idle (ms) | 1.14 | 1.26 |
| RPS after idle | 53188 | 53850 |
| RTT p50 after idle (ms) | 0.26 | 0.26 |
| RTT p99 after idle (ms) | 1.17 | 1.17 |
| CPU during idle (s) | 0.100 | 0.200 |
| RSS at idle start (MB) | 42.6 | 42.4 |
| RSS at idle end (MB) | 41.9 | 42.1 |

### server-node-hello

| metric | baseline | PR |
|---|---|---|
| RPS before idle | 51832 | 49991 |
| RTT p50 before idle (ms) | 0.28 | 0.28 |
| RTT p99 before idle (ms) | 1.19 | 1.10 |
| RPS after idle | 51326 | 33795 |
| RTT p50 after idle (ms) | 0.28 | 0.35 |
| RTT p99 after idle (ms) | 1.10 | 2.36 |
| CPU during idle (s) | 0.130 | 0.220 |
| RSS at idle start (MB) | 77.1 | 76.5 |
| RSS at idle end (MB) | 76.9 | 57.1 |

### server-node-post-echo

| metric | baseline | PR |
|---|---|---|
| RPS before idle | 7534 | 6532 |
| RTT p50 before idle (ms) | 2.18 | 2.28 |
| RTT p99 before idle (ms) | 5.07 | 5.93 |
| RPS after idle | 8834 | 6337 |
| RTT p50 after idle (ms) | 1.50 | 2.37 |
| RTT p99 after idle (ms) | 4.64 | 6.63 |
| CPU during idle (s) | 0.100 | 0.100 |
| RSS at idle start (MB) | 58.0 | 58.0 |
| RSS at idle end (MB) | 57.8 | 57.8 |

### server-express-hello

| metric | baseline | PR |
|---|---|---|
| RPS before idle | 24016 | 25342 |
| RTT p50 before idle (ms) | 0.56 | 0.57 |
| RTT p99 before idle (ms) | 2.28 | 2.13 |
| RPS after idle | 26626 | 26705 |
| RTT p50 after idle (ms) | 0.54 | 0.54 |
| RTT p99 after idle (ms) | 1.95 | 2.09 |
| CPU during idle (s) | 0.140 | 0.230 |
| RSS at idle start (MB) | 78.8 | 69.9 |
| RSS at idle end (MB) | 69.8 | 69.7 |

### server-express-bodies

| metric | baseline | PR |
|---|---|---|
| RPS before idle | 4685 | 4662 |
| RTT p50 before idle (ms) | 3.11 | 3.24 |
| RTT p99 before idle (ms) | 7.62 | 7.84 |
| RPS after idle | 4871 | 4851 |
| RTT p50 after idle (ms) | 3.13 | 2.96 |
| RTT p99 after idle (ms) | 7.47 | 7.68 |
| CPU during idle (s) | 0.110 | 0.230 |
| RSS at idle start (MB) | 86.4 | 72.7 |
| RSS at idle end (MB) | 74.9 | 72.5 |

### server-express-middleware

| metric | baseline | PR |
|---|---|---|
| RPS before idle | 5938 | 5236 |
| RTT p50 before idle (ms) | 2.46 | 2.85 |
| RTT p99 before idle (ms) | 6.17 | 6.80 |
| RPS after idle | 5678 | 3773 |
| RTT p50 after idle (ms) | 2.48 | 3.89 |
| RTT p99 after idle (ms) | 6.69 | 10.34 |
| CPU during idle (s) | 0.120 | 0.150 |
| RSS at idle start (MB) | 76.0 | 77.2 |
| RSS at idle end (MB) | 75.2 | 72.5 |

### ws-echo

| metric | baseline | PR |
|---|---|---|
| RTT p50 before idle (ms) | 0.20 | 0.40 |
| RTT p99 before idle (ms) | 1.48 | 2.34 |
| RTT p50 after idle (ms) | 0.40 | 0.57 |
| RTT p99 after idle (ms) | 2.00 | 4.55 |
| CPU during idle (s) | 0.120 | 0.100 |
| RSS at idle start (MB) | 40.4 | 40.0 |
| RSS at idle end (MB) | 40.1 | 39.7 |

### long-lived CLI / duty-cycle scenarios

| scenario | CPU base (s) | CPU PR (s) | RSS@end base (MB) | RSS@end PR (MB) |
|---|---|---|---|---|
| cli-pure-idle | 0.110 | 0.120 | 32.8 | 32.5 |
| cli-burst-idle-40mb | 0.180 | 0.170 | 74.4 | 73.9 |
| cli-burst-idle-200mb | 0.290 | 0.200 | 37.6 | 37.2 |
| cli-live-idle-200mb | 0.340 | 0.430 | 234.8 | 234.5 |
| cli-repeated-bursts | 0.400 | 0.490 | 77.5 | 37.5 |
| cli-timer-idle | 0.130 | 0.130 | 33.7 | 33.5 |
| cli-many-timers-idle | 0.110 | 0.120 | 34.6 | 34.6 |
| cli-pending-promise-idle | 0.130 | 0.130 | 33.1 | 32.8 |
| cli-jit-warm-idle | 0.370 | 0.530 | 39.8 | 39.6 |
| cli-strings-burst-idle | 0.220 | 0.250 | 41.0 | 40.3 |
| cli-buffers-burst-idle | 0.100 | 0.170 | 97.8 | 34.7 |
| cli-child-idle | 0.130 | 0.120 | 33.5 | 33.3 |
| duty-1s-busy-2s-pause | 21.090 | 21.610 | 64.3 | 40.7 |
| duty-5s-busy-35s-pause | 5.290 | 5.580 | 40.2 | 40.0 |
| duty-microbursts | 6.860 | 6.400 | 54.4 | 55.3 |

### oneshot scenarios (fixed work — parity expected)

| scenario | wall base (ms) | wall PR (ms) | cpu base (ms) | cpu PR (ms) | maxRSS base (MB) | maxRSS PR (MB) |
|---|---|---|---|---|---|---|
| alloc-objects | 3075 | 3385 | 3387 | 3613 | 99.8 | 99.8 |
| alloc-arrays | 249 | 261 | 313 | 318 | 74.8 | 75.8 |
| alloc-strings | 101 | 98 | 114 | 108 | 100.9 | 100.7 |
| alloc-ropes | 82 | 75 | 90 | 81 | 84.8 | 84.9 |
| alloc-buffers | 110 | 120 | 123 | 137 | 65.7 | 66.8 |
| alloc-typed-arrays | 110 | 116 | 127 | 127 | 67.7 | 67.8 |
| alloc-closures | 92 | 82 | 118 | 104 | 70.8 | 71.8 |
| alloc-maps-sets | 378 | 451 | 421 | 500 | 79.4 | 77.2 |
| alloc-promises | 32 | 53 | 37 | 62 | 47.7 | 46.9 |
| alloc-classes | 66 | 63 | 77 | 72 | 71.9 | 70.8 |
| alloc-mixed-lifetimes | 61 | 87 | 75 | 103 | 74.8 | 74.9 |
| alloc-retained-growth | 112 | 133 | 131 | 154 | 186.8 | 184.8 |
| json-roundtrip | 5806 | 6952 | 5947 | 6978 | 86.2 | 89.9 |
| regex-churn | 442 | 473 | 469 | 480 | 72.8 | 73.9 |
| headers-churn | 293 | 326 | 292 | 318 | 125.9 | 124.0 |
| response-churn | 154 | 140 | 157 | 135 | 85.8 | 86.9 |
| url-churn | 981 | 1312 | 986 | 1323 | 220.6 | 222.7 |
| textencoder-churn | 199 | 218 | 205 | 219 | 100.9 | 100.0 |
| crypto-hash-churn | 81 | 71 | 73 | 70 | 65.9 | 63.8 |
| weakrefs-churn | 37 | 46 | 32 | 39 | 46.7 | 44.7 |
| startup-hello | 21 | 22 | 14 | 13 | 36.6 | 38.5 |
| startup-require-express | 141 | 118 | 147 | 108 | 49.9 | 50.0 |
| test-runner-small | 74 | 60 | 61 | 47 | 39.8 | 39.9 |
| fs-walk | 47 | 52 | 45 | 35 | 38.8 | 36.9 |
| spawn-chain | 811 | 1032 | 798 | 942 | 37.5 | 36.4 |


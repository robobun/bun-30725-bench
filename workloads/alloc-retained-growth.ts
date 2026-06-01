// Monotonic retained growth to ~150 MB — measures allocation-path timing
// while the heap only grows (the code path this PR must not change).
const retained: number[][] = [];
for (let i = 0; i < 19_000; i++) retained.push(new Array(1000).fill(i));
console.log(`retainedMB=${((retained.length * 8000) / 1048576).toFixed(0)}`);

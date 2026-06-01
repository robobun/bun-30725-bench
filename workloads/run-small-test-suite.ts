// Runs a 60-test bun:test suite in a child — tooling e2e.
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = mkdtempSync(join(tmpdir(), "bench-test-"));
let src = `import { test, expect } from "bun:test";\n`;
for (let i = 0; i < 60; i++) {
  src += `test("t${i}", () => { expect([...Array(${(i % 7) + 1}).keys()].reduce((a,b)=>a+b,0)).toBe(${Array.from({ length: (i % 7) + 1 }, (_, k) => k).reduce((a, b) => a + b, 0)}); });\n`;
}
writeFileSync(join(dir, "suite.test.ts"), src);
const p = Bun.spawn({ cmd: [process.execPath, "test", "suite.test.ts"], cwd: dir, stdout: "ignore", stderr: "ignore" });
const code = await p.exited;
rmSync(dir, { recursive: true, force: true });
console.log(`exit=${code}`);

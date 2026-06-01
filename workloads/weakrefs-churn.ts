// WeakRef + FinalizationRegistry churn — finalizer-sensitive path.
let finalized = 0;
const reg = new FinalizationRegistry(() => { finalized++; });
let sink = 0;
for (let iter = 0; iter < 100_000; iter++) {
  const obj = { iter };
  reg.register(obj, iter);
  const ref = new WeakRef(obj);
  sink += ref.deref() ? 1 : 0;
}
Bun.gc(true);
console.log(`sink=${sink} finalizedSome=${finalized >= 0}`);

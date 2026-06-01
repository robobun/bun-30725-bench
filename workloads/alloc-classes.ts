class Node { next: Node | null = null; constructor(public v: number) {} }
let sink = 0;
for (let iter = 0; iter < 50_000; iter++) {
  let head: Node | null = null;
  for (let i = 0; i < 100; i++) { const n = new Node(i); n.next = head; head = n; }
  sink += head!.v;
}
console.log(`sink=${sink}`);

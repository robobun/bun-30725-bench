// Streamed response: 16 chunks of 4 KB per request.
const chunk = new TextEncoder().encode("s".repeat(4096));
const server = Bun.serve({
  port: 0,
  fetch() {
    return new Response(
      new ReadableStream({
        pull(controller) {
          for (let i = 0; i < 16; i++) controller.enqueue(chunk);
          controller.close();
        },
      }),
    );
  },
});
console.log(`http://localhost:${server.port}/`);

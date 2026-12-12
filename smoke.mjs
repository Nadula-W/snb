import { createServer } from "vite";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
await access(".studio-data").then(
  () => {
    throw Error("Test needs a clean copy");
  },
  () => {},
);
const server = await createServer();
await server.listen();
try {
  const base = "http://127.0.0.1:3000";
  const call = async (a, value) => {
    const r = await fetch(
      base + "/api?a=" + a,
      value
        ? {
            method: "POST",
            headers: { "x-studio": "1", "content-type": "image/webp" },
            body: Buffer.isBuffer(value) ? value : JSON.stringify(value),
          }
        : {},
    );
    assert.equal(r.status, 200);
    return r.json();
  };
  for (const path of ["/", "/admin", "/app/page.tsx", "/reel.mp4"])
    assert.equal((await fetch(base + path)).status, 200);
  const media = await readFile("public/2.webp");
  const url = await call("upload", media);
  const partial = await fetch(base + url, { headers: { Range: "bytes=0-66" } });
  assert.equal(partial.status, 206);
  assert.deepEqual(
    Buffer.from(await partial.arrayBuffer()),
    media.subarray(0, 67),
  );
  const data = { name: "Test", projects: [{ cover: url, live: true }] };
  await call("save", data);
  assert.deepEqual((await call("")).data, data);
  await call("contact", {
    name: "Test",
    service: "Film",
    message: "Example",
    email: "example@example.com",
  });
  const m = (await call("inbox", {})).items[0];
  assert.equal(m.message, "Example");
  await call("delete", { key: m.key });
  assert.equal((await call("inbox", {})).items.length, 0);
  console.log("Local integration tests passed");
} finally {
  await server.close();
}

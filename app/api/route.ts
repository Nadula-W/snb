// Local, single-user backend. Access is restricted to loopback in vite.config.ts.
import {
  mkdir,
  readFile,
  writeFile,
  rename,
  readdir,
  unlink,
  stat,
} from "node:fs/promises";
import { createReadStream } from "node:fs";
import { randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { join } from "node:path";

const dir = join(process.cwd(), ".studio-data");
const path = (file: string) => join(dir, file);
const formats: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
};
async function store(name: string, data: unknown) {
  const tmp = path(randomUUID() + ".tmp");
  await writeFile(tmp, JSON.stringify(data, null, 2));
  await rename(tmp, path(name));
}
async function read(name: string) {
  try {
    return JSON.parse(await readFile(path(name), "utf8"));
  } catch (e: any) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
}
export async function handle(req: IncomingMessage, res: ServerResponse) {
  const params = new URL(req.url || "/", "http://127.0.0.1").searchParams;
  const action = params.get("a");
  const json = (data: unknown, code = 200) => {
    res.writeHead(code, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  };
  const fail = (error: string, code = 400) => json({ error }, code);
  await mkdir(dir, { recursive: true });
  if (req.method === "GET" && action === "file") {
    const id = params.get("id") || "";
    if (!/^media-[a-f0-9-]+\.(jpg|webp|png|mp4|webm)$/.test(id))
      return fail("Missing media", 404);
    const info = await stat(path(id)).catch(() => null);
    if (!info) return fail("Missing media", 404);
    const mime = Object.keys(formats).find((k) =>
      id.endsWith("." + formats[k]),
    )!;
    const size = info.size;
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    const start = Number(range?.[1] || 0),
      end = Math.min(Number(range?.[2] || size - 1), size - 1);
    if (start > end) return fail("Invalid range", 416);
    if (range) res.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
    res.writeHead(range ? 206 : 200, {
      "Content-Type": mime,
      "Content-Length": end - start + 1,
      "Accept-Ranges": "bytes",
      "X-Content-Type-Options": "nosniff",
    });
    createReadStream(path(id), { start, end })
      .on("error", () => res.destroy())
      .pipe(res);
    return;
  }
  if (req.method === "GET")
    return json({ admin: true, data: await read("portfolio.json") });
  if (req.method !== "POST" || req.headers["x-studio"] !== "1")
    return fail("Invalid request", 403);
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > (action === "upload" ? 80000000 : 2000000))
      return fail("File or project too large", 413);
    chunks.push(chunk);
  }
  const body = Buffer.concat(chunks);
  if (action === "upload") {
    const ext = formats[req.headers["content-type"] || ""];
    if (!ext || !total)
      return fail("Select a JPEG, PNG, WebP, MP4 or WebM file.");
    const file = "media-" + randomUUID() + "." + ext;
    await writeFile(path(file), body);
    return json("/api?a=file&id=" + file);
  }
  let v;
  try {
    v = JSON.parse(body.toString());
  } catch {
    return fail("Invalid request");
  }
  if (action === "save" && Array.isArray(v?.projects) && v.name?.trim()) {
    await store("portfolio.json", v);
    return json(true);
  }
  if (action === "contact") {
    const { name, email, message, service } = v;
    if (
      ![name, email, message, service].every(
        (s) => typeof s === "string" && s.trim() && s.length <= 3000,
      ) ||
      !/^\S+@\S+\.\S+$/.test(email)
    )
      return fail("Check your details.");
    const time = Date.now(),
      key = "msg-" + time + "-" + randomUUID() + ".json";
    await store(key, { key, name, email, message, service, time });
    return json(true);
  }
  const messagePattern = /^msg-[a-f0-9-]+\.json$/;
  if (action === "inbox") {
    const names = (await readdir(dir))
      .filter((s) => messagePattern.test(s))
      .sort()
      .reverse();
    return json({
      items: (await Promise.all(names.map(read))).filter(Boolean),
      cursor: null,
    });
  }
  if (
    action === "delete" &&
    typeof v?.key === "string" &&
    messagePattern.test(v.key)
  ) {
    await unlink(path(v.key));
    return json(true);
  }
  return fail("Invalid action");
}

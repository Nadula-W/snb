import { defineConfig, type Connect } from "vite";
import react from "@vitejs/plugin-react";
import { handle } from "./app/api/route";

function install(server: { middlewares: Connect.Server }) {
  server.middlewares.use("/api", (req, res) => {
    const host = req.headers.host;
    if (
      !host ||
      !/^127\.0\.0\.1:3000$/.test(host) ||
      (req.headers.origin && req.headers.origin !== "http://" + host) ||
      req.headers["sec-fetch-site"] === "cross-site"
    ) {
      res.writeHead(403).end();
      return;
    }
    res.setHeader("Cache-Control", "no-store");
    handle(req, res).catch((err) => {
      console.error(err);
      if (!res.headersSent)
        res.writeHead(500, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({ error: "Local storage error. Check your terminal." }),
      );
    });
  });
}
const local = { host: "127.0.0.1", port: 3000, strictPort: true, cors: false };
export default defineConfig({
  plugins: [
    react(),
    {
      name: "studio-local-api",
      configureServer: install,
      configurePreviewServer: install,
    },
  ],
  server: {
    ...local,
    watch: { ignored: ["**/.studio-data/**"] },
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/.studio-data/**",
      ],
    },
  },
  preview: local,
});

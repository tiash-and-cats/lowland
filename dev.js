#!/usr/bin/env node

import fsSync from "fs";
import fs from "fs/promises";
import path from "path";
import http from "http";
import { WebSocketServer } from "ws";
import { buildDir } from "./builder.js";

const PORT = 3000;

const trans = {
  html($) {
    $("body").append(`
      <script>
        const ws = new WebSocket('ws://' + location.host);
        ws.onmessage = (event) => {
          if (event.data === 'reload') {
            console.log('🔄 File changed, reloading...');
            location.reload();
          }
        };
        ws.onclose = () => console.log('🔌 Live reload disconnected');
      </script>
    `);
  },
  js: { sourceMaps: "inline" }
};

async function startServer() {
  const mimeTypes = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpg"
  };

  const server = http.createServer(async (req, res) => {
    let filePath = path.join("dist", req.url === "/" ? "index.html" : req.url);
    const extname = path.extname(filePath);
    let contentType = mimeTypes[extname] || "application/octet-stream";
    
    function start(code, headers) {
      console.log("-", req.method, req.url, code);
      res.writeHead(code, headers);
    }

    try {
      const content = await fs.readFile(filePath);
      start(200, { "Content-Type": contentType + "; charset=utf-8" });
      res.end(content, "utf-8");
    } catch (error) {
      start(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("404 Not Found");
    }
  });

  const wss = new WebSocketServer({ server });

  server.listen(PORT, () => {
    console.log(`🚀 Lowland dev server with live-reload running at http://localhost:${PORT}\n`);
  });

  return wss;
}

export async function main() {
  console.log("initial build");
  await buildDir("src", "dist", trans);
  console.log();

  const wss = await startServer();

  function broadcastReload() {
    for (const client of wss.clients) {
      if (client.readyState === 1) { // OPEN
        client.send("reload");
      }
    }
  }

  let timeout = null;
  fsSync.watch("src", { recursive: true }, (eventType, filename) => {
    if (filename) {
      clearTimeout(timeout);
      timeout = setTimeout(async () => {
        console.log(`\nchange detected in ${filename}, rebuilding...`);
        try {
          await buildDir("src", "dist", trans);
          console.log("rebuilt successfully.");
          broadcastReload();
        } catch (err) {
          console.error("build error:", err);
        }
        console.log();
      }, 100);
    }
  });
}

if (import.meta.main) await main();
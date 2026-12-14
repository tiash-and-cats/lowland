#!/usr/bin/env node

import fsSync from "fs";
import fs from "fs/promises";
import path from "path";
import http from "http";
import { WebSocketServer } from "ws";

import {
  processHtmlSource,
  buildFileSource
} from "./builder.js";

const PORT = 3000;

const trans = {
  html($) {
    $("body").append(`
      <script>
        const ws = new WebSocket(
          'ws://' + location.host
        );

        ws.onmessage = (event) => {
          if (event.data === 'reload') {
            console.log(
              '🔄 File changed, reloading...'
            );

            location.reload();
          }
        };

        ws.onclose = () =>
          console.log(
            '🔌 Live reload disconnected'
          );
      </script>
    `);
  },

  js: {
    sourceMaps: "inline"
  }
};

const cache = {};

async function renderSourceFile(src) {
  if (
    src.endsWith(".html") ||
    src.endsWith(".htm")
  ) {
    const html = await fs.readFile(
      src,
      "utf8"
    );

    return processHtmlSource(
      html,
      trans.html
    );
  }

  if (src.endsWith(".jsx")) {
    const code = await fs.readFile(
      src,
      "utf8"
    );

    const result =
      await buildFileSource(
        src,
        code,
        trans.js
      );

    return result.code;
  }

  return await fs.readFile(src);
}

async function startServer() {
  const mimeTypes = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".txt": "text/plain"
  };

  const server = http.createServer(
    async (req, res) => {
      let urlPath =
        req.url === "/"
          ? "/index.html"
          : req.url;

      function start(code, headers, rerendered=true) {
        console.log(
          "-",
          req.method,
          req.url,
          code,
          rerendered ? "(rendered from scratch)" : "(took from cache)"
        );

        res.writeHead(
          code,
          headers
        );
      }

      try {
        if (urlPath === "/lowland.js") {
          // We are making the assumption
          // that Lowland.js will never
          // change during execution.
          
          let cached = true;
          
          if (!cache[urlPath]) {
            cache[urlPath] = {
              content: await fs.readFile(
                path.join(
                  import.meta.dirname,
                  "lowland.js"
                )
              )
            }
            cached = false;
          }

          start(200, {
            "Content-Type":
              "text/javascript; charset=utf-8"
          }, cached);

          res.end(cache[urlPath].content);
          return;
        }

        if (urlPath.endsWith(".js")) {
          const jsxPath = path.join(
            "src",
            urlPath.replace(
              /\.js$/,
              ".jsx"
            )
          );

          try {
            if (cache[urlPath]) {
              start(200, {
                "Content-Type":
                  "text/javascript; charset=utf-8"
              }, false);
              return res.end(cache[urlPath].content);
            }
            
            const content =
              await renderSourceFile(
                jsxPath
              );

            start(200, {
              "Content-Type":
                "text/javascript; charset=utf-8"
            });
            
            cache[urlPath] = {content};
            
            return res.end(content);
          } catch {
            // Maybe it's a real JS file.
          }
        }

        const filePath = path.join(
          "src",
          urlPath
        );

        const ext =
          path.extname(filePath);
        
        if (cache[urlPath]) {
          start(200, {
            "Content-Type":
              (mimeTypes[ext] ||
                "application/octet-stream")
              + "; charset=utf-8"
          }, false);
          return res.end(cache[urlPath].content);
        }

        const content =
          await renderSourceFile(
            filePath
          );

        start(200, {
          "Content-Type":
            (mimeTypes[ext] ||
              "application/octet-stream")
            + "; charset=utf-8"
        });
        
        cache[urlPath] = {content};

        res.end(content);
      } catch (err) {
        console.log("ERROR IN RENDERING", err)
        start(404, {
          "Content-Type":
            "text/plain; charset=utf-8"
        });

        res.end(err.stack);
      }
    }
  );

  const wss =
    new WebSocketServer({
      server
    });

  server.listen(PORT, () => {
    console.log(
      `🚀 Lowland dev server running at http://localhost:${PORT}`
    );
  });

  return wss;
}

export async function main() {
  const wss =
    await startServer();

  function broadcastReload() {
    for (const client of wss.clients) {
      if (client.readyState === 1) {
        client.send("reload");
      }
    }
  }

  let timeout = null;

  fsSync.watch(
    "src",
    { recursive: true },
    (_, filename) => {
      if (!filename) return;
      
      const key =
        "/" + filename.replaceAll(path.sep, "/");

      delete cache[key];

      if (key.endsWith(".jsx")) {
        delete cache[
          key.replace(/\.jsx$/, ".js")
        ];
      }

      clearTimeout(timeout);

      timeout = setTimeout(() => {
        console.log(
          `\nchange detected in ${filename}`
        );

        broadcastReload();
      }, 100);
    }
  );
}

if (import.meta.main) {
  await main();
}
#!/usr/bin/env node

import fs from "fs/promises";
import path from "path";
import { transformAsync } from "@babel/core";
import * as cheerio from "cheerio";

export function processHtmlSource(html, transHtml) {
  // Load the HTML into Cheerio
  const $ = cheerio.load(html);

  // Automatically update any .jsx script tags to .js
  $("script").each((_, el) => {
    const src = $(el).attr("src");
    if (src && src.endsWith(".jsx")) {
      $(el).attr("src", src.replace(/\.jsx$/, ".js"));
    }
  });

  // Auto-inject an import map if it doesn't already exist
  if ($('script[type="importmap"]').length === 0) {
    $("head").prepend(`
      <script type="importmap">
        {
          "imports": {
            "@tiash-and-cats/lowland": "/lowland.js"
          }
        }
      </script>
    `);
  }
  
  transHtml($);
  
  return $.html();
}

async function processHtml(srcPath, dstPath, transHtml) {
  const html = await fs.readFile(srcPath, "utf8");

  await fs.mkdir(path.dirname(dstPath), { recursive: true });
  await fs.writeFile(dstPath, processHtmlSource(html, transHtml));
}

export async function buildFileSource(src, code, options) {
  return await transformAsync(code, {
    babelrc: false,
    configFile: false,
    filename: src,
    plugins: [[
      "@babel/plugin-transform-react-jsx",
      {
        runtime: "classic",
        pragma: "Lowland.e",
        pragmaFrag: "Lowland.FRAG"
      }
    ]],
    ...options
  });
}

async function buildFile(src, dst, options) {
  const code = await fs.readFile(src, "utf8");

  const result = await buildFileSource(src, code, options);

  await fs.mkdir(path.dirname(dst), { recursive: true });
  await fs.writeFile(dst, result.code);
}

export async function buildDir(srcDir, dstDir, trans, root = true) {
  const entries = await fs.readdir(srcDir, {
    withFileTypes: true
  });

  for (const entry of entries) {
    const src = path.join(srcDir, entry.name);
    const dst = path.join(dstDir, entry.name);

    if (entry.isDirectory()) {
      console.log("building in", src)
      await buildDir(src, dst, trans);
    } else if (
      entry.name.endsWith(".htm") ||
      entry.name.endsWith(".html")
    ) {
      await processHtml(
        src, dst,
        trans?.html || (() => {})
      );
      console.log("  built", src);
    } else if (entry.name.endsWith(".jsx")) {
      await buildFile(
        src,
        dst.replace(/\.jsx$/, ".js"),
        trans?.js || {}
      );
      console.log("  built", src);
    } else {
      await fs.mkdir(path.dirname(dst), {
        recursive: true
      });

      await fs.copyFile(src, dst);
    }
  }
  
  if (root) {
    await fs.copyFile(path.join(import.meta.dirname, "lowland.js"), path.join(dstDir, "lowland.js"));
    console.log("  copied lowland.js");
  }
}

export async function main() {
  console.log("building for prod");
  await buildDir("src", "dist");
}

if (import.meta.main) await main();
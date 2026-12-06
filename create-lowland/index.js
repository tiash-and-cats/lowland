#!/usr/bin/env node

import fs from "fs/promises";
import path from "path";
import { spawn, execSync } from "node:child_process";

const args = process.argv.slice(2);

const vite = args.includes("--vite");

const projectName =
  args.find(arg => !arg.startsWith("-")) ||
  "my-lowland-app";

const targetDir = path.resolve(
  process.cwd(),
  projectName
);

const templateUrl = vite
  ? "https://raw.githubusercontent.com/tiash-and-cats/lowland/refs/heads/create-lowland-tmpl/vite.tgz"
  : "https://raw.githubusercontent.com/tiash-and-cats/lowland/refs/heads/create-lowland-tmpl/tmpl.tgz";

async function extractTar(buffer, targetDir) {
  const py = `
import sys
import tarfile

tarfile.open(
    fileobj=sys.stdin.buffer,
    mode="r:gz"
).extractall(r"${targetDir}")
`;

  for (const cmd of ["python", "python3"]) {
    try {
      await new Promise((resolve, reject) => {
        const proc = spawn(
          cmd,
          ["-c", py],
          {
            stdio: ["pipe", "inherit", "inherit"]
          }
        );

        proc.stdin.end(buffer);

        proc.on("error", reject);

        proc.on("exit", code => {
          if (code === 0) {
            resolve();
          } else {
            reject(
              new Error(
                `${cmd} exited with code ${code}`
              )
            );
          }
        });
      });

      return;
    } catch {
      // try next command
    }
  }

  throw new Error(
    "Python 3 was not found. It is required to extract project templates."
  );
}

async function scaffold() {
  console.log(`creating a new Lowland app in ${targetDir}...`);

  try {
    await fs.mkdir(targetDir, {
      recursive: true
    });

    console.log(`downloading ${vite ? "Vite" : "standard"} template...`);

    const response = await fetch(templateUrl);

    if (!response.ok) {
      throw new Error(`download failed (${response.status})`);
    }

    const archive = Buffer.from(
      await response.arrayBuffer()
    );

    console.log("extracting template...");

    await extractTar(archive, targetDir);

    const packageJsonPath = path.join(targetDir, "package.json");
    const packageJson =
      JSON.parse(
        await fs.readFile(
          packageJsonPath,
          "utf8"
        )
      );

    packageJson.name = projectName;

    await fs.writeFile(
      packageJsonPath,
      JSON.stringify(
        packageJson,
        null,
        2
      ) + "\n"
    );

    console.log("\n====== installing dependencies...");

    execSync(
      "npm install",
      {
        cwd: targetDir,
        stdio: "inherit",
        shell: true
      }
    );

    console.log("===========================\n");
    console.log(`\u{1F389}\u{1F389}\u{1F389} success! created app in ${projectName}`);

    console.log(
      "\ninside that directory, you can now run:"
    );

    console.log("  npm run dev");
  } catch (err) {
    console.error(
      "scaffolding failed:",
      err
    );

    process.exit(1);
  }
}

await scaffold();
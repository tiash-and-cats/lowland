#!/usr/bin/env node

import fs from "fs/promises";
import path from "path";
import { execSync } from 'node:child_process';

const args = process.argv.slice(2);
const projectName = args[0] || "my-lowland-app";

const targetDir = path.resolve(process.cwd(), projectName);

async function scaffold() {
  console.log(`creating a new Lowland app in ${targetDir}...`);

  try {
    // Create directories
    await fs.mkdir(path.join(targetDir, "src"), { recursive: true });

    // 1. Create app package.json referencing your lowland framework
    await fs.writeFile(path.join(targetDir, "package.json"), JSON.stringify({
      name: projectName,
      version: "0.1.0",
      type: "module",
      scripts: {
        "dev": "lowland dev",
        "build": "lowland build"
      },
      dependencies: {
        "lowland": "latest"
      }
    }, null, 2));

    // 2. Create index.html template
    await fs.writeFile(path.join(targetDir, "src", "index.html"), `<!DOCTYPE html>
<html>
<head>
  <title>Lowland App</title>
</head>
<body>
  <h1>Hello from Lowland.js!</h1>
  <x-counter></x-counter>
  <script src="./index.js" type="module"></script>
</body>
</html>`);

    // 3. Create entry JSX file
    await fs.writeFile(path.join(targetDir, "src", "index.jsx"), `import { Lowland } from "@tiash-and-cats/lowland";

function Counter(props, state) {
  return (
    <button onclick={() => state.count = (state.count || 0) + 1}>
      Count: {state.count || 0}
    </button>
  );
}

customElements.define("x-counter", Lowland.create(Counter));`);

    execSync('npm install', { cwd: targetDir, stdio: 'inherit', shell: true });

    console.log(`\nsuccess! created app in ${projectName}`);
    console.log("inside that directory, you can now run:");
    console.log("  npm run dev");

  } catch (err) {
    console.error("scaffolding failed:", err);
    process.exit(1);
  }
}

await scaffold();
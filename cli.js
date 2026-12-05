#!/usr/bin/env node

import fs from "fs/promises";
import path from "path";
import { main as runBuild } from "./builder.js";
import { main as runDev } from "./dev.js";

const args = process.argv.slice(2);
const command = args[0];

// Router
switch (command) {
  case "build":
    await runBuild();
    break;
  case "dev":
    await runDev();
    break;
  default:
    console.log(`
Lowland Framework CLI

Usage:
  npx lowland dev          Start the development server with live-reload
  npx lowland build        Build production files
    `.trim());
    break;
}
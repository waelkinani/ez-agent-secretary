#!/usr/bin/env node
/**
 * First-run setup for EZ Agent Secretary.
 * Works on macOS, Windows, and Linux with Node.js 22 or later.
 */
import { copyFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

function fail(message) {
  console.error(message);
  process.exit(1);
}

const major = Number(process.versions.node.split(".")[0]);
if (!Number.isFinite(major) || major < 22) {
  fail(
    `This app needs Node.js 22 or later. You have ${process.versions.node}. See docs/install.md for how to install Node.`,
  );
}

const example = path.join(root, ".env.example");
const local = path.join(root, ".env.local");
if (!existsSync(example)) {
  fail("Missing .env.example. Are you in the project folder?");
}
if (!existsSync(local)) {
  copyFileSync(example, local);
  console.log("Created .env.local from .env.example.");
} else {
  console.log(".env.local already exists. Left it unchanged.");
}

console.log(`Node.js ${process.versions.node} is OK.`);
try {
  require.resolve("next/package.json", { paths: [root] });
  console.log("Dependencies are already installed.");
} catch {
  console.log("Next, run: npm install");
}

console.log("");
console.log("Next steps:");
console.log("  1. Add a free Gemini key to .env.local. See docs/get-gemini-key.md");
console.log("  2. Run: npm run dev");
console.log("  3. Open http://localhost:3000");
console.log("The app also starts in demo mode with no key, so you can look around first.");

#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { validateDeepLinkSuite } from "../dist/index.js";

const configPath = process.argv[2];
if (!configPath) {
  console.error("Usage: deep-link-harness ./deep-links.json");
  process.exit(1);
}

const config = JSON.parse(await readFile(configPath, "utf8"));
const result = validateDeepLinkSuite(config.routes ?? [], config.cases ?? []);
console.log(JSON.stringify(result, null, 2));
if (result.failed > 0) {
  process.exitCode = 1;
}

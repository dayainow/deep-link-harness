import assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { matchDeepLink, validateDeepLinkSuite } from "../dist/index.js";

const execFileAsync = promisify(execFile);

const routes = [
  { name: "book-detail", pattern: "todaylibrary://book/:id" },
  { name: "event-detail", pattern: "https://zero-won.example/events/:id" },
  { name: "search", pattern: "todaylibrary://search" }
];

const book = matchDeepLink("todaylibrary://book/301?from=push", routes);
assert.equal(book.matched, true);
assert.equal(book.routeName, "book-detail");
assert.equal(book.params.id, "301");
assert.equal(book.query.from, "push");

const missing = matchDeepLink("todaylibrary://unknown/1", routes);
assert.equal(missing.matched, false);
assert.equal(missing.reason, "no-route");

const suite = validateDeepLinkSuite(routes, [
  { label: "book", url: "todaylibrary://book/301", expectRoute: "book-detail", expectParams: { id: "301" } },
  { label: "event", url: "https://zero-won.example/events/88", expectRoute: "event-detail", expectParams: { id: "88" } },
  { label: "bad", url: "todaylibrary://wrong", expectRoute: undefined }
]);
assert.equal(suite.failed, 0);

const cliConfig = {
  routes,
  cases: [{ label: "book-cli", url: "todaylibrary://book/301", expectRoute: "book-detail", expectParams: { id: "301" } }]
};
const tempDir = await mkdtemp(join(tmpdir(), "deep-link-harness-"));
const cliConfigPath = join(tempDir, "deep-links-cli.json");
await writeFile(cliConfigPath, JSON.stringify(cliConfig));
const { stdout } = await execFileAsync("node", ["bin/deep-link-harness.mjs", cliConfigPath]);
assert.match(stdout, /"failed": 0/);

console.log("deep-link-harness: 4 checks passed");

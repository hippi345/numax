import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import {
  findForbiddenConfigLinks,
  scanMarkdownTree,
} from "./check-doc-config-links.mjs";

test("detects obsolete absolute configuration doc links", () => {
  const source = `
See [Configuration](/numax/reference/config/) for details.
Also see the [broken](/numax/reference/configuration/) page.
`;

  const violations = findForbiddenConfigLinks(source, "example.md");
  assert.equal(violations.length, 1);
  assert.equal(violations[0].line, 3);
  assert.equal(violations[0].snippet, "/numax/reference/configuration/");
});

test("detects obsolete relative configuration doc links in crate docs", () => {
  const source = "- [Configuration](../../reference/configuration/) - env vars\n";
  const violations = findForbiddenConfigLinks(source, "crates.md");
  assert.equal(violations.length, 1);
  assert.match(violations[0].snippet, /reference\/configuration\//);
});

test("crate reference docs use the config route", () => {
  const crateDocs = path.join(
    fileURLToPath(new URL("..", import.meta.url)),
    "docs",
    "nx-site",
    "src",
    "content",
    "docs",
    "reference",
    "crates",
  );
  const violations = scanMarkdownTree(crateDocs);
  assert.deepEqual(violations, []);
});
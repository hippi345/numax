#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.join(__dirname, "..", "docs", "nx-site", "src", "content");

const FORBIDDEN_SNIPPETS = [
  "/numax/reference/configuration/",
  "reference/configuration/",
];

/**
 * @param {string} source
 * @param {string} file
 * @returns {Array<{ file: string, line: number, snippet: string }>}
 */
export function findForbiddenConfigLinks(source, file = "document") {
  const violations = [];
  for (const [index, line] of source.split(/\r?\n/).entries()) {
    const snippet = FORBIDDEN_SNIPPETS.find((candidate) => line.includes(candidate));
    if (snippet) {
      violations.push({ file, line: index + 1, snippet });
    }
  }
  return violations;
}

/**
 * @param {string} root content directory to scan recursively
 */
export function scanMarkdownTree(root) {
  const violations = [];
  for (const entry of walkMarkdownFiles(root)) {
    const source = fs.readFileSync(entry, "utf8");
    violations.push(...findForbiddenConfigLinks(source, entry));
  }
  return violations;
}

function* walkMarkdownFiles(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      yield* walkMarkdownFiles(fullPath);
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      yield fullPath;
    }
  }
}

function main() {
  const root = process.argv[2] ?? DEFAULT_ROOT;
  const violations = scanMarkdownTree(root);
  if (violations.length > 0) {
    for (const violation of violations) {
      console.error(
        `${violation.file}:${violation.line}: obsolete configuration doc link (${violation.snippet})`,
      );
    }
    process.exit(1);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
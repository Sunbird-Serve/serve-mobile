#!/usr/bin/env node
// Runs the boundary checker on every fixture and compares the result with expected.json.
// A fixture passes only when the reported (rule, file) pairs match exactly.
// Exit code 0 = all fixtures behave as expected, 1 = any mismatch (or no fixtures).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './check.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(HERE, 'fixtures');
const DEFAULT_CONFIG = path.join(HERE, 'boundaries.config.json');

const toKeys = (list) => list.map((v) => `${v.rule} ${v.file}`).sort();

const names = fs.existsSync(FIXTURES)
  ? fs
      .readdirSync(FIXTURES, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort()
  : [];

let failed = 0;
for (const name of names) {
  const root = path.join(FIXTURES, name);
  const expected = JSON.parse(fs.readFileSync(path.join(root, 'expected.json'), 'utf8'));
  const own = path.join(root, 'boundaries.config.json');
  const actual = runCheck({ root, configPath: fs.existsSync(own) ? own : DEFAULT_CONFIG });

  const want = toKeys(expected.violations);
  const got = toKeys(actual);
  const kind = want.length === 0 ? 'accept' : 'reject';
  if (JSON.stringify(want) === JSON.stringify(got)) {
    console.log(`PASS  ${kind}  ${name}`);
  } else {
    failed += 1;
    console.error(`FAIL  ${kind}  ${name}`);
    console.error(`        expected: ${JSON.stringify(want)}`);
    console.error(`        actual:   ${JSON.stringify(got)}`);
  }
}

if (names.length === 0) {
  console.error('No fixtures found. Boundary verification cannot pass without them.');
  process.exit(1);
}
const accept = names.filter(
  (n) =>
    JSON.parse(fs.readFileSync(path.join(FIXTURES, n, 'expected.json'), 'utf8')).violations
      .length === 0,
).length;
console.log(
  `\n${names.length - failed}/${names.length} fixtures behaved as expected (${accept} accept, ${names.length - accept} reject).`,
);
if (failed > 0) process.exit(1);

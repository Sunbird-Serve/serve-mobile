#!/usr/bin/env node
// Runs the pinned expo-doctor (see root package.json) in an app directory.
// Real problems (incompatible dependencies, invalid config) fail immediately.
// Only output that matches a known transient network error is retried, at most twice.
//
// Usage: node tools/run-expo-doctor.mjs <app-directory>
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 5000;
const NETWORK_ERROR =
  /ENOTFOUND|ETIMEDOUT|ECONNRESET|ECONNREFUSED|EAI_AGAIN|socket hang up|fetch failed|network request failed/i;

const appDir = path.resolve(process.argv[2] ?? '.');
if (!fs.existsSync(path.join(appDir, 'package.json'))) {
  console.error(`No package.json in ${appDir}`);
  process.exit(2);
}

const require = createRequire(import.meta.url);
const manifestPath = require.resolve('expo-doctor/package.json');
const manifest = require(manifestPath);
const bin = typeof manifest.bin === 'string' ? manifest.bin : manifest.bin['expo-doctor'];
const entry = path.join(path.dirname(manifestPath), bin);
console.log(`expo-doctor ${manifest.version} in ${appDir}`);

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

for (let attempt = 0; ; attempt += 1) {
  const result = spawnSync(process.execPath, [entry], {
    cwd: appDir,
    encoding: 'utf8',
    env: { ...process.env, EXPO_NO_TELEMETRY: '1' },
  });
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;
  process.stdout.write(output);
  if (result.status === 0) process.exit(0);
  if (NETWORK_ERROR.test(output) && attempt < MAX_RETRIES) {
    console.error(`\nTransient network error. Retrying (${attempt + 1}/${MAX_RETRIES})...`);
    sleep(RETRY_DELAY_MS);
    continue;
  }
  process.exit(result.status ?? 1);
}

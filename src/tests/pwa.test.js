import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = file => readFileSync(path.join(root, file), 'utf8');

test('PWA cache follows the app version and navigation is network-first', () => {
  const version = JSON.parse(read('package.json')).version.replace(/\./g, '\\.');
  const sw = read('public/sw.js');
  assert.match(sw, new RegExp(`CACHE_NAME\\s*=\\s*'ritmolab-shell-v${version}'`),
    'bump the service-worker cache name together with the app version');
  assert.match(sw, /request\.mode === 'navigate'/,
    'the cached HTML must not win over a fresh deploy');
});

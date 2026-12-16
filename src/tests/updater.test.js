import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const Module = require('node:module');

test('desktop updater checks, verifies and opens only the correct installer', async t => {
  const folder = mkdtempSync(path.join(tmpdir(), 'ritmolab-test-'));
  const modulePath = require.resolve('../../electron/updater.cjs');
  const originalLoad = Module._load;
  const platform = Object.getOwnPropertyDescriptor(process, 'platform');
  const arch = Object.getOwnPropertyDescriptor(process, 'arch');
  t.after(() => {
    Module._load = originalLoad;
    delete require.cache[modulePath];
    Object.defineProperty(process, 'platform', platform);
    Object.defineProperty(process, 'arch', arch);
    rmSync(folder, { recursive: true, force: true });
  });
  const release = {
    tag_name: 'v1.14.0',
    assets: ['Windows-x64.exe', 'macOS-arm64.dmg'].map(suffix => {
      const name = `RitmoLab-1.14.0-${suffix}`;
      return {
        name, size: 3, digest: `sha256:${createHash('sha256').update('abc').digest('hex')}`,
        browser_download_url: `https://github.com/MaestroLivio/RitmoLab/releases/download/v1.14.0/${name}`,
      };
    }),
  };
  const handlers = new Map();
  let version = '1.14.0';
  let status = 200;
  let data = 'xyz';
  let openError = 'Apertura negata';
  let win = null;
  const opened = [];
  const progress = [];
  const electron = {
    app: { getVersion: () => version, getPath: () => folder, quit() {} },
    ipcMain: { handle: (name, fn) => handlers.set(name, fn) },
    net: { fetch: async url => url.endsWith('/latest')
      ? Response.json(release, { status }) : new Response(data) },
    shell: { openPath: async file => { opened.push(file); return openError; } },
  };
  Module._load = function (request, ...args) {
    return request === 'electron' ? electron : originalLoad.call(this, request, ...args);
  };
  const updater = require(modulePath);
  Module._load = originalLoad;
  updater.init(() => win);
  const check = handlers.get(updater.IPC.CHECK);
  const install = handlers.get(updater.IPC.INSTALL);
  assert.equal(await check(), null);
  status = 403;
  assert.match((await check()).error, /403/);
  status = 200;
  version = '1.9.9';
  for (const [os, cpu, suffix] of [['win32', 'x64', '.exe'], ['darwin', 'arm64', '.dmg']]) {
    Object.defineProperty(process, 'platform', { value: os });
    Object.defineProperty(process, 'arch', { value: cpu });
    assert.ok((await check()).assetName.endsWith(suffix));
  }
  assert.match((await install()).error, /danneggiato/);
  assert.deepEqual(opened, []);
  assert.deepEqual(readdirSync(folder), []);
  data = 'abc';
  win = { isDestroyed: () => false, webContents: { send: (_, event) => progress.push(event.percent) } };
  assert.match((await install()).error, /Apertura negata/);
  openError = '';
  const result = await install();
  assert.equal(result.ok, true);
  assert.equal(result.filePath, opened.at(-1));
  assert.equal(readFileSync(result.filePath, 'utf8'), 'abc');
  assert.equal(progress.at(-1), 100);
});

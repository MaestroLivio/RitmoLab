/**
 * electron/updater.cjs
 *
 * Auto-aggiornamento della versione impacchettata (Electron) di RitmoLab.
 *
 * All'avvio interroga l'API pubblica di GitHub per l'ultima release del
 * repository `MaestroLivio/RitmoLab`. Se esiste una versione più recente di
 * quella in esecuzione, notifica il renderer; su conferma scarica l'installer
 * adatto alla piattaforma e lo avvia (poi chiude l'app).
 *
 * Tutto è volontariamente non bloccante e silenzioso in caso di errore:
 * RitmoLab è offline-first e l'assenza di rete non deve mai impedire l'avvio.
 */

const { app, ipcMain, net, shell } = require('electron');
const { createHash } = require('node:crypto');
const { pipeline } = require('node:stream/promises');
const fs = require('node:fs');
const path = require('node:path');

const REPO = 'MaestroLivio/RitmoLab';
const RELEASES_URL = `https://api.github.com/repos/${REPO}/releases/latest`;
const USER_AGENT = 'RitmoLab-Updater';
const CHECK_TIMEOUT_MS = 10000;

const IPC = {
  CHECK: 'ritmolab:update:check',
  INSTALL: 'ritmolab:update:install',
  PROGRESS: 'ritmolab:update:progress',
};

let getMainWindow = () => null;
let latestInfo = null;
let installing = false;

/** Rimuove il prefisso "v" e gli eventuali suffissi di pre-release. */
function normalizeVersion(value) {
  return String(value || '')
    .trim()
    .replace(/^v/i, '')
    .split('-')[0];
}

/** Confronto semantico: restituisce 1, 0 oppure -1. */
function compareVersions(a, b) {
  const pa = normalizeVersion(a).split('.').map((n) => parseInt(n, 10) || 0);
  const pb = normalizeVersion(b).split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x !== y) return x > y ? 1 : -1;
  }
  return 0;
}

/** Sceglie l'asset della release adatto alla piattaforma in esecuzione. */
function pickAsset(assets, version) {
  const suffix = { 'darwin-arm64': 'macOS-arm64.dmg', 'win32-x64': 'Windows-x64.exe' }[
    `${process.platform}-${process.arch}`
  ];
  if (!suffix) return null;
  return assets.find(asset => asset?.name === `RitmoLab-${version}-${suffix}` && asset.browser_download_url) || null;
}

/** Distingui un errore di rete da una versione già aggiornata. */
async function fetchLatestRelease() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);
  try {
    const res = await net.fetch(RELEASES_URL, {
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': USER_AGENT,
      },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`GitHub: HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    throw new Error(`Verifica non riuscita. Controlla la connessione e riprova. (${err.message})`);
  } finally {
    clearTimeout(timeout);
  }
}

function getCurrentVersion() {
  try {
    return app.getVersion();
  } catch (err) {
    return '0.0.0';
  }
}

/** Verifica se è disponibile un aggiornamento. Restituisce null se non serve. */
async function checkForUpdates() {
  const release = await fetchLatestRelease();
  if (!/^v?\d+\.\d+\.\d+$/.test(release?.tag_name) || !Array.isArray(release.assets)) {
    throw new Error('Dati della versione non validi.');
  }

  const latestVersion = normalizeVersion(release.tag_name);
  const currentVersion = normalizeVersion(getCurrentVersion());
  latestInfo = null;
  if (compareVersions(latestVersion, currentVersion) <= 0) return null;

  const asset = pickAsset(release.assets, latestVersion);
  if (!asset || asset.browser_download_url !== `https://github.com/${REPO}/releases/download/${release.tag_name}/${asset.name}`
      || !/^sha256:[a-f0-9]{64}$/.test(asset.digest) || !(asset.size > 0)) {
    throw new Error('Installer verificabile non disponibile per questo dispositivo.');
  }

  latestInfo = {
    currentVersion,
    latestVersion,
    tagName: release.tag_name,
    assetName: asset.name,
    url: asset.browser_download_url,
    size: asset.size,
    digest: asset.digest,
  };
  return latestInfo;
}

function sendToRenderer(channel, payload) {
  const mainWindowRef = getMainWindow();
  if (mainWindowRef && !mainWindowRef.isDestroyed()) {
    mainWindowRef.webContents.send(channel, payload);
  }
}

/** Il download è isolato dagli altri salvataggi della finestra. */
async function downloadAndInstall(info) {
  if (!info) throw new Error('Nessun aggiornamento disponibile.');
  const folder = await fs.promises.mkdtemp(path.join(app.getPath('downloads'), 'RitmoLab-'));
  const filePath = path.join(folder, info.assetName);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await net.fetch(info.url, { signal: controller.signal, cache: 'no-store' });
    if (!response.ok || !response.body) throw new Error(`Download non riuscito (HTTP ${response.status}).`);
    const hash = createHash('sha256');
    let received = 0;
    let previous = -1;
    await pipeline(response.body, async function* (chunks) {
      for await (const chunk of chunks) {
        timeout.refresh();
        received += chunk.length;
        if (received > info.size) throw new Error('Dimensione installer errata.');
        hash.update(chunk);
        const percent = Math.floor(received * 100 / info.size);
        if (percent !== previous) sendToRenderer(IPC.PROGRESS, { percent, received, total: info.size });
        previous = percent;
        yield chunk;
      }
    }, fs.createWriteStream(`${filePath}.part`, { flags: 'wx' }), { signal: controller.signal });
    if (received !== info.size || `sha256:${hash.digest('hex')}` !== info.digest) {
      throw new Error('Installer incompleto o danneggiato. Riprova il download.');
    }
    await fs.promises.rename(`${filePath}.part`, filePath);
  } catch (err) {
    await fs.promises.rm(folder, { recursive: true, force: true });
    if (controller.signal.aborted) throw new Error('Download interrotto: nessun dato per 45 secondi.');
    throw err;
  } finally {
    clearTimeout(timeout);
  }
  const error = await shell.openPath(filePath);
  if (error) throw new Error(`Apri manualmente ${filePath}. ${error}`);
  setTimeout(() => app.quit(), 800);
  return filePath;
}

function registerIpc() {
  ipcMain.handle(IPC.CHECK, async () => {
    try {
      return await checkForUpdates();
    } catch (err) {
      return { error: err.message };
    }
  });

  ipcMain.handle(IPC.INSTALL, async () => {
    if (installing) return { ok: false, error: 'Download già in corso.' };
    installing = true;
    try {
      const filePath = await downloadAndInstall(latestInfo);
      return { ok: true, filePath };
    } catch (err) {
      const message = (err && err.message) || String(err);
      return { ok: false, error: message };
    } finally {
      installing = false;
    }
  });
}

/**
 * Inizializza l'auto-aggiornamento. `getWindow` restituisce la BrowserWindow
 * principale, usata per inviare gli eventi di avanzamento al renderer.
 */
function init(getWindow) {
  getMainWindow = getWindow;
  registerIpc();
}

module.exports = { init, checkForUpdates, IPC };

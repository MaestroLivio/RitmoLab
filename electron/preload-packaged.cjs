const { contextBridge, ipcRenderer } = require('electron');

// API minima esposta alla pagina.
// `__RITMOLAB_VERSION__` viene sostituito da scripts/installers/build-electron.sh
// con la versione reale del pacchetto.
contextBridge.exposeInMainWorld('ritmoLabAPI', {
  platform: process.platform,
  version: '__RITMOLAB_VERSION__',
  packaged: true,

  // Audio backends available to the packaged app. Chromium routes audio
  // through Core Audio on macOS and WASAPI on Windows. ASIO and native
  // VST3/AU hosting would require a separate native bridge and are
  // advertised here only when such a bridge is actually installed.
  audio: {
    backends: process.platform === 'win32' ? ['wasapi']
      : process.platform === 'darwin' ? ['coreaudio'] : ['webaudio'],
    asio: false,
    pluginHost: false,
  },

  // Auto-aggiornamento (solo nella versione impacchettata).
  updates: {
    // Restituisce la release, null se aggiornato o { error } se la verifica fallisce.
    check: () => ipcRenderer.invoke('ritmolab:update:check'),
    // Scarica e avvia l'installer. Restituisce { ok, error? }.
    install: () => ipcRenderer.invoke('ritmolab:update:install'),
    // Notifica l'avanzamento del download { percent, received, total }.
    onProgress: (callback) => {
      const handler = (_event, payload) => callback(payload);
      ipcRenderer.on('ritmolab:update:progress', handler);
      return () => ipcRenderer.removeListener('ritmolab:update:progress', handler);
    },
  },
});

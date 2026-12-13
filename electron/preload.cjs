const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('ritmoLabAPI', {
  platform: process.platform,
  version: '1.1.0',
  audio: {
    // Chromium uses the operating system mixer (Core Audio / WASAPI).
    // A native ASIO or plug-in host would advertise itself here.
    backends: process.platform === 'win32' ? ['wasapi']
      : process.platform === 'darwin' ? ['coreaudio'] : ['webaudio'],
    asio: false,
    pluginHost: false,
  },
});

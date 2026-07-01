const { contextBridge } = require('electron');

// Expõe apenas o necessário para o renderer
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
});

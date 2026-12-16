// Ponte mínima e segura entre a app web e o Electron.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  plataforma: process.platform,
  setLembrete: (c) => ipcRenderer.invoke('lembrete:set', c)
});

// preload.js - Secure Bridge between Electron and renderer context
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  sendNotification: (title, body) => {
    ipcRenderer.send('trigger-notification', { title, body });
  }
});

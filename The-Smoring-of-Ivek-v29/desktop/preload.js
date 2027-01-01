const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('smoringDesktop', {
  toggleFullscreen: () => ipcRenderer.invoke('smoring:fullscreen'),
  quit: () => ipcRenderer.invoke('smoring:quit')
});

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  sources: () => ipcRenderer.invoke('sources:list'),
  fetchAll: () => ipcRenderer.invoke('digest:fetch'),
  fetchOne: (id) => ipcRenderer.invoke('digest:fetch', id),
  onResult: (cb) => ipcRenderer.on('digest:result', (_e, r) => cb(r)),
  addSource: (s) => ipcRenderer.invoke('source:add', s),
  removeSource: (id) => ipcRenderer.invoke('source:remove', id),
  resetSources: () => ipcRenderer.invoke('source:reset'),
  open: (url) => ipcRenderer.invoke('open', url)
});

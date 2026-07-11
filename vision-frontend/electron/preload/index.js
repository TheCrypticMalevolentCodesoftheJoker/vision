import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  camera: {
    list: () => ipcRenderer.invoke('camera:list'),
    getSaved: () => ipcRenderer.invoke('camera:getSaved'),
    save: (cameraId) => ipcRenderer.invoke('camera:save', cameraId),
  },
  ai: {
    health: () => ipcRenderer.invoke('ai:health'),
    detect: (frameData) => ipcRenderer.invoke('ai:detect', frameData),
  },
  app: {
    getVersion: () => ipcRenderer.invoke('app:getVersion'),
    getSettings: () => ipcRenderer.invoke('app:getSettings'),
    saveSettings: (settings) => ipcRenderer.invoke('app:saveSettings', settings),
  },
})

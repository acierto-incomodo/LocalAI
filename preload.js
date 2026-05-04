const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    sendMessage: (message) => ipcRenderer.invoke('chat:sendMessage', message),
    onUpdateStatus: (callback) => ipcRenderer.on('update-status', (_event, value) => callback(value))
});
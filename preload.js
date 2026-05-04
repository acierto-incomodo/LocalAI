const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    loadModel: (name) => ipcRenderer.invoke('model:load', name),
    sendMessage: (msg) => ipcRenderer.invoke('chat:sendMessage', msg)
});
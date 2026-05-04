const { app, BrowserWindow, ipcMain } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');

let mainWindow;
let llama;
let chatSession;

async function loadModel(modelName) {
    try {
        const { getLlama, LlamaChatSession } = await import("node-llama-cpp");
        if (!llama) llama = await getLlama();

        const modelPath = app.isPackaged 
            ? path.join(process.resourcesPath, 'models', `${modelName}.gguf`)
            : path.join(__dirname, 'models', `${modelName}.gguf`);

        const model = await llama.loadModel({ modelPath });
        const context = await model.createContext();
        chatSession = new LlamaChatSession({ contextSequence: context.getSequence() });
        
        return true;
    } catch (error) {
        console.error("Error cargando modelo:", error);
        return false;
    }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1000, height: 800,
        backgroundColor: '#1e1e1e',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true
        }
    });
    mainWindow.loadFile('index.html');
    autoUpdater.checkForUpdatesAndNotify();
}

app.whenReady().then(createWindow);

// Cambiar modelo desde la UI
ipcMain.handle('model:load', async (event, modelName) => {
    return await loadModel(modelName);
});

ipcMain.handle('chat:sendMessage', async (event, message) => {
    if (!chatSession) return "Error: Modelo no cargado.";
    try {
        return await chatSession.prompt(message);
    } catch (error) {
        return "Error: " + error.message;
    }
});
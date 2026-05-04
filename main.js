const { app, BrowserWindow, ipcMain } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');

let mainWindow;
let llama;
let chatSession;

async function loadModel(modelName) {
    try {
<<<<<<< HEAD
        resetInactivityTimer();
        if (chatSession) chatSession = null;

        // Importación dinámica obligatoria para módulos ESM
        const { getLlama, LlamaChatSession } = await import("node-llama-cpp");
        
        if (!llama) {
            console.log("Inicializando motor Llama...");
            llama = await getLlama();
        }

=======
        const { getLlama, LlamaChatSession } = await import("node-llama-cpp");
        if (!llama) llama = await getLlama();

>>>>>>> parent of b6c8cef (Act 3)
        const modelPath = app.isPackaged 
            ? path.join(process.resourcesPath, 'models', `${modelName}.gguf`)
            : path.join(__dirname, 'models', `${modelName}.gguf`);

<<<<<<< HEAD
        console.log("Intentando cargar:", modelPath);

=======
>>>>>>> parent of b6c8cef (Act 3)
        const model = await llama.loadModel({ modelPath });
        const context = await model.createContext();
        chatSession = new LlamaChatSession({ contextSequence: context.getSequence() });
        
        return true;
    } catch (error) {
<<<<<<< HEAD
        // Esto imprimirá el error real en tu terminal/consola
        console.error("DETALLE DEL ERROR:", error);
=======
        console.error("Error cargando modelo:", error);
>>>>>>> parent of b6c8cef (Act 3)
        return false;
    }
}

function createWindow() {
<<<<<<< HEAD
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
    },
  });

  mainWindow.webContents.openDevTools();
  
  mainWindow.loadFile("index.html");
=======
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
>>>>>>> parent of b6c8cef (Act 3)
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
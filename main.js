const { app, BrowserWindow, ipcMain } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');

let mainWindow;
let chatSession;

// Función para inicializar el modelo Llama / Liquid
async function initLLM() {
    try {
        // node-llama-cpp usa ES Modules, lo importamos dinámicamente
        const { getLlama, LlamaChatSession } = await import("node-llama-cpp");
        
        const llama = await getLlama();
        
        // Buscamos el modelo. Si está empaquetado, está en resourcesPath
        const modelPath = app.isPackaged 
            ? path.join(process.resourcesPath, 'models', 'liquid-lfm2.5-1.2b.gguf')
            : path.join(__dirname, 'models', 'liquid-lfm2.5-1.2b.gguf');

        console.log("Cargando modelo desde:", modelPath);
        const model = await llama.loadModel({ modelPath });
        const context = await model.createContext();
        
        chatSession = new LlamaChatSession({ contextSequence: context.getSequence() });
        console.log("Modelo cargado y listo.");
    } catch (error) {
        console.error("Error al cargar el modelo:", error);
    }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 900,
        height: 700,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    mainWindow.loadFile('index.html');

    // Comprobar actualizaciones al iniciar
    autoUpdater.checkForUpdatesAndNotify();
}

app.whenReady().then(async () => {
    await initLLM(); // Cargar la IA antes de mostrar la ventana (o podrías hacerlo en paralelo)
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

// Manejar los mensajes del chat
ipcMain.handle('chat:sendMessage', async (event, message) => {
    if (!chatSession) return "El modelo aún se está cargando o hubo un error...";
    
    try {
        // Generar respuesta con la IA local
        const response = await chatSession.prompt(message);
        return response;
    } catch (error) {
        return "Error al generar la respuesta: " + error.message;
    }
});

// Eventos de Auto-Updater
autoUpdater.on('update-available', () => {
    mainWindow.webContents.send('update-status', 'Actualización disponible. Descargando...');
});
autoUpdater.on('update-downloaded', () => {
    autoUpdater.quitAndInstall();
});
const chatWindow = document.getElementById('chat-window');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const modelSelector = document.getElementById('model-selector');
const loadingOverlay = document.getElementById('loading-overlay');

async function switchModel() {
    const modelName = modelSelector.value;
    loadingOverlay.style.opacity = '1';
    loadingOverlay.style.pointerEvents = 'all';
    document.getElementById('loading-text').textContent = `Cargando ${modelName}...`;
    
    userInput.disabled = true;
    sendBtn.disabled = true;

    const success = await window.api.loadModel(modelName);
    
    if (success) {
        loadingOverlay.style.opacity = '0';
        loadingOverlay.style.pointerEvents = 'none';
        userInput.disabled = false;
        sendBtn.disabled = false;
    } else {
        alert("Error al cargar el modelo. Verifica que el archivo .gguf esté en la carpeta /models");
    }
}

function addMessage(text, type) {
    const div = document.createElement('div');
    div.className = `msg ${type}`;
    div.textContent = text;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return div;
}

async function handleSend() {
    const text = userInput.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    userInput.value = '';
    
    // Crear el globo de "Pensando"
    const thinkingMsg = addMessage("Hmmm...", "bot thinking");
    
    userInput.disabled = true;
    sendBtn.disabled = true;

    const response = await window.api.sendMessage(text);
    
    // Quitar "Hmmm..." y poner la respuesta real
    thinkingMsg.textContent = response;
    thinkingMsg.classList.remove('thinking');

    userInput.disabled = false;
    sendBtn.disabled = false;
    userInput.focus();
}

sendBtn.addEventListener('click', handleSend);
userInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleSend(); });
modelSelector.addEventListener('change', switchModel);

// Cargar modelo inicial al abrir
window.onload = switchModel;
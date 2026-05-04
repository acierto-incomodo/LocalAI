const chatContainer = document.getElementById('chat-container');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const updateStatus = document.getElementById('update-status');

function appendMessage(text, sender) {
    const div = document.createElement('div');
    div.classList.add('message', sender);
    div.textContent = text;
    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

async function sendMessage() {
    const text = messageInput.value.trim();
    if (!text) return;

    appendMessage(text, 'user');
    messageInput.value = '';
    
    // Desactivar input mientras la IA "piensa"
    messageInput.disabled = true;
    sendBtn.disabled = true;
    
    // Llamar a la IA local
    const response = await window.api.sendMessage(text);
    
    appendMessage(response, 'bot');
    
    messageInput.disabled = false;
    sendBtn.disabled = false;
    messageInput.focus();
}

sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// Escuchar eventos de actualización
window.api.onUpdateStatus((status) => {
    updateStatus.textContent = status;
});
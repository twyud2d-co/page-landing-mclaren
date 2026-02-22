const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user-message', userMessage);
  input.value = '';

  // Show temporary "Thinking..." message
  const botMessageElement = appendMessage('bot-message', 'Thinking...');

  try {
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        conversation: [
          { role: 'user', text: userMessage }
        ]
      })
    });

    const data = await response.json();

    if (response.ok && data.result) {
      // Render Markdown menjadi HTML agar terlihat formatnya (Bold, Italic, Code)
      let formattedText = data.result
        // 1. Escape karakter HTML dasar untuk keamanan (mencegah XSS)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        // 2. Code Blocks (```code```) - diberi style background
        .replace(/```(\w*)\n?([\s\S]*?)```/g, '<pre style="background:#f4f4f4;padding:10px;border-radius:5px;overflow-x:auto"><code>$2</code></pre>')
        // 3. Inline Code (`code`)
        .replace(/`([^`]+)`/g, '<code style="background:#f4f4f4;padding:2px 4px;border-radius:3px">$1</code>')
        // 4. Bold (**text**)
        .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
        // 5. Italic (*text*)
        .replace(/\*(.*?)\*/g, '<i>$1</i>')
        // 6. Headers (# Header)
        .replace(/^#+\s+(.*)$/gm, '<strong>$1</strong>');

      botMessageElement.innerHTML = formattedText;
    } else {
      botMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error:', error);
    botMessageElement.textContent = 'Failed to get response from server.';
  }

  chatBox.scrollTop = chatBox.scrollHeight;
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  msg.style.whiteSpace = 'pre-wrap'; // Menjaga format paragraf/baris baru
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

async function sendMessage() {
  const input = document.getElementById("user-input");
  const message = input.value.trim();
  if (!message) return;
  displayMessage(message, "user");
  input.value = "";

  const loadingId = displayMessage("Clarity is typing...", "bot", true);

  try {
    const resp = await fetch("http://localhost:5000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });
    const data = await resp.json();

    removeMessageById(loadingId);

    if (data?.crisis) {
      displayMessage(data.reply, "bot");
    } else {
      displayMessage(data.reply, "bot");
    }
  } catch (err) {
    removeMessageById(loadingId);
    displayMessage("Sorry, something went wrong. Please try again later.", "bot");
    console.error(err);
  }
}

// Helper display functions (example)
function displayMessage(text, sender, isLoading = false) {
  const chatBox = document.getElementById("chat-box");
  const id = "msg-" + Date.now() + Math.random().toString(36).slice(2,7);
  const div = document.createElement("div");
  div.id = id;
  div.className = sender;
  div.innerText = text;
  if (isLoading) div.style.opacity = 0.6;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
  return id;
}

function removeMessageById(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

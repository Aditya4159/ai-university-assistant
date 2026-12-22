
const chat = document.getElementById("chat");
const form = document.getElementById("chat-form");
const input = document.getElementById("message-input");
const sendButton = document.getElementById("send-button");

function addMessage(text, role) {
  const message = document.createElement("div");
  message.className = `message ${role}`;
  message.textContent = text;
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
  return message;
}

form.addEventListener("submit", async event => {
  event.preventDefault();

  const message = input.value.trim();
  if (!message) return;

  addMessage(message, "user");
  input.value = "";
  sendButton.disabled = true;

  const loading = addMessage("Thinking...", "assistant");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Request failed.");
    }

    loading.textContent = data.reply || "No response received.";

    if (data.approvalRequired && data.approvalId) {
      const button = document.createElement("button");
      button.className = "approval";
      button.textContent = "Approve reminder";

      button.addEventListener("click", async () => {
        button.disabled = true;

        try {
          const result = await fetch(
            `/api/approve/${encodeURIComponent(data.approvalId)}`,
            { method: "POST" }
          );

          const resultData = await result.json();

          if (!result.ok) {
            throw new Error(resultData.error || "Approval failed.");
          }

          addMessage(
            resultData.message || "Reminder created.",
            "assistant"
          );
        } catch (error) {
          addMessage(error.message, "assistant");
          button.disabled = false;
        }
      });

      loading.appendChild(document.createElement("br"));
      loading.appendChild(button);
    }
  } catch (error) {
    loading.textContent = `Error: ${error.message}`;
  } finally {
    sendButton.disabled = false;
    input.focus();
  }
});

const promptInput = document.querySelector("#prompt");
const chatContainer = document.querySelector(".chat-container");
const imageInput = document.querySelector("#imageInput");
const imageBtn = document.querySelector("#imageBtn");
const submitBtn = document.querySelector("#submit");

const API_KEY = "AIzaSyBUw_B-8Q1X5FTRUi2CtEHi7p2iaUNJWLw";

const API_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

function formatResponse(text) {
  return marked.parse(text);
}

function createMessage(content, type) {
  const box = document.createElement("div");
  box.classList.add(`${type}-chat-box`);

  const msg = document.createElement("div");
  msg.classList.add(`${type}-chat-area`);
  msg.innerHTML = content;

  chatContainer.appendChild(box);
  box.appendChild(msg);

  chatContainer.scrollTop = chatContainer.scrollHeight;

  return msg;
}

function showLoading() {
  const box = document.createElement("div");
  box.classList.add("ai-chat-box");

  const msg = document.createElement("div");
  msg.classList.add("ai-chat-area");
  msg.innerHTML = "Typing<span>.</span><span>.</span><span>.</span>";

  box.appendChild(msg);
  chatContainer.appendChild(box);

  chatContainer.scrollTop = chatContainer.scrollHeight;

  return box;
}

function typeEffect(element, text) {
  let i = 0;

  function typing() {
    if (i < text.length) {
      element.innerHTML = formatResponse(text.substring(0, i));
      i++;
      setTimeout(typing, 10);
    }
  }

  typing();
}

async function generateResponse(userText) {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: userText }],
          },
        ],
      }),
    });

    const data = await response.json();

    return (
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      " No response from AI"
    );
  } catch (error) {
    return " Error: " + error.message;
  }
}

async function handleChat(message) {
  createMessage(message, "user");

  promptInput.value = "";

  const loadingBox = showLoading();

  const aiText = await generateResponse(message);

  loadingBox.remove();

  const aiMsg = createMessage("", "ai");
  typeEffect(aiMsg, aiText);
}

function handleImageUpload(file) {
  if (!file) return;

  const reader = new FileReader();

  reader.onload = async function (e) {
    const base64 = e.target.result.split(",")[1];

    createMessage(" Image Uploaded", "user");

    const loadingBox = showLoading();

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: "Describe this image" },
                {
                  inline_data: {
                    mime_type: file.type,
                    data: base64,
                  },
                },
              ],
            },
          ],
        }),
      });

      const data = await response.json();

      const aiText =
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        " No response";

      loadingBox.remove();

      const aiMsg = createMessage("", "ai");
      typeEffect(aiMsg, aiText);
    } catch (error) {
      loadingBox.remove();
      createMessage(" Error: " + error.message, "ai");
    }
  };

  reader.readAsDataURL(file);
}

submitBtn.addEventListener("click", () => {
  if (promptInput.value.trim()) {
    handleChat(promptInput.value.trim());
  }
});

promptInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && promptInput.value.trim()) {
    handleChat(promptInput.value.trim());
  }
});

imageBtn.addEventListener("click", () => imageInput.click());

imageInput.addEventListener("change", () => {
  handleImageUpload(imageInput.files[0]);
});
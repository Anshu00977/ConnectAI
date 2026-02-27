import { useState, useRef, useEffect } from "react";

function App() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState<{ role: string; text: string }[]>([]);
 // const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat]);

const sendMessage = async () => {
  if (!message.trim()) return;

  const userMessage = { role: "user", text: message };
  const updatedChat = [...chat, userMessage];

  setChat(updatedChat);
  setMessage("");

  try {
    const response = await fetch("http://localhost:5000/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: updatedChat.slice(-10).map((msg) => ({
          role: msg.role === "ai" ? "assistant" : "user",
          content: msg.text,
        })),
      }),
    });

    if (!response.body) throw new Error("No response body");

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");

    let aiText = "";
    setChat((prev) => [...prev, { role: "ai", text: "" }]);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunkText = decoder.decode(value);

for (let char of chunkText) {
  aiText += char;

  setChat((prev) => {
    const updated = [...prev];
    updated[updated.length - 1] = { role: "ai", text: aiText };
    return updated;
  });

  await new Promise((resolve) => setTimeout(resolve, 10)); // adjust speed here
}
    }
  } catch (error) {
    setChat((prev) => [
      ...prev,
      { role: "ai", text: "Error connecting to server." },
    ]);
  }

  //setLoading(false);
};

  return (
    <div className="h-screen bg-gray-900 flex flex-col text-white">
      <div className="flex-1 overflow-y-auto p-6 space-y-4 max-w-3xl mx-auto w-full">
        {chat.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`px-4 py-2 rounded-2xl max-w-xs break-words ${
                msg.role === "user"
                  ? "bg-blue-600"
                  : "bg-gray-700"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {/* {loading && (
          <div className="flex justify-start">
            <div className="px-4 py-2 rounded-2xl bg-gray-700 animate-pulse">
              AI is typing...
            </div>
          </div>
        )} */}

        <div ref={chatEndRef} />
      </div>

      <div className="p-4 border-t border-gray-700 bg-gray-800">
        <div className="flex max-w-3xl mx-auto w-full">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type your message..."
            className="flex-1 p-3 rounded-l-xl bg-gray-700 outline-none"
          />
          <button
  onClick={sendMessage}
  className="px-6 bg-blue-600 rounded-r-xl hover:bg-blue-700 transition"
>
  Send
</button>
        </div>
      </div>
    </div>
  );
}

export default App;
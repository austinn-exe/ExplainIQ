import { useState, useRef, useEffect } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000/chat";

function generateId() {
  return "conv_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9);
}

export default function App() {
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "An AI-powered platform that evaluates students understanding through explanations and adaptive questions.",
    },
  ]);
  const [input, setInput] = useState("");
  const [model, setModel] = useState("gemini");
  const [conversationId, setConversationId] = useState(generateId);
  const [isLoading, setIsLoading] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleNewChat = () => {
    setConversationId(generateId());
    setMessages([
      {
        role: "ai",
        text: "Started a new chat session. What topic do you wanna explore?",
      },
    ]);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    setInput("");
    setIsLoading(true);

    // Add user message and an empty placeholder for the streaming AI reply
    setMessages((prev) => [
      ...prev,
      { role: "user", text: trimmed },
      { role: "ai", text: "" },
    ]);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          model,
          conversation_id: conversationId,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errText}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          const lastIndex = updated.length - 1;
          updated[lastIndex] = {
            ...updated[lastIndex],
            text: updated[lastIndex].text + chunk,
          };
          return updated;
        });
      }
    } catch (err) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "error",
          text: `Error: ${err.message}`,
        };
        return updated;
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  return (
    <div className="app-wrapper">
      <div className="chat-container">
        <header className="chat-header">
          <h2>ExplainIQ</h2>
          <div className="controls">
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              disabled={isLoading}
            >
              <option value="gemini">Gemini</option>
              <option value="nvidia">NVIDIA</option>
            </select>
            <button
              type="button"
              className="new-chat-btn"
              onClick={handleNewChat}
              disabled={isLoading}
            >
              New Chat
            </button>
          </div>
        </header>
        
        <div className="chat-box">
          {messages.map((msg, index) => (
  <div key={index} className={`message ${msg.role}-message`}>
    <div className="message-role">
      {msg.role === "user"
        ? "YOU"
        : msg.role === "ai"
        ? "EXPLAINIQ"
        : "ERROR"}
    </div>

    <div className="message-content">
      {msg.text || (isLoading && msg.role === "ai" ? "Thinking..." : "")}
    </div>
  </div>
))}
          <div ref={chatEndRef} />
        </div>

        <form className="input-area" onSubmit={handleSend}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Don't just learn it. Prove you understand it."
            disabled={isLoading}
          />
          <button type="submit" className="send-btn" disabled={isLoading || !input.trim()}>
            {isLoading ? "..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}
"use client";
import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { Mic, Send } from "lucide-react";

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { role: "bot", content: "Hi! 👋 Ask me anything by typing or speaking." },
  ]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // Scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Setup speech recognition
  useEffect(() => {
    if ("webkitSpeechRecognition" in window) {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;

      let finalTranscript = "";

      recognition.onresult = (event) => {
        finalTranscript = event.results[0][0].transcript;
      };

      recognition.onend = () => {
        setListening(false);
        if (finalTranscript.trim()) {
          handleSend(finalTranscript); // ✅ only send when speech ends
          finalTranscript = "";
        }
      };

      recognitionRef.current = recognition;
    }
  }, []);

  // Send message
  const handleSend = async (msg) => {
    if (!msg.trim()) return;

    // Add user message
    const userMsg = { role: "user", content: msg };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      console.log("first");
      const res = await fetch("http://localhost:5000/api/rag-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: msg }),
      });

      console.log("sec");
      if (!res.ok) throw new Error("API error");
      console.log(res);

      const data = await res.json();
      const botMsg = {
        role: "bot",
        content: data.answer || "No response received 🤖",
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "bot", content: "⚠️ Error connecting to API." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Speech toggle
  const handleSpeech = () => {
    if (!recognitionRef.current) {
      alert("Speech Recognition not supported in this browser");
      return;
    }
    if (!listening) {
      recognitionRef.current.start();
      setListening(true);
    } else {
      recognitionRef.current.stop();
      setListening(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-lg mx-auto bg-gray-100 shadow-xl rounded-xl">
      {/* Header */}
      <div className="bg-blue-600 text-white py-3 px-4 text-lg font-semibold rounded-t-xl">
        ChatBot
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`px-4 py-2 rounded-2xl max-w-[70%] shadow ${
                msg.role === "user"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 text-gray-900"
              }`}
            >
              <ReactMarkdown
                components={{
                  a: ({ node, ...props }) => (
                    <a
                      {...props}
                      className="text-blue-600 underline hover:text-blue-800"
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  ),
                }}
              >
                {msg.content}
              </ReactMarkdown>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="px-4 py-2 bg-gray-200 rounded-2xl text-gray-500 shadow">
              Thinking...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 flex items-center gap-2 border-t bg-white rounded-b-xl">
        <button
          onClick={handleSpeech}
          className={`p-3 rounded-full shadow ${
            listening ? "bg-red-500 text-white" : "bg-gray-200"
          }`}
        >
          <Mic size={20} />
        </button>
        <input
          type="text"
          placeholder="Type your message..."
          className="flex-1 px-4 py-2 border rounded-full focus:outline-none"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend(input)}
        />
        <button
          onClick={() => handleSend(input)}
          className="p-3 bg-blue-500 text-white rounded-full shadow hover:bg-blue-600"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}

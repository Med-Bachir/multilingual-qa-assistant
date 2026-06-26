import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Bot,
  User,
  Globe,
  Code,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface Message {
  type: "user" | "bot";
  content: string;
  answer: string;
  timestamp: Date;
}

type MessageType = Message;

const MultilingualChatbot = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState<"fr" | "en">("fr");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("chat");
  const [expandedDemo, setExpandedDemo] = useState<number | null>(null);
  const [typingText, setTypingText] = useState(""); // For typewriter effect

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, typingText]);

  const welcomeMessages = {
    fr: "Bonjour! Je suis votre assistant IA pour répondre à vos questions sur l'apprentissage automatique et le deep learning. Comment puis-je vous aider aujourd'hui?",
    en: "Hello! I'm your AI assistant to answer questions about machine learning and deep learning. How can I help you today?",
  };

  useEffect(() => {
  const welcomeMsg: Message = {
    type: "bot",
    content: welcomeMessages[language],
    answer: "",
    timestamp: new Date(),
  };
  setMessages([welcomeMsg]);

  // Typewriter for welcome message
  typeText(welcomeMessages[language], () => {
    setMessages([{
      ...welcomeMsg,
      answer: welcomeMessages[language],
    }]);
  });
}, [language]);


  // -----------------------------
  // Typewriter effect
  // -----------------------------
  const typeText = (fullText: string, onComplete?: () => void) => {
    let i = 0;
    setTypingText("");

    const interval = setInterval(() => {
      setTypingText(fullText.slice(0, i + 1));
      i++;
      if (i === fullText.length) {
        clearInterval(interval);
        onComplete?.();
      }
    }, 20); // typing speed
  };

  // -----------------------------
  // Send message handler
  // -----------------------------
  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      type: "user",
      content: input,
      timestamp: new Date(),
      answer: "",
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });

      const data = await res.json();

      const botMessage: Message = {
        type: "bot",
        content: data.content,
        answer: "", // empty at first
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);

      // Start typewriter animation
      typeText(data.answer, () => {
        setMessages((prev) =>
          prev.map((msg, idx) =>
            idx === prev.length - 1 ? { ...msg, answer: data.answer } : msg
          )
        );
        setTypingText("");
      });
    } catch (err) {
      const errorMessage: Message = {
        type: "bot",
        content: "Error occurred while fetching response.",
        timestamp: new Date(),
        answer: "",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Extract suggested questions from your intents JSON
const intents = [
  {
    tag: "abstraction",
    patterns: [
      "Explain data abstraction.",
      "What is data abstraction?",
      "Define data abstraction."
    ],
    responses: [
      "Data abstraction is a technique used in computer programming..."
    ]
  },
  {
    tag: "error",
    patterns: [
      "What is a syntax error",
      "Explain syntax error",
      "Why syntax error occurs?"
    ],
    responses: [
      "A syntax error is an error in the structure of a programming language's code..."
    ]
  },
  {
    tag: "documentation",
    patterns: [
      "Explain program documentation. Why is it important?",
      "What is meant by program documentation?",
      "Why do we need program documentation?"
    ],
    responses: [
      "Program documentation is written information that describes the design..."
    ]
  },
  // ... add the rest of your intents
];

// Suggested questions dynamically from intents
const suggestedQuestions: { [key: string]: string[] } = {
  fr: intents.flatMap((intent) => intent.patterns), // just for example, you can translate if needed
  en: intents.flatMap((intent) => intent.patterns),
};


  const pyTorchExamples = {
  fr: [
    {
      title: "Créer un réseau de neurones simple",
      description: "Un perceptron multicouche basique avec PyTorch",
      code: `import torch\nimport torch.nn as nn\n\nclass SimpleNN(nn.Module):\n    def __init__(self, input_size, hidden_size, output_size):\n        super(SimpleNN, self).__init__()\n        self.fc1 = nn.Linear(input_size, hidden_size)\n        self.relu = nn.ReLU()\n        self.fc2 = nn.Linear(hidden_size, output_size)\n    \n    def forward(self, x):\n        x = self.fc1(x)\n        x = self.relu(x)\n        x = self.fc2(x)\n        return x\n\nmodel = SimpleNN(input_size=10, hidden_size=64, output_size=2)\nprint(model)`
    },
    {
      title: "Entraînement d'un réseau de neurones",
      description: "Exemple de boucle d'entraînement avec PyTorch",
      code: `import torch\nimport torch.nn as nn\nimport torch.optim as optim\n\nmodel = SimpleNN(input_size=10, hidden_size=64, output_size=2)\ncriterion = nn.MSELoss()\noptimizer = optim.SGD(model.parameters(), lr=0.01)\n\n# Exemple de données\ninputs = torch.randn(5, 10)\ntargets = torch.randn(5, 2)\n\nfor epoch in range(100):\n    optimizer.zero_grad()\n    outputs = model(inputs)\n    loss = criterion(outputs, targets)\n    loss.backward()\n    optimizer.step()\n    print(f'Epoch {epoch+1}, Loss: {loss.item()}')`
    },
    {
      title: "Prédiction avec un modèle entraîné",
      description: "Comment faire des prédictions sur de nouvelles données",
      code: `import torch\n\n# Suppose model is already trained\nnew_data = torch.randn(3, 10)\nwith torch.no_grad():\n    predictions = model(new_data)\nprint(predictions)`
    }
  ],
  en: [
    {
      title: "Create a Simple Neural Network",
      description: "A basic multilayer perceptron with PyTorch",
      code: `import torch\nimport torch.nn as nn\n\nclass SimpleNN(nn.Module):\n    def __init__(self, input_size, hidden_size, output_size):\n        super(SimpleNN, self).__init__()\n        self.fc1 = nn.Linear(input_size, hidden_size)\n        self.relu = nn.ReLU()\n        self.fc2 = nn.Linear(hidden_size, output_size)\n    \n    def forward(self, x):\n        x = self.fc1(x)\n        x = self.relu(x)\n        x = self.fc2(x)\n        return x\n\nmodel = SimpleNN(input_size=10, hidden_size=64, output_size=2)\nprint(model)`
    },
    {
      title: "Training a Neural Network",
      description: "Example of a training loop in PyTorch",
      code: `import torch\nimport torch.nn as nn\nimport torch.optim as optim\n\nmodel = SimpleNN(input_size=10, hidden_size=64, output_size=2)\ncriterion = nn.MSELoss()\noptimizer = optim.SGD(model.parameters(), lr=0.01)\n\n# Sample data\ninputs = torch.randn(5, 10)\ntargets = torch.randn(5, 2)\n\nfor epoch in range(100):\n    optimizer.zero_grad()\n    outputs = model(inputs)\n    loss = criterion(outputs, targets)\n    loss.backward()\n    optimizer.step()\n    print(f'Epoch {epoch+1}, Loss: {loss.item()}')`
    },
    {
      title: "Making Predictions",
      description: "How to make predictions on new data with a trained model",
      code: `import torch\n\n# Suppose model is already trained\nnew_data = torch.randn(3, 10)\nwith torch.no_grad():\n    predictions = model(new_data)\nprint(predictions)`
    }
  ],
};


  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        background: "linear-gradient(to bottom right, #eff6ff, #e0e7ff)",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          background: "white",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          padding: "16px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                background: "#4f46e5",
                padding: "8px",
                borderRadius: "8px",
              }}
            >
              <Bot color="white" size={28} />
            </div>
            <div>
              <h1
                style={{
                  fontSize: "20px",
                  fontWeight: "bold",
                  color: "#1f2937",
                  margin: 0,
                }}
              >
                {language === "fr"
                  ? "Assistant IA Étudiant"
                  : "Student AI Assistant"}
              </h1>
              <p style={{ fontSize: "14px", color: "#6b7280", margin: 0 }}>
                {language === "fr"
                  ? "Spécialisé en ML & Deep Learning"
                  : "Specialized in ML & Deep Learning"}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Globe size={20} color="#4b5563" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as "fr" | "en")}
              style={{
                padding: "8px 12px",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                outline: "none",
                cursor: "pointer",
                fontSize: "14px",
              }}
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <button
            onClick={() => setActiveTab("chat")}
            style={{
              padding: "12px 24px",
              border: "none",
              borderBottom:
                activeTab === "chat"
                  ? "2px solid #4f46e5"
                  : "2px solid transparent",
              color: activeTab === "chat" ? "#4f46e5" : "#6b7280",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <Bot size={18} /> {language === "fr" ? "Chat" : "Chat"}
          </button>
          <button
            onClick={() => setActiveTab("examples")}
            style={{
              padding: "12px 24px",
              border: "none",
              borderBottom:
                activeTab === "examples"
                  ? "2px solid #4f46e5"
                  : "2px solid transparent",
              color: activeTab === "examples" ? "#4f46e5" : "#6b7280",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <Code size={18} />{" "}
            {language === "fr" ? "Exemples PyTorch" : "PyTorch Examples"}
          </button>
        </div>
      </div>

      {/* Suggested questions */}
      {messages.length <= 1 && activeTab === "chat" && (
        <div style={{ marginTop: "16px", padding: "0 16px" }}>
          <p style={{ fontSize: "14px", color: "#4b5563", marginBottom: "8px" }}>
            {language === "fr" ? "Questions suggérées:" : "Suggested questions:"}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {suggestedQuestions[language].map((question, index) => (
              <button
                key={index}
                onClick={() => setInput(question)}
                style={{
                  padding: "8px 12px",
                  background: "white",
                  fontSize: "14px",
                  color: "#4f46e5",
                  borderRadius: "8px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
        {activeTab === "chat" &&
          messages.map((message: MessageType, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "12px",
                marginBottom: "16px",
                flexDirection:
                  message.type === "user" ? "row-reverse" : "row",
              }}
            >
              <div
                style={{
                  padding: "8px",
                  borderRadius: "50%",
                  background: message.type === "user" ? "#4f46e5" : "#d1d5db",
                  flexShrink: 0,
                }}
              >
                {message.type === "user" ? (
                  <User size={20} color="white" />
                ) : (
                  <Bot size={20} color="#374151" />
                )}
              </div>
              <div
                style={{
                  maxWidth: "672px",
                  padding: "16px",
                  borderRadius: "8px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  background: message.type === "user" ? "#4f46e5" : "white",
                  color: message.type === "user" ? "white" : "#1f2937",
                }}
              >
                <p style={{ whiteSpace: "pre-wrap", margin: 0, lineHeight: 1.5 }}>
                  {message.type === "bot"
                    ? message.answer || typingText
                    : message.content}
                  {message.type === "bot" && !message.answer && (
                    <span
                      style={{
                        borderRight: "1px solid #374151",
                        marginLeft: "2px",
                      }}
                    ></span>
                  )}
                </p>
                <p
                  style={{
                    fontSize: "12px",
                    marginTop: "8px",
                    marginBottom: 0,
                    color: message.type === "user" ? "#c7d2fe" : "#9ca3af",
                  }}
                >
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}

        {activeTab === "examples" && (
          <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
            <h2
              style={{
                fontSize: "24px",
                fontWeight: "bold",
                color: "#1f2937",
                marginBottom: "16px",
              }}
            >
              {language === "fr"
                ? "Exemples de Code PyTorch"
                : "PyTorch Code Examples"}
            </h2>
            {pyTorchExamples[language].map((example, index) => (
              <div
                key={index}
                style={{
                  background: "white",
                  borderRadius: "8px",
                  padding: "20px",
                  marginBottom: "16px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "start",
                    marginBottom: "12px",
                  }}
                >
                  <div>
                    <h3
                      style={{
                        fontSize: "18px",
                        fontWeight: "bold",
                        color: "#1f2937",
                        margin: "0 0 8px 0",
                      }}
                    >
                      {example.title}
                    </h3>
                    <p style={{ fontSize: "14px", color: "#6b7280", margin: 0 }}>
                      {example.description}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setExpandedDemo(expandedDemo === index ? null : index)
                    }
                    style={{
                      background: "#e0e7ff",
                      border: "none",
                      borderRadius: "6px",
                      padding: "8px",
                      cursor: "pointer",
                    }}
                  >
                    {expandedDemo === index ? (
                      <ChevronUp size={20} color="#4f46e5" />
                    ) : (
                      <ChevronDown size={20} color="#4f46e5" />
                    )}
                  </button>
                </div>

                {expandedDemo === index && (
                  <div style={{ marginTop: "16px", position: "relative" }}>
                    <pre
                      style={{
                        background: "#1f2937",
                        color: "#e5e7eb",
                        padding: "16px",
                        borderRadius: "6px",
                        overflow: "auto",
                        fontSize: "13px",
                        lineHeight: "1.5",
                        margin: 0,
                      }}
                    >
                      {example.code}
                    </pre>
                    <button
                      onClick={() => copyToClipboard(example.code)}
                      style={{
                        position: "absolute",
                        top: "12px",
                        right: "12px",
                        background: "#4f46e5",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        padding: "6px 12px",
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                    >
                      {language === "fr" ? "Copier" : "Copy"}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input box */}
      {activeTab === "chat" && (
        <div
          style={{
            background: "white",
            borderTop: "1px solid #e5e7eb",
            padding: "16px",
          }}
        >
          <div style={{ display: "flex", gap: "8px" }}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                language === "fr" ? "Posez votre question..." : "Ask your question..."
              }
              style={{
                flex: 1,
                padding: "12px 16px",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                outline: "none",
                resize: "none",
                fontFamily: "inherit",
                fontSize: "14px",
              }}
              rows={2}
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!input.trim() || isLoading}
              style={{
                padding: "0 24px",
                background: !input.trim() || isLoading ? "#9ca3af" : "#4f46e5",
                color: "white",
                borderRadius: "8px",
                border: "none",
                cursor: !input.trim() || isLoading ? "not-allowed" : "pointer",
              }}
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MultilingualChatbot;

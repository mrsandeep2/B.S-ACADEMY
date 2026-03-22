import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X, MessageCircle } from "lucide-react";

interface Message {
  id: string;
  type: "user" | "bot";
  text: string;
  timestamp: Date;
}

const predefinedQuestions = [
  "how to take admission",
  "school bus available?",
  "is it cbse school?",
  "give contact number",
  "where is school located?",
];

const fallbackMessage =
  "Sorry, I couldn't understand your query. Please contact the school for more details.";

const keywordMappings = [
  {
    keywords: ["admission", "apply", "join", "admision", "addmission"],
    response:
      "Admission is simple. You can fill the admission form or visit the school office. Basic documents and a small assessment may be required.",
  },
  {
    keywords: ["transport", "bus", "van", "vehicle"],
    response:
      "Yes, we provide safe and reliable transport facilities covering nearby areas.",
  },
  {
    keywords: ["facility", "facilities", "cbse", "english", "sports", "school"],
    response:
      "B.S Academy is an English medium CBSE-based school. We provide smart classes, playground, library, and weekly sports like football, cricket, and kabaddi, mainly on Saturdays.",
  },
  {
    keywords: ["contact", "number", "phone", "call"],
    response:
      "You can contact the school by phone or visit the office during working hours.",
  },
  {
    keywords: ["location", "address", "where", "map"],
    response:
      "You can check the contact section on the website for the school location or visit directly.",
  },
];

const normalizeText = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const levenshteinDistance = (a: string, b: string): number => {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const matrix: number[][] = Array.from({ length: rows }, (_, i) => [i]);

  for (let j = 1; j < cols; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost,
      );
    }
  }

  return matrix[a.length][b.length];
};

const tokenMatchesKeyword = (token: string, keyword: string): boolean => {
  if (!token || !keyword) return false;

  if (token.includes(keyword) || keyword.includes(token)) {
    return true;
  }

  const maxDistance = keyword.length <= 5 ? 1 : 2;
  return levenshteinDistance(token, keyword) <= maxDistance;
};

const getResponse = (question: string): string => {
  const normalizedQuestion = normalizeText(question);
  if (!normalizedQuestion) {
    return fallbackMessage;
  }

  const tokens = normalizedQuestion.split(" ");
  let bestResponse = "";
  let bestScore = 0;

  for (const mapping of keywordMappings) {
    let score = 0;

    for (const keywordRaw of mapping.keywords) {
      const keyword = normalizeText(keywordRaw);
      const queryIncludesKeyword = normalizedQuestion.includes(keyword);
      const tokenMatched = tokens.some((token) => tokenMatchesKeyword(token, keyword));

      if (queryIncludesKeyword || tokenMatched) {
        score += 1;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestResponse = mapping.response;
    }
  }

  return bestScore > 0 ? bestResponse : fallbackMessage;
};

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "bot",
      text: "Hello! Welcome to B.S Academy. Please type your question and I will assist you.",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showProblemSolvedDialog, setShowProblemSolvedDialog] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const resetChat = () => {
    setMessages([
      {
        id: "1",
        type: "bot",
        text: "Hello! Welcome to B.S Academy. Please type your question and I will assist you.",
        timestamp: new Date(),
      },
    ]);
    setInputValue("");
    setShowProblemSolvedDialog(false);
  };

  const openChat = () => {
    setIsOpen(true);
    resetChat();
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    // Simulate bot thinking delay
    setTimeout(() => {
      const response = getResponse(text);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        text: response,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsLoading(false);
      setShowProblemSolvedDialog(true);
    }, 600);
  };

  const handlePredefinedQuestion = (question: string) => {
    handleSendMessage(question);
  };

  return (
    <>
      {/* Floating Chat Button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        onClick={() => {
          if (isOpen) {
            setIsOpen(false);
            resetChat();
          } else {
            openChat();
          }
        }}
        className="fixed right-4 sm:right-6 bottom-4 sm:bottom-6 z-40 p-3 sm:p-4 rounded-full bg-accent text-white shadow-2xl hover:shadow-3xl transition-all duration-300 group"
        aria-label="Open chat"
      >
        {/* Shine Effect */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-accent/50 via-accent/100 to-accent/50 opacity-75 blur-lg group-hover:opacity-100 transition-opacity duration-300 animate-pulse" />
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400/30 to-orange-400/30 opacity-0 group-hover:opacity-100 blur-lg transition-opacity duration-300 animate-pulse" />

        {/* Icon */}
        <div className="relative z-10">
          <motion.div
            animate={{ rotate: isOpen ? 90 : 0 }}
            transition={{ duration: 0.3 }}
          >
            {isOpen ? (
              <X className="h-5 sm:h-6 w-5 sm:w-6" />
            ) : (
              <MessageCircle className="h-5 sm:h-6 w-5 sm:w-6" />
            )}
          </motion.div>
        </div>

        {/* Badge */}
        {!isOpen && (
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full"
          />
        )}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="fixed right-4 sm:right-6 top-[120px] sm:top-[132px] bottom-24 sm:bottom-24 z-[60] w-[calc(100vw-2rem)] sm:w-96 max-w-[calc(100vw-2rem)] sm:max-w-[calc(100vw-3rem)] bg-background border border-accent/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-accent to-amber-600 text-white p-3 sm:p-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm sm:text-lg">B.S Academy Bot</h3>
                <p className="text-xs opacity-90">Always here to help</p>
              </div>
            </div>

            {/* Messages Container */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-4 bg-background/50 flex flex-col justify-start">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${
                    message.type === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-xs px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm ${
                      message.type === "user"
                        ? "bg-accent text-white rounded-br-none"
                        : "bg-primary/10 text-foreground rounded-bl-none border border-accent/20"
                    }`}
                  >
                    <p className="leading-relaxed">{message.text}</p>
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-primary/10 border border-accent/20 px-4 py-2 rounded-lg">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 rounded-full bg-accent animate-bounce" />
                      <div className="w-2 h-2 rounded-full bg-accent animate-bounce [animation-delay:0.2s]" />
                      <div className="w-2 h-2 rounded-full bg-accent animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Predefined Questions */}
            {!isLoading && messages.length === 1 && !showProblemSolvedDialog && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="px-4 py-2 border-t border-accent/20 bg-background shrink-0"
              >
                <div className="mb-3">
                  <p className="text-sm sm:text-base font-bold text-foreground">B.S Academy Bot</p>
                  <p className="text-xs text-foreground/70">Always here to help</p>
                </div>
                <p className="text-xs text-foreground/60 mb-3 font-semibold">Quick Questions:</p>
                <div className="grid grid-cols-1 gap-2 max-h-40 sm:max-h-48 overflow-y-auto pr-1">
                  {predefinedQuestions.map((question) => (
                    <button
                      key={question}
                      onClick={() => handlePredefinedQuestion(question)}
                      className="text-left text-xs bg-accent/10 hover:bg-accent/20 text-foreground border border-accent/30 rounded-lg px-3 py-2 transition-all duration-200 hover:border-accent/50"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Problem Solved Dialog */}
            {showProblemSolvedDialog && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="p-3 sm:p-4 border-t border-accent/20 bg-accent/5"
              >
                <p className="text-xs sm:text-sm font-semibold text-foreground mb-3 text-center">
                  ✨ Does your problem solve?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setIsOpen(false);
                      resetChat();
                    }}
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg font-semibold text-xs sm:text-sm transition-all duration-200"
                  >
                    Yes ✓
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setShowProblemSolvedDialog(false);
                    }}
                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg font-semibold text-xs sm:text-sm transition-all duration-200"
                  >
                    No, Continue
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setIsOpen(false);
                      resetChat();
                    }}
                    className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-2 rounded-lg font-semibold text-xs sm:text-sm transition-all duration-200"
                  >
                    Exit Chat
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* Input Area */}
            {!showProblemSolvedDialog && (
            <div className="p-3 sm:p-4 border-t border-accent/20 bg-background shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleSendMessage(inputValue);
                    }
                  }}
                  placeholder="Ask something..."
                  className="flex-1 bg-primary/5 border border-accent/30 rounded-lg px-3 py-2 text-xs sm:text-sm focus:outline-none focus:border-accent/60 text-foreground placeholder-foreground/50"
                  disabled={isLoading}
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSendMessage(inputValue)}
                  disabled={isLoading || !inputValue.trim()}
                  className="bg-accent hover:bg-accent/90 text-white disabled:opacity-50 disabled:cursor-not-allowed p-2 rounded-lg transition-all duration-200"
                  aria-label="Send message"
                >
                  <Send className="h-4 sm:h-5 w-4 sm:w-5" />
                </motion.button>
              </div>
            </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatBot;

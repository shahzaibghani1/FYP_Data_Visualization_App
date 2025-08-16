"use client";

import { useState } from "react";
import { Send, Mic } from "lucide-react";
import { Button } from "./Button";

export default function SearchBar({ onSearch }) {
  const [query, setQuery] = useState("");
  const [isListening, setIsListening] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setQuery("");
    }
  };

  const handleVoiceInput = () => {
    setIsListening(!isListening);
    // TODO: Implement voice recognition
    console.log("Voice input toggled");
  };

  return (
    <div className="fixed bottom-0 right-0 left-0 bg-white border-t border-gray-200 p-4 shadow-lg z-40">
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="flex items-center space-x-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask questions about your data..."
              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleVoiceInput}
              className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-2 transition-colors duration-200 ${
                isListening
                  ? "text-red-500 hover:text-red-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <Mic className="h-4 w-4" />
            </Button>
          </div>

          <Button
            type="submit"
            disabled={!query.trim()}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 transition-all duration-200 transform hover:scale-102 animate-pulse-glow disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-2 text-xs text-gray-500 text-center">
          Press Enter to send • Click mic for voice input
        </div>
      </div>
    </div>
  );
}

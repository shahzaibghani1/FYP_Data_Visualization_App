"use client";

import { useState, useEffect, useRef } from "react";
import { Send, Mic } from "lucide-react";
import { Button } from "./Button";

export default function SearchBar({ query, setQuery, onSearch }) {
  const textareaRef = useRef(null);
  const [isListening, setIsListening] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  const handleVoiceInput = () => {
    setIsListening(!isListening);
    // TODO: Implement voice recognition
    console.log("Voice input toggled");
  };
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"; // reset first
      const scrollHeight = textareaRef.current.scrollHeight;
      const lineHeight = 24; // adjust if needed (depends on text size/leading)
      const minHeight = lineHeight * 1; // 1 row height
      const maxHeight = lineHeight * 5; // max 5 rows

      textareaRef.current.style.height =
        Math.min(Math.max(scrollHeight, minHeight), maxHeight) + "px";
    }
  }, [query]);

  return (
    <div className="bg-white/80 backdrop-blur-md border-t border-gray-200 p-2 shadow-lg">
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="flex space-x-2">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask questions about your data..."
              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none 
             focus:border-blue-500 focus:ring-1 focus:ring-blue-500 
             transition-all duration-200 hover:border-gray-400 resize-none no-scrollbar"
              rows={1}
              style={{ minHeight: "3rem" }} // 👈 default "normal" height for 1 row
            />

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleVoiceInput}
              className={`absolute right-0.5 top-0.5 h-11 p-2 transition-colors duration-200 ${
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
            disabled={!query?.trim()}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-4 transition-all duration-200 transform hover:scale-102 animate-pulse-glow disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none h-12"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}

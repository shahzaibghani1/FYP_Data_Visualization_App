import { useState, useRef, useCallback } from "react";
import { Send, Mic } from "lucide-react";
import { Button } from "./Button";

export default function SearchBar({ query, setQuery, onSearch }) {
  const [isListening, setIsListening] = useState(false);

  // Simple change handler without auto-resize
  const handleQueryChange = useCallback(
    (e) => {
      setQuery(e.target.value);
    },
    [setQuery]
  );

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      setQuery("")
      onSearch();
    },
    [onSearch]
  );

  const handleVoiceInput = useCallback(() => {
    setIsListening((prev) => !prev);
  }, []);

  return (
    <div className="bg-white/80 backdrop-blur-md border-t border-gray-200 p-2 shadow-lg">
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="flex space-x-2">
          <div className="flex-1 relative">
            <textarea
              value={query}
              onChange={handleQueryChange}
              placeholder="Ask questions about your data..."
              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none 
             focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-y no-scrollbar"
              style={{
                minHeight: "3rem",
                maxHeight: "12rem", // Allow manual resize but limit max height
              }}
              rows={1}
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
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-4 transition-all duration-200 h-12 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}

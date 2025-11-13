// Components/SmartQueryTab.jsx
import React, { useState, useMemo, useCallback } from "react";
import SearchBar from "./SearchBar";
import ChatResultTable from "./ChatResultTable";

const SmartQueryTab = ({ isSidebarCollapsed, file_id }) => {
  const [chats, setChats] = useState([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const searchBarStyle = useMemo(
    () => ({
      left: isSidebarCollapsed ? "64px" : "20%",
      width: isSidebarCollapsed ? "calc(100% - 64px)" : "80%",
    }),
    [isSidebarCollapsed]
  );

  // Demo data for different query types
  const demoResponses = {
    "revenue by region": {
      query_result: [
        { Region: "Sub-Saharan Africa", Revenue: 242216245.33 },
        { Region: "Europe", Revenue: 212871635.61 },
        { Region: "Asia", Revenue: 189353317.42 },
        { Region: "Middle East and North Africa", Revenue: 147954597.7 },
        { Region: "Central America and the Caribbean", Revenue: 117494957.7 },
        { Region: "Australia and Oceania", Revenue: 79650612.32 },
        { Region: "North America", Revenue: 25716763.57 },
      ],
    },
    "top 10 countries with highest revenue ": {
      query_result: [
        { Country: "Montenegro", Revenue: 11360880.24 },
        { Country: "Senegal", Revenue: 11206818.99 },
        { Country: "Swaziland", Revenue: 10385797.41 },
        { Country: "Greece", Revenue: 10375418.17 },
        { Country: "Libya", Revenue: 10240795.56 },
        { Country: "Chad", Revenue: 10024810.55 },
        { Country: "USA", Revenue: 9988380.42 },
        { Country: "Sudan", Revenue: 9242097.42 },
        { Country: "Ukraine", Revenue: 9114434.16 },
        { Country: "Estonia", Revenue: 9085227.93 },
      ],
    },
    "products performance": {
      query_result: [
        { Product: "Laptop", Units_Sold: 1500, Revenue: 750000 },
        { Product: "Phone", Units_Sold: 3000, Revenue: 900000 },
        { Product: "Tablet", Units_Sold: 800, Revenue: 240000 },
      ],
    },
  };

  const isGreeting = (query) => {
    const greetings = [
      "hello",
      "hi",
      "hey",
      "good morning",
      "good afternoon",
      "how are you",
    ];
    return greetings.some((greeting) => query.toLowerCase().includes(greeting));
  };

  const handleSearch = useCallback(async (searchQuery) => {
    if (!searchQuery?.trim()) return;

    setIsLoading(true);

    // Add user message immediately
    const userMessage = {
      id: Date.now().toString(),
      type: "user",
      content: searchQuery.trim(),
      timestamp: new Date().toISOString(),
    };

    setChats((prev) => [...prev, userMessage]);
    setQuery("");

    // Simulate API delay
    setTimeout(() => {
      let response;

      if (isGreeting(searchQuery)) {
        // Error response for greetings
        response = {
          id: (Date.now() + 1).toString(),
          type: "error",
          content:
            "I am unable to understand your request. Please specify what data you're looking for.",
          timestamp: new Date().toISOString(),
        };
      } else {
        // Find matching demo response or use default
        const queryLower = searchQuery.toLowerCase();
        const matchedKey = Object.keys(demoResponses).find((key) =>
          queryLower.includes(key)
        );

        const resultData = matchedKey
          ? demoResponses[matchedKey]
          : demoResponses["sales by region"];

        response = {
          id: (Date.now() + 1).toString(),
          type: "data",
          content: searchQuery.trim(),
          query_result: resultData.query_result,
          timestamp: new Date().toISOString(),
        };
      }

      setChats((prev) => [...prev, response]);
      setIsLoading(false);
    }, 4000);
  }, []);

  const handleSaveChart = (chatId, chartData) => {
    // Save to localStorage
    const savedCharts = JSON.parse(localStorage.getItem("savedCharts") || "[]");
    const newChart = {
      id: `saved-${Date.now()}`,
      originalChatId: chatId,
      ...chartData,
      savedAt: new Date().toISOString(),
    };

    localStorage.setItem(
      "savedCharts",
      JSON.stringify([...savedCharts, newChart])
    );

    // Only remove the chart, not the entire chat
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? { ...chat, chartConfig: null } // Remove only the chart config
          : chat
      )
    );
  };

  return (
    <div className="tab-content bg-gray-50 pb-20 pt-10">
      <div className="flex-1 overflow-y-auto space-y-4 bg-gray-50 min-h-[500px]">
        {chats.length === 0 && (
          <div className="flex items-center justify-center h-64 text-gray-500">
            <div className="text-center">
              <p className="text-xl font-semibold">No chat history yet</p>
              <p className="text-lg">
                Ask a question about your data to get started
              </p>
            </div>
          </div>
        )}

        {chats.map((chat) => (
          <div key={chat.id} className="chat-container bg-gray-50">
            {/* User Message */}
            {chat.type === "user" && (
              <div className="chat chat-end mb-4 mr-20">
                <div className="chat-bubble bg-blue-500 text-white">
                  {chat.content}
                </div>
              </div>
            )}

            {/* Error Message */}
            {chat.type === "error" && (
              <div className="chat chat-start mb-4">
                <div className="chat-bubble bg-gray-100 text-black">
                  <div className="flex items-center gap-2">
                    <span>⚠️</span>
                    <span>{chat.content}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Data Response */}
            {chat.type === "data" && (
              <ChatResultTable
                chat={chat}
                onSaveChart={(chartData) => handleSaveChart(chat.id, chartData)}
              />
            )}
          </div>
        ))}
      </div>

      <div
        className="fixed bottom-0 z-10 transition-all duration-300"
        style={searchBarStyle}
      >
        <SearchBar
          query={query}
          setQuery={setQuery}
          onSearch={() => handleSearch(query)}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};

export default SmartQueryTab;

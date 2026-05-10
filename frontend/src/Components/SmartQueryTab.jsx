// Components/SmartQueryTab.jsx
import React, { useState, useEffect, useMemo, useCallback } from "react";
import SearchBar from "./SearchBar";
import ChatResultTable from "./ChatResultTable";
import axios from "axios";
import { getToken } from "../utils/storage";

const SmartQueryTab = ({ isSidebarCollapsed, file_id, user_id }) => {
  const [chats, setChats] = useState([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Dynamically adjust search bar width when sidebar is toggled
  const searchBarStyle = useMemo(
    () => ({
      left: isSidebarCollapsed ? "64px" : "20%",
      width: isSidebarCollapsed ? "calc(100% - 64px)" : "80%",
    }),
    [isSidebarCollapsed]
  );

  // ✅ Fetch chat history when component loads
  useEffect(() => {
    const fetchChats = async () => {
      try {
        const token = getToken();
        const res = await axios.post(
          `http://localhost:8000/fetch`,
          {
            user_id: user_id,
            file_id: file_id,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log(res);

        const chatList = res.data?.detail?.data || [];

        const formattedChats = chatList.map((c) => ({
          id: c.chat_id,
          type: typeof c.query_response === "string" ? "error" : "data",
          content: c.user_query,
          query_result:
            typeof c.query_response === "string"
              ? c.query_response
              : c.query_response,
          timestamp: c.created_at,
        }));

        setChats(formattedChats);
      } catch (err) {
        console.error("Failed to fetch chats:", err);
      }
    };

    if (file_id && user_id) fetchChats();
  }, [file_id, user_id]);

  // ✅ Handle new user query
  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;

    setIsLoading(true);

    const userMessage = {
      id: Date.now().toString(),
      type: "user",
      content: query.trim(),
      timestamp: new Date().toISOString(),
    };

    setChats((prev) => [...prev, userMessage]);
    setQuery("");

    try {
      // 🚀 Call your chat API
      const token = getToken();
      const res = await axios.post(
        `http://localhost:8000/query/ask`,
        {
          file_id: file_id,
          query: query.trim(),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const apiResponse = res.data?.detail;
      let responseChat;

      if (apiResponse?.status === 200) {
        const responseData = apiResponse.data;

        responseChat = {
          id: Date.now().toString(),
          type: "data",
          content: query.trim(),
          query_result: responseData,
          timestamp: new Date().toISOString(),
        };
      } else {
        responseChat = {
          id: Date.now().toString(),
          type: "error",
          content: query.trim(),
          query_result:
            apiResponse?.data ||
            "An unexpected error occurred. Please try again later.",
          timestamp: new Date().toISOString(),
        };
      }
      setChats((prev) => prev.slice(0, -1));
      setChats((prev) => [...prev, responseChat]);
    } catch (error) {
      console.error("Chat API Error:", error);
      const errorChat = {
        id: Date.now().toString(),
        type: "error",
        content:
          error.response?.data?.detail?.msg ||
          "Failed to fetch response. Please try again later.",
        timestamp: new Date().toISOString(),
      };
      setChats((prev) => [...prev, errorChat]);
    } finally {
      setIsLoading(false);
    }
  }, [query, file_id, user_id]);

  // ✅ Handle saving a generated chart
  const handleSaveChart = (chatId, chartData, content) => {
    const storage = JSON.parse(localStorage.getItem("savedCharts") || "{}");

    const newChart = {
      id: `saved-${Date.now()}`,
      originalChatId: chatId,
      ...chartData,
      savedAt: new Date().toISOString(),
    };

    // If fileId does not exist → create an array
    if (!storage[file_id]) {
      storage[file_id] = [];
    }

    // Push chart inside that file group
    storage[file_id].push(newChart);

    // Save back
    localStorage.setItem("savedCharts", JSON.stringify(storage));

    // remove chart config from that chat after saving
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId ? { ...chat, chartConfig: null } : chat
      )
    );
  };

  return (
    <div className="tab-content bg-gray-50 pb-20 pt-10">
      {/* Chat History */}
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
            {/* 🧑‍💼 User Message */}

            <div className="chat chat-end mb-4 mr-20">
              <div className="chat-bubble bg-blue-500 text-white">
                {chat.content}
              </div>
            </div>

            {/* ⚠️ Error Message */}
            {chat.type === "error" && (
              <div className="chat chat-start mb-4">
                <div className="chat-bubble bg-white text-black">
                  <div className="flex items-center gap-2">
                    <span>⚠️</span>
                    <span>{chat.query_result}</span>
                  </div>
                </div>
              </div>
            )}

            {/* 📊 Data Response */}
            {chat.type === "data" && (
              <div className="chat chat-start mb-4">
                <div className="chat-bubble bg-gray-50 text-black w-full">
                  <ChatResultTable
                    chat={{
                      id: chat.id,
                      type: "data",
                      query_result: chat.query_result,
                      content: chat.content,
                    }}
                    onSaveChart={(chartData) =>
                      handleSaveChart(chat.id, chartData, chat.content)
                    }
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Search Bar at bottom */}
      <div
        className="fixed bottom-0 z-10 transition-all duration-300"
        style={searchBarStyle}
      >
        <SearchBar
          query={query}
          setQuery={setQuery}
          onSearch={handleSearch}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};

export default SmartQueryTab;

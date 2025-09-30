import React, { useMemo, useEffect, useState, useCallback } from "react";
import { MaterialReactTable } from "material-react-table";
import { getToken } from "../../utils/storage";
import { useParams } from "react-router";
import axios from "axios";
import { useOutletContext } from "react-router";
import ChartDashboard from "../../Components/ChartDashboard";
import SearchBar from "../../Components/SearchBar";

const DataFileViewer = () => {
  const { isSidebarCollapsed } = useOutletContext();
  const { file_id } = useParams();

  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [query, setQuery] = useState("");
  const [chats, setChats] = useState([
    {
      id: "1",
      user_query: "Show me sales by region",
      query_result: [
        { Region: "North America", Sales: 12000 },
        { Region: "Europe", Sales: 15000 },
        { Region: "Asia", Sales: 18000 },
      ],
    },
    {
      id: "2",
      user_query: "Get top 3 countries by revenue",
      query_result: [
        { Country: "USA", Revenue: 45000 },
        { Country: "Germany", Revenue: 38000 },
        { Country: "Japan", Revenue: 36000 },
      ],
    },
  ]);

  // Memoized data fetch
  const fetchData = useCallback(async () => {
    try {
      const token = getToken();
      const res = await axios.get(
        `http://localhost:8000/data/files/${file_id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const rows = res.data.detail?.data || [];
      setData(rows);

      if (rows.length > 0) {
        const newColumns = Object.keys(rows[0]).map((key) => ({
          accessorKey: key,
          header: key.charAt(0).toUpperCase() + key.slice(1),
          size: 150, // Fixed size for better performance
        }));
        setColumns(newColumns);
      }
    } catch (error) {
      console.error("Error fetching file data:", error);
    }
  }, [file_id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Debounced search handler
  const handleSearch = useCallback(async () => {
    if (!query?.trim()) return;

    try {
      const token = getToken();
      const res = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/query/ask`,
        { file_id, query: query.trim() },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log(res.data);
    } catch (error) {
      console.error("Error performing search:", error);
    }
  }, [query, file_id]);

  // Memoized components and data
  const memoColumns = useMemo(() => columns, [columns]);
  const memoData = useMemo(() => data, [data]);

  // Memoized table configuration
  const tableConfig = useMemo(
    () => ({
      enableFullScreenToggle: true, // Disable features that cause re-renders
      enableDensityToggle: false,
      enableColumnFilters: true,
      enableGlobalFilter: true,
      enablePagination: true,
      enableStickyHeader: true,
      enableRowVirtualization: true, // Enable virtualization for large datasets
      muiTopToolbarProps: {
        sx: {
          "& .MuiBox-root": {
            justifyContent: "flex-start !important",
          },
        },
      },
    }),
    []
  );

  const searchBarStyle = useMemo(
    () => ({
      left: isSidebarCollapsed ? "64px" : "20%",
      width: isSidebarCollapsed ? "calc(100% - 64px)" : "80%",
    }),
    [isSidebarCollapsed]
  );

  // Memoized chat result tables
  const ChatResultTable = React.memo(({ chat }) => {
    const chatColumns = useMemo(
      () =>
        chat.query_result.length > 0
          ? Object.keys(chat.query_result[0]).map((key) => ({
              header: key,
              accessorKey: key,
              size: 150,
            }))
          : [],
      [chat.query_result]
    );

    return (
      <div className="chat chat-start w-full">
        <div className="chat-bubble bg-gray-50 w-full p-0">
          <MaterialReactTable
            columns={chatColumns}
            data={chat.query_result}
            {...tableConfig}
          />
        </div>
      </div>
    );
  });

  return (
    <div className="tabs tabs-border">
      {/* Data Table Tab */}
      <input
        type="radio"
        name="my_tabs_3"
        className="tab"
        aria-label="Data Table"
        defaultChecked
      />
      <div className="tab-content">
        <div className="flex flex-col">
          <MaterialReactTable
            columns={memoColumns}
            data={memoData}
            {...tableConfig}
          />
        </div>
      </div>

      {/* Smart Query Tab */}
      <input
        type="radio"
        name="my_tabs_3"
        className="tab"
        aria-label="Smart Query"
      />
      <div className="tab-content bg-gray-50 pb-20">
        {" "}
        {/* Added padding for search bar */}
        <div className="flex-1 overflow-y-auto space-y-4">
          {chats.map((chat) => (
            <div key={chat.id} className="chat-container">
              <div className="chat chat-end">
                <div className="chat-bubble bg-blue-500 text-white">
                  {chat.user_query}
                </div>
              </div>
              <ChatResultTable chat={chat} />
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
            onSearch={handleSearch}
          />
        </div>
      </div>

      {/* Visualize Data Tab */}
      <input
        type="radio"
        name="my_tabs_3"
        className="tab"
        aria-label="Visualize Data"
      />
      <div className="tab-content pb-20">
        {" "}
        {/* Added padding for search bar */}
        <ChartDashboard />
        <div
          className="fixed bottom-0 z-10 transition-all duration-300"
          style={searchBarStyle}
        >
          <SearchBar
            query={query}
            setQuery={setQuery}
            onSearch={handleSearch}
          />
        </div>
      </div>
    </div>
  );
};

export default React.memo(DataFileViewer);

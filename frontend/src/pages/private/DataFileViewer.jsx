import React, {
  useMemo,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { MaterialReactTable } from "material-react-table";
import { getToken } from "../../utils/storage";
import { useParams } from "react-router";
import axios from "axios";
import { useOutletContext } from "react-router";
import ChartDashboard from "../../Components/ChartDashboard";
import SearchBar from "../../Components/SearchBar";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { unparse } from "papaparse";
import * as XLSX from "xlsx";
import { Download, BarChart3, X } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid, 
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

const DataFileViewer = () => {
  const { isSidebarCollapsed } = useOutletContext();
  const { file_id } = useParams();

  // State to track which dropdown is open (by chat ID)
  const [openDropdown, setOpenDropdown] = useState(null);
  // State for visualization dialog
  const [visualizeDialog, setVisualizeDialog] = useState(null);
  // State to store charts for each chat
  const [chatCharts, setChatCharts] = useState({});

  const toggleDropdown = (chatId) => {
    setOpenDropdown(openDropdown === chatId ? null : chatId);
  };

  const closeDropdown = () => {
    setOpenDropdown(null);
  };

  // Visualization state
  const [visualizationConfig, setVisualizationConfig] = useState({
    xAxis: "",
    yAxis: "",
    chartType: "bar",
  });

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
          size: 150,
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
      enableFullScreenToggle: true,
      enableDensityToggle: false,
      enableColumnFilters: true,
      enableGlobalFilter: true,
      enablePagination: true,
      enableStickyHeader: true,
      enableRowVirtualization: true,
      muiTopToolbarProps: {
        sx: {
          "& .MuiBox-root": {
            justifyContent: "flex-start !important",
            overflow: "visible !important",
          },
          overflow: "visible !important",
          zIndex: 50,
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

  // Export handlers
  const handleExportCSV = (table, chatId) => {
    const filteredRows = table
      .getFilteredRowModel()
      .rows.map((row) => row.original);
    const csv = unparse(filteredRows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "table-data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    closeDropdown();
  };

  const handleExportPDF = (table, chatId) => {
    const doc = new jsPDF();
    const filteredRows = table
      .getFilteredRowModel()
      .rows.map((row) => row.original);

    autoTable(doc, {
      head: [table.options.columns.map((col) => col.header)],
      body: filteredRows.map((row) =>
        table.options.columns.map((col) => row[col.accessorKey])
      ),
    });

    doc.save("table-data.pdf");
    closeDropdown();
  };

  const handleExportXLSX = (table, chatId) => {
    const filteredRows = table
      .getFilteredRowModel()
      .rows.map((row) => row.original);
    const headers = table.options.columns.map((col) => col.header);

    const dataWithHeaders = [
      headers,
      ...filteredRows.map((row) =>
        table.options.columns.map((col) => row[col.accessorKey])
      ),
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(dataWithHeaders);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

    XLSX.writeFile(workbook, "table-data.xlsx");
    closeDropdown();
  };

  // Visualization functions
  const handleVisualizeClick = (chatId, columns) => {
    setVisualizeDialog(chatId);
    // Reset visualization config
    setVisualizationConfig({
      xAxis: "",
      yAxis: "",
      chartType: "bar",
    });
  };

  const handleGenerateChart = (chatId, data) => {
    if (!visualizationConfig.xAxis || !visualizationConfig.yAxis) {
      alert("Please select both X and Y axes");
      return;
    }

    const chartData = {
      config: { ...visualizationConfig },
      data: data,
      timestamp: new Date().toISOString(),
    };

    setChatCharts((prev) => ({
      ...prev,
      [chatId]: chartData,
    }));

    setVisualizeDialog(null);
    setVisualizationConfig({
      xAxis: "",
      yAxis: "",
      chartType: "bar",
    });
  };

  // Function to convert SVG to canvas and download as JPEG
  const handleExportChart = async (chatId) => {
    const chartContainer = document.getElementById(`chart-container-${chatId}`);
    if (!chartContainer) return;

    const svgElement = chartContainer.querySelector("svg");
    if (!svgElement) return;

    try {
      // Get the actual rendered dimensions
      const svgRect = svgElement.getBoundingClientRect();
      const width = svgRect.width;
      const height = svgRect.height;

      // Create canvas with proper dimensions
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      // Set canvas dimensions to match SVG (with higher DPI for better quality)
      const scale = 3; // Increase for higher quality
      canvas.width = width * scale;
      canvas.height = height * scale;
      context.scale(scale, scale);

      // Set white background
      context.fillStyle = "white";
      context.fillRect(0, 0, width, height);

      // Convert SVG to data URL
      const svgString = new XMLSerializer().serializeToString(svgElement);
      const svgBlob = new Blob([svgString], {
        type: "image/svg+xml;charset=utf-8",
      });
      const url = URL.createObjectURL(svgBlob);

      await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = function () {
          try {
            // Draw SVG on canvas
            context.drawImage(img, 0, 0, width, height);
            URL.revokeObjectURL(url);
            resolve();
          } catch (error) {
            reject(error);
          }
        };
        img.onerror = reject;
        img.src = url;
      });

      // Convert to JPEG and download
      const jpegUrl = canvas.toDataURL("image/jpeg", 1.0); // Highest quality
      const link = document.createElement("a");
      link.download = `chart-${chatId}-${new Date().getTime()}.jpg`;
      link.href = jpegUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error exporting chart:", error);
      // Fallback: use html2canvas
      try {
        const html2canvas = (await import("html2canvas")).default;
        const canvas = await html2canvas(chartContainer, {
          scale: 2, // Higher scale for better quality
          backgroundColor: "#ffffff",
          useCORS: true,
          allowTaint: true,
        });

        const link = document.createElement("a");
        link.download = `chart-${chatId}-${new Date().getTime()}.jpg`;
        link.href = canvas.toDataURL("image/jpeg", 1.0);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (fallbackError) {
        console.error("Fallback export also failed:", fallbackError);
        alert("Failed to export chart. Please try again.");
      }
    }
  };

  // Render chart based on configuration
  const renderChart = (chartData, chatId) => {
    if (!chartData) return null;

    const { config, data } = chartData;
    const { xAxis, yAxis, chartType } = config;

    const chartDataFormatted = data.map((item) => ({
      name: item[xAxis],
      value: parseFloat(item[yAxis]) || 0,
    }));

    const colors = ["#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#8dd1e1"];

    const chartComponents = {
      bar: (
        <BarChart data={chartDataFormatted}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="value" fill="#8884d8" name={yAxis} />
        </BarChart>
      ),
      line: (
        <LineChart data={chartDataFormatted}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="value" stroke="#8884d8" name={yAxis} />
        </LineChart>
      ),
      pie: (
        <PieChart>
          <Pie
            data={chartDataFormatted}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value }) => `${name}: ${value}`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {chartDataFormatted.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={colors[index % colors.length]}
              />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      ),
    };

    return (
      <div className="mt-4 p-4 border border-gray-300 rounded-lg bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Chart Visualization</h3>
          <button
            onClick={() => handleExportChart(chatId)}
            className="btn bg-blue-500 text-white "
          >
            Export
          </button>
        </div>
        <div id={`chart-container-${chatId}`}>
          <ResponsiveContainer width="100%" height={300}>
            {chartComponents[chartType]}
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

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

    const isDropdownOpen = openDropdown === chat.id;
    const availableColumns =
      chat.query_result.length > 0 ? Object.keys(chat.query_result[0]) : [];

    return (
      <div className="chat chat-start w-full">
        <div className="chat-bubble w-full p-0">
          <MaterialReactTable
            columns={chatColumns}
            data={chat.query_result}
            {...tableConfig}
            renderTopToolbarCustomActions={({ table }) => (
              <div className="flex items-center gap-2">
                {/* MRT built-in toolbar buttons */}
                {table.options.renderToolbarInternalActions?.({ table })}

                {/* Visualize button */}
                <button
                  onClick={() =>
                    handleVisualizeClick(chat.id, availableColumns)
                  }
                  className="btn btn-sm btn-ghost flex items-center gap-2"
                  title="Visualize Data"
                >
                  <BarChart3 size={18} />
                  <span>Visualize</span>
                </button>

                {/* Download button with dropdown */}
                <div className="dropdown dropdown-end">
                  <button
                    onClick={() => toggleDropdown(chat.id)}
                    className="btn btn-sm btn-ghost flex items-center gap-2"
                  >
                    <Download size={18} />
                    <span>Download</span>
                  </button>

                  {isDropdownOpen && (
                    <ul className="dropdown-content menu menu-sm p-2 shadow bg-base-100 rounded-box w-32 z-50">
                      <li>
                        <button onClick={() => handleExportCSV(table, chat.id)}>
                          Export CSV
                        </button>
                      </li>
                      <li>
                        <button onClick={() => handleExportPDF(table, chat.id)}>
                          Export PDF
                        </button>
                      </li>
                      <li>
                        <button
                          onClick={() => handleExportXLSX(table, chat.id)}
                        >
                          Export XLSX
                        </button>
                      </li>
                    </ul>
                  )}
                </div>
              </div>
            )}
          />

          {/* Render chart if exists */}
          {chatCharts[chat.id] && renderChart(chatCharts[chat.id], chat.id)}
        </div>

        {/* DaisyUI Modal for Visualization */}
        <dialog
          className={`modal ${visualizeDialog === chat.id ? "modal-open" : ""}`}
        >
          <div className="modal-box">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Create Chart Visualization</h3>
              <button
                onClick={() => setVisualizeDialog(null)}
                className="btn btn-sm btn-circle btn-ghost"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">X-Axis (Category)</span>
                </label>
                <select
                  className="select select-bordered w-full"
                  value={visualizationConfig.xAxis}
                  onChange={(e) =>
                    setVisualizationConfig((prev) => ({
                      ...prev,
                      xAxis: e.target.value,
                    }))
                  }
                >
                  <option value="">Select X-Axis</option>
                  {availableColumns.map((column) => (
                    <option key={column} value={column}>
                      {column}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Y-Axis (Value)</span>
                </label>
                <select
                  className="select select-bordered w-full"
                  value={visualizationConfig.yAxis}
                  onChange={(e) =>
                    setVisualizationConfig((prev) => ({
                      ...prev,
                      yAxis: e.target.value,
                    }))
                  }
                >
                  <option value="">Select Y-Axis</option>
                  {availableColumns.map((column) => (
                    <option key={column} value={column}>
                      {column}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Chart Type</span>
                </label>
                <select
                  className="select select-bordered w-full"
                  value={visualizationConfig.chartType}
                  onChange={(e) =>
                    setVisualizationConfig((prev) => ({
                      ...prev,
                      chartType: e.target.value,
                    }))
                  }
                >
                  <option value="bar">Bar Chart</option>
                  <option value="line">Line Chart</option>
                  <option value="pie">Pie Chart</option>
                </select>
              </div>
            </div>

            <div className="modal-action">
              <button
                onClick={() => setVisualizeDialog(null)}
                className="btn btn-ghost"
              >
                Cancel
              </button>
              <button
                onClick={() => handleGenerateChart(chat.id, chat.query_result)}
                className="btn btn-primary"
                disabled={
                  !visualizationConfig.xAxis || !visualizationConfig.yAxis
                }
              >
                Generate Chart
              </button>
            </div>
          </div>

          {/* Modal backdrop */}
          <form method="dialog" className="modal-backdrop">
            <button onClick={() => setVisualizeDialog(null)}>close</button>
          </form>
        </dialog>
      </div>
    );
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".dropdown")) {
        closeDropdown();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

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
      <div className="tab-content bg-gray-50">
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
      <div className="tab-content bg-gray-50 pb-20 pt-10">
        <div className="flex-1 overflow-y-auto space-y-4 bg-gray-50">
          {chats.map((chat) => (
            <div key={chat.id} className="chat-container bg-gray-50">
              <div className="chat chat-end mb-5 mr-10">
                <div className="p-2 border-1 rounded-md bg-blue-500 text-white">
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
        <ChartDashboard />
      </div>
    </div>
  );
};

export default React.memo(DataFileViewer);

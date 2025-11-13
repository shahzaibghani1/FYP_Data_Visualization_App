// Components/ChatResultTable.jsx
import React, { useMemo, useState } from "react";
import { MaterialReactTable } from "material-react-table";
import { Download, BarChart3, X, Save } from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { unparse } from "papaparse";
import * as XLSX from "xlsx";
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
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
} from "recharts";

const ChatResultTable = ({ chat, onSaveChart }) => {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [visualizeDialog, setVisualizeDialog] = useState(null);
  const [chartConfig, setChartConfig] = useState(chat.chartConfig || null);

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

  const availableColumns =
    chat.query_result.length > 0 ? Object.keys(chat.query_result[0]) : [];

  // Enhanced chart types
  const chartTypes = [
    { value: "bar", label: "Bar Chart", icon: "📊" },
    { value: "line", label: "Line Chart", icon: "📈" },
    { value: "pie", label: "Pie Chart", icon: "🥧" },
    { value: "area", label: "Area Chart", icon: "🔷" },
    { value: "scatter", label: "Scatter Plot", icon: "⚫" },
  ];

  // Download functions for table data
  const handleExportCSV = () => {
    const csv = unparse(chat.query_result);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "table-data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setOpenDropdown(false);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();

    autoTable(doc, {
      head: [chatColumns.map((col) => col.header)],
      body: chat.query_result.map((row) =>
        chatColumns.map((col) => row[col.accessorKey])
      ),
    });

    doc.save("table-data.pdf");
    setOpenDropdown(false);
  };

  const handleExportXLSX = () => {
    const headers = chatColumns.map((col) => col.header);

    const dataWithHeaders = [
      headers,
      ...chat.query_result.map((row) =>
        chatColumns.map((col) => row[col.accessorKey])
      ),
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(dataWithHeaders);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

    XLSX.writeFile(workbook, "table-data.xlsx");
    setOpenDropdown(false);
  };

  const handleGenerateChart = (config) => {
    const newConfig = {
      xAxis: config.xAxis || availableColumns[0],
      yAxis: config.yAxis || availableColumns[1],
      chartType: config.chartType,
      color: config.color || "#8884d8",
    };
    setChartConfig(newConfig);
    setVisualizeDialog(false);
  };

  const handleSaveChart = () => {
    if (chartConfig && onSaveChart) {
      onSaveChart({
        config: chartConfig,
        data: chat.query_result,
        title: `Chart from: ${chat.content}`,
        originalQuery: chat.content,
      });
      setChartConfig(null);
    }
  };

  // Fixed chart download function using html2canvas
  const handleExportChart = async () => {
    const chartContainer = document.getElementById(
      `chart-container-${chat.id}`
    );
    if (!chartContainer) return;

    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(chartContainer, {
        scale: 3, // High quality
        backgroundColor: "#ffffff",
        useCORS: true,
        allowTaint: true,
        logging: false,
        width: chartContainer.scrollWidth,
        height: chartContainer.scrollHeight,
      });

      const link = document.createElement("a");
      link.download = `chart-${chat.id}-${new Date().getTime()}.jpg`;
      link.href = canvas.toDataURL("image/jpeg", 1.0);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error exporting chart:", error);
      alert("Failed to export chart. Please try again.");
    }
  };

  const renderChart = () => {
    if (!chartConfig) return null;

    const { xAxis, yAxis, chartType, color = "#8884d8" } = chartConfig;
    const chartData = chat.query_result.map((item) => ({
      name: item[xAxis],
      value: parseFloat(item[yAxis]) || 0,
    }));

    const colors = [
      "#FF6B6B",
      "#4ECDC4",
      "#45B7D1",
      "#96CEB4",
      "#FFEAA7",
      "#DDA0DD",
      "#98D8C8",
      "#F7DC6F",
      "#BB8FCE",
      "#85C1E9",
    ];

    const chartComponents = {
      bar: (
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="value" fill={color} name={yAxis} />
        </BarChart>
      ),
      line: (
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="value" stroke={color} name={yAxis} />
        </LineChart>
      ),
      pie: (
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value }) => `${name}: ${value}`}
            outerRadius={80}
            fill={color}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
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
      area: (
        <AreaChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            fill={color}
            name={yAxis}
          />
        </AreaChart>
      ),
      scatter: (
        <ScatterChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Scatter dataKey="value" fill={color} name={yAxis} />
        </ScatterChart>
      ),
    };

    return (
      <div className="mt-4 p-4 border border-gray-300 rounded-lg bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">📊 Chart Visualization</h3>
          <div className="flex gap-2">
            <button
              onClick={handleExportChart}
              className="btn btn-sm flex items-center gap-2 bg-blue-500 text-white"
            >
              <Download size={16} />
              Export
            </button>
            <button
              onClick={handleSaveChart}
              className="btn btn-sm flex items-center gap-2 bg-blue-500 text-white"
            >
              <Save size={16} />
              Save
            </button>
            <button
              onClick={() => setChartConfig(null)}
              className="btn btn-sm"
            >
              Remove
            </button>
          </div>
        </div>
        <div id={`chart-container-${chat.id}`} className="w-full">
          <ResponsiveContainer width="100%" height={300}>
            {chartComponents[chartType]}
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  return (
    <div className="chat chat-start w-full">
      <div className="chat-bubble w-full p-0 bg-white">
        <MaterialReactTable
          columns={chatColumns}
          data={chat.query_result}
          {...tableConfig}
          renderTopToolbarCustomActions={({ table }) => (
            <div className="flex items-center gap-2">
              {/* Visualize button */}
              <button
                onClick={() => setVisualizeDialog(true)}
                className="btn btn-sm flex items-center gap-2 mt-1 bg-blue-500 text-white"
              >
                <BarChart3 size={18} />
                <span>Visualize</span>
              </button>

              {/* Download button with dropdown */}
              <div className="dropdown dropdown-end">
                <button
                  onClick={() => setOpenDropdown(!openDropdown)}
                  className="btn btn-sm btn-ghost flex items-center gap-2 mt-1 hover:bg-gray-100"
                >
                  <Download size={18} />
                  <span>Download</span>
                </button>
                {openDropdown && (
                  <ul className="dropdown-content menu menu-sm p-2 shadow bg-base-100 rounded-box w-32 z-50">
                    <li>
                      <button onClick={handleExportCSV}>Export CSV</button>
                    </li>
                    <li>
                      <button onClick={handleExportPDF}>Export PDF</button>
                    </li>
                    <li>
                      <button onClick={handleExportXLSX}>Export XLSX</button>
                    </li>
                  </ul>
                )}
              </div>
            </div>
          )}
        />

        {/* Chart Display */}
        {renderChart()}
      </div>

      {/* Visualization Modal */}
      <dialog className={`modal ${visualizeDialog ? "modal-open" : ""}`}>
        <div className="modal-box w-11/12 max-w-2xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg">Create Chart Visualization</h3>
            <button
              onClick={() => setVisualizeDialog(false)}
              className="btn btn-sm btn-circle btn-ghost"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">X-Axis (Category)</span>
              </label>
              <select
                className="select select-bordered w-full"
                defaultValue={availableColumns[0]}
                onChange={(e) =>
                  setChartConfig((prev) => ({ ...prev, xAxis: e.target.value }))
                }
              >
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
                defaultValue={availableColumns[1]}
                onChange={(e) =>
                  setChartConfig((prev) => ({ ...prev, yAxis: e.target.value }))
                }
              >
                {availableColumns.map((column) => (
                  <option key={column} value={column}>
                    {column}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-control col-span-2">
              <label className="label">
                <span className="label-text">Chart Type</span>
              </label>
              <div className="grid grid-cols-5 gap-2">
                {chartTypes.map((type) => (
                  <button
                    key={type.value}
                    className="btn btn-outline flex flex-col h-20"
                    onClick={() =>
                      handleGenerateChart({
                        chartType: type.value,
                        color: "#8884d8",
                      })
                    }
                  >
                    <span className="text-2xl">{type.icon}</span>
                    <span className="text-xs">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button onClick={() => setVisualizeDialog(false)}>close</button>
        </form>
      </dialog>
    </div>
  );
};

export default ChatResultTable;

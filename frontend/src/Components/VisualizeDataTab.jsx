// Components/VisualizeDataTab.jsx
import React, { useState, useEffect } from "react";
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
} from "recharts";
import { useParams } from "react-router";

const VisualizeDataTab = () => {
  const [savedCharts, setSavedCharts] = useState([]);
  const { file_id } = useParams();
  console.log(file_id);

  // Load saved charts and listen for storage changes
  useEffect(() => {
    const loadCharts = () => {
      const storage = JSON.parse(localStorage.getItem("savedCharts") || "{}");

      // Load only charts belonging to the fileId
      setSavedCharts(storage[file_id] || []);
    };

    loadCharts();

    const handleStorageChange = () => loadCharts();

    window.addEventListener("storage", handleStorageChange);
    const interval = setInterval(loadCharts, 2000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, [file_id]);

  const handleExportChart = async (chartId) => {
    const chartContainer = document.getElementById(`saved-chart-${chartId}`);
    if (!chartContainer) return;

    try {
      // Find the SVG element
      const svgElement = chartContainer.querySelector("svg");
      if (!svgElement) {
        throw new Error("SVG element not found");
      }

      // Serialize SVG
      const svgString = new XMLSerializer().serializeToString(svgElement);

      // Create canvas
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      // Set canvas size
      const svgRect = svgElement.getBoundingClientRect();
      canvas.width = svgRect.width * 2;
      canvas.height = svgRect.height * 2;

      // Create image from SVG
      const svgBlob = new Blob([svgString], {
        type: "image/svg+xml;charset=utf-8",
      });
      const url = URL.createObjectURL(svgBlob);

      const img = new Image();

      await new Promise((resolve, reject) => {
        img.onload = () => {
          // Draw on canvas
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          URL.revokeObjectURL(url);
          resolve();
        };

        img.onerror = reject;
        img.src = url;
      });

      // Download
      const link = document.createElement("a");
      link.download = `chart-${chartId}-${new Date().getTime()}.jpg`;
      link.href = canvas.toDataURL("image/jpeg", 0.95);
      link.click();
    } catch (error) {
      console.error("SVG export failed:", error);
      // Fall back to html2canvas
      try {
        const html2canvas = (await import("html2canvas")).default;
        const canvas = await html2canvas(chartContainer, {
          scale: 2,
          backgroundColor: "#ffffff",
        });

        const link = document.createElement("a");
        link.download = `chart-${chartId}-${new Date().getTime()}.jpg`;
        link.href = canvas.toDataURL("image/jpeg", 0.95);
        link.click();
      } catch (fallbackError) {
        console.error("All export methods failed:", fallbackError);
        alert("Chart export failed. Please try again.");
      }
    }
  };

  const handleRemoveChart = (chartId) => {
    const storage = JSON.parse(localStorage.getItem("savedCharts") || "{}");

    const updatedList = (storage[file_id] || []).filter(
      (chart) => chart.id !== chartId
    );

    storage[file_id] = updatedList;

    localStorage.setItem("savedCharts", JSON.stringify(storage));
    setSavedCharts(updatedList);
  };

  const renderSavedChart = (chart) => {
    const { config, data, title, originalQuery, id } = chart;
    const chartData = data.map((item) => ({
      name: item[config.xAxis],
      value: parseFloat(item[config.yAxis]) || 0,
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
          <Bar dataKey="value" fill={config.color} name={config.yAxis} />
        </BarChart>
      ),
      line: (
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="value"
            stroke={config.color}
            name={config.yAxis}
          />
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
            fill={config.color}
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
            stroke={config.color}
            fill={config.color}
            name={config.yAxis}
          />
        </AreaChart>
      ),
      scatter: (
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="value" fill={config.color} name={config.yAxis} />
        </BarChart>
      ),
    };

    return (
      <div key={chart.id} className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h3 className="card-title">{title}</h3>
          <div id={`saved-chart-${id}`} className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              {chartComponents[config.chartType]}
            </ResponsiveContainer>
          </div>
          <div className="card-actions justify-end mt-4">
            <button
              className="btn btn-sm bg-blue-500 text-white"
              onClick={() => handleExportChart(id)}
            >
              Export
            </button>
            <button
              className="btn btn-sm"
              onClick={() => handleRemoveChart(id)}
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="tab-content p-6 bg-gray-50">
      {savedCharts.length === 0 ? (
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <div className="text-6xl mb-4">📊</div>
            <p className="text-xl font-semibold">No saved charts yet</p>
            <p className="mt-2">
              Create and save charts from the Smart Query tab to see them here
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
          {savedCharts.map(renderSavedChart)}
        </div>
      )}
    </div>
  );
};

export default VisualizeDataTab;

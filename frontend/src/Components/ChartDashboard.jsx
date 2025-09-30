import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Pie } from "react-chartjs-2";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ChartDashboard = () => {
  // Dummy data (replace with your query result JSONB later)
  const areaData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Revenue",
        data: [1200, 1900, 3000, 2500, 3200, 4000],
        fill: true,
        backgroundColor: "rgba(59,130,246,0.2)", // blue with opacity
        borderColor: "rgba(59,130,246,1)", // blue
        tension: 0.3,
      },
    ],
  };

  const pieData = {
    labels: ["Cosmetics", "Vegetables", "Clothes", "Snacks"],
    datasets: [
      {
        label: "Sales Distribution",
        data: [35, 25, 20, 20],
        backgroundColor: [
          "rgba(59,130,246,0.7)", // blue
          "rgba(34,197,94,0.7)", // green
          "rgba(234,179,8,0.7)", // yellow
          "rgba(239,68,68,0.7)", // red
        ],
        borderColor: [
          "rgba(59,130,246,1)",
          "rgba(34,197,94,1)",
          "rgba(234,179,8,1)",
          "rgba(239,68,68,1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
      {/* Area Chart */}
      <div className="bg-white shadow rounded-xl p-4">
        <h2 className="text-lg font-semibold mb-2">Revenue Over Time</h2>
        <Line
          data={areaData}
          options={{
            responsive: true,
            plugins: {
              legend: { position: "top" },
              title: { display: false },
            },
          }}
        />
      </div>

      {/* Pie Chart */}
      <div className="bg-white shadow rounded-xl p-4">
        <h2 className="text-lg font-semibold mb-2">Sales Distribution</h2>
        <Pie
          data={pieData}
          options={{
            responsive: true,
            plugins: {
              legend: { position: "bottom" },
              title: { display: false },
            },
          }}
        />
      </div>
    </div>
  );
};

export default ChartDashboard;

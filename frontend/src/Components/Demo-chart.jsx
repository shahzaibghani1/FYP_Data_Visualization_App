import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

const demoData = [
  { month: "Jan", revenue: 45000, users: 2400, engagement: 78 },
  { month: "Feb", revenue: 52000, users: 2800, engagement: 82 },
  { month: "Mar", revenue: 48000, users: 2600, engagement: 75 },
  { month: "Apr", revenue: 61000, users: 3200, engagement: 88 },
  { month: "May", revenue: 58000, users: 3100, engagement: 85 },
  { month: "Jun", revenue: 67000, users: 3600, engagement: 92 },
  { month: "Jul", revenue: 72000, users: 3900, engagement: 89 },
  { month: "Aug", revenue: 69000, users: 3700, engagement: 91 },
  { month: "Sep", revenue: 78000, users: 4200, engagement: 94 },
  { month: "Oct", revenue: 82000, users: 4500, engagement: 96 },
  { month: "Nov", revenue: 85000, users: 4800, engagement: 98 },
  { month: "Dec", revenue: 91000, users: 5200, engagement: 95 },
];

export default function DemoChart() {
  return (
    <div className="bg-white rounded-2xl hover:shadow-lg transition-all duration-500 hover:scale-105 border-gray-100">
      <div className="bg-white rounded-xl p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Revenue & User Growth
          </h3>
          <p className="text-sm text-gray-600">Interactive dashboard preview</p>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={demoData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#6B7280" }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#6B7280" }}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
                formatter={(value, name) => [
                  name === "revenue"
                    ? `$${value.toLocaleString()}`
                    : value.toLocaleString(),
                  name === "revenue" ? "Revenue" : "Users",
                ]}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#3B82F6"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorRevenue)"
                dot={{ fill: "#3B82F6", strokeWidth: 2, r: 4 }}
                activeDot={{
                  r: 6,
                  stroke: "#3B82F6",
                  strokeWidth: 2,
                  fill: "white",
                }}
              />
              <Line
                type="monotone"
                dataKey="users"
                stroke="#10B981"
                strokeWidth={3}
                dot={{ fill: "#10B981", strokeWidth: 2, r: 4 }}
                activeDot={{
                  r: 6,
                  stroke: "#10B981",
                  strokeWidth: 2,
                  fill: "white",
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
              <span className="text-sm text-gray-600">Revenue</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <span className="text-sm text-gray-600">Users</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">YTD Growth</p>
            <p className="text-lg font-semibold text-green-600">+102%</p>
          </div>
        </div>
      </div>
    </div>
  );
}

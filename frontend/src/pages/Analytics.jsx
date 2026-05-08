import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart, Line,
  BarChart,  Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import api from "../services/api";

const PERIODS = [
  { value: "daily",   label: "Daily" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly",  label: "Yearly" },
];

const CHART_TYPES = [
  { value: "line", label: "Line" },
  { value: "bar",  label: "Bar" },
];

export default function Analytics() {
  const [data, setData]       = useState([]);
  const [period, setPeriod]   = useState("monthly");
  const [chartType, setChart] = useState("bar");
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api.get("/users/analytics", { params: { period } })
      .then(res => setData(res.data.chartData ?? []))
      .catch(() => setError("Failed to load analytics data."))
      .finally(() => setLoading(false));
  }, [period]);

  const total = data.reduce((sum, d) => sum + (d.value ?? 0), 0);
  const peak  = data.reduce((max, d) => d.value > max ? d.value : max, 0);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Analytics</h1>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded shadow p-4">
          <p className="text-sm text-gray-500">Total Registrations</p>
          <p className="text-2xl font-bold text-blue-600">{total}</p>
        </div>
        <div className="bg-white rounded shadow p-4">
          <p className="text-sm text-gray-500">Peak Period</p>
          <p className="text-2xl font-bold text-green-600">{peak}</p>
        </div>
        <div className="bg-white rounded shadow p-4">
          <p className="text-sm text-gray-500">Data Points</p>
          <p className="text-2xl font-bold text-gray-700">{data.length}</p>
        </div>
      </div>

      {/* CONTROLS */}
      <div className="bg-white rounded shadow p-5 mb-6">
        <div className="flex flex-wrap gap-4 items-center mb-5">
          {/* Period selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Period:</span>
            <div className="flex rounded border overflow-hidden">
              {PERIODS.map(p => (
                <button
                  key={p.value}
                  onClick={() => setPeriod(p.value)}
                  className={`px-3 py-1 text-sm transition-colors ${
                    period === p.value
                      ? "bg-blue-500 text-white"
                      : "bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Chart type selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Chart:</span>
            <div className="flex rounded border overflow-hidden">
              {CHART_TYPES.map(c => (
                <button
                  key={c.value}
                  onClick={() => setChart(c.value)}
                  className={`px-3 py-1 text-sm transition-colors ${
                    chartType === c.value
                      ? "bg-blue-500 text-white"
                      : "bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* CHART AREA */}
        {loading ? (
          <div className="flex items-center justify-center h-64 text-gray-400">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-200 border-t-blue-500 mr-3" />
            Loading...
          </div>
        ) : error ? (
          <p className="text-center text-red-500 py-16">{error}</p>
        ) : data.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg">No data for this period.</p>
            <p className="text-sm mt-1">Try switching to Monthly or Yearly.</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            {chartType === "bar" ? (
              <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" name="Registrations" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : (
              <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="value"
                  name="Registrations"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        )}
      </div>

      {/* DATA TABLE */}
      {!loading && !error && data.length > 0 && (
        <div className="bg-white rounded shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-blue-50">
              <tr>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Period</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Registrations</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Share</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={row.name} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="px-4 py-2 text-sm">{row.name}</td>
                  <td className="px-4 py-2 text-sm font-medium">{row.value}</td>
                  <td className="px-4 py-2 text-sm text-gray-500">
                    {total > 0 ? `${Math.round((row.value / total) * 100)}%` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

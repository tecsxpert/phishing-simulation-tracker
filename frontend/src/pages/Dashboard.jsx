import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import api from "../services/api";
import KpiCard from "../components/KpiCard";
import AIPanel from "../components/AIPanel";

const PERIODS = [
  { value: "daily",   label: "Daily" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly",  label: "Yearly" },
];

// ── Custom tooltip ────────────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-4 py-3 text-sm">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      <p className="text-blue-600 font-bold text-base">{payload[0].value} registrations</p>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats]         = useState(null);
  const [chart, setChart]         = useState([]);
  const [period, setPeriod]       = useState("daily");
  const [chartLoading, setChartLoading] = useState(false);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  useEffect(() => {
    api.get("/users/stats")
      .then(res => setStats(res.data))
      .catch(() => setError("Failed to load stats."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setChartLoading(true);
    api.get("/users/analytics", { params: { period } })
      .then(res => setChart(res.data.chartData ?? []))
      .catch(() => setChart([]))
      .finally(() => setChartLoading(false));
  }, [period]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-200 border-t-blue-500" />
    </div>
  );
  if (error) return <p className="p-6 text-red-500">{error}</p>;

  const kpis = [
    { title: "Active Users",   value: stats?.totalUsers,     icon: "👤", color: "bg-blue-500"   },
    { title: "Deleted Users",  value: stats?.deletedUsers,   icon: "🗑️", color: "bg-gray-400"   },
    { title: "Campaigns",      value: stats?.totalCampaigns, icon: "📧", color: "bg-green-500"  },
    { title: "Total Clicks",   value: stats?.totalClicks,    icon: "🖱️", color: "bg-yellow-500" },
  ];

  // Chart summary stats
  const total   = chart.reduce((s, d) => s + (d.value ?? 0), 0);
  const peak    = chart.reduce((m, d) => Math.max(m, d.value ?? 0), 0);
  const average = chart.length ? Math.round(total / chart.length) : 0;
  const peakLabel = chart.find(d => d.value === peak)?.name ?? "—";

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>

      {/* ── KPI CARDS ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => <KpiCard key={k.title} {...k} />)}
      </div>

      {/* ── CHART CARD ─────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">User Registrations</h2>
            <p className="text-sm text-gray-400 mt-0.5">New users over time</p>
          </div>

          {/* Period toggle */}
          <div className="flex rounded-lg border border-gray-200 overflow-hidden text-sm">
            {PERIODS.map(p => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className={`px-4 py-1.5 transition-colors ${
                  period === p.value
                    ? "bg-blue-500 text-white font-medium"
                    : "bg-white text-gray-500 hover:bg-gray-50"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Summary pills */}
        {chart.length > 0 && (
          <div className="flex flex-wrap gap-4 mb-5">
            <div className="bg-blue-50 rounded-lg px-4 py-2 text-center min-w-[90px]">
              <p className="text-xs text-blue-400 font-medium uppercase tracking-wide">Total</p>
              <p className="text-xl font-bold text-blue-600">{total}</p>
            </div>
            <div className="bg-green-50 rounded-lg px-4 py-2 text-center min-w-[90px]">
              <p className="text-xs text-green-400 font-medium uppercase tracking-wide">Peak</p>
              <p className="text-xl font-bold text-green-600">{peak}</p>
              <p className="text-xs text-green-400">{peakLabel}</p>
            </div>
            <div className="bg-purple-50 rounded-lg px-4 py-2 text-center min-w-[90px]">
              <p className="text-xs text-purple-400 font-medium uppercase tracking-wide">Avg</p>
              <p className="text-xl font-bold text-purple-600">{average}</p>
            </div>
          </div>
        )}

        {/* Chart area */}
        {chartLoading ? (
          <div className="flex items-center justify-center h-64 text-gray-400 gap-3">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-200 border-t-blue-500" />
            Loading chart…
          </div>
        ) : chart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <svg className="w-12 h-12 mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p className="font-medium">No data for this period</p>
            <p className="text-sm mt-1">Try switching to Monthly or Yearly</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chart} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="regGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="4 4" stroke="#f1f5f9" vertical={false} />

              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
                dy={6}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
                width={28}
              />

              <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#3b82f6", strokeWidth: 1, strokeDasharray: "4 4" }} />

              {/* Average reference line */}
              {average > 0 && (
                <ReferenceLine
                  y={average}
                  stroke="#a78bfa"
                  strokeDasharray="5 3"
                  label={{ value: `avg ${average}`, position: "insideTopRight", fontSize: 10, fill: "#a78bfa" }}
                />
              )}

              <Area
                type="monotone"
                dataKey="value"
                name="Registrations"
                stroke="#3b82f6"
                strokeWidth={2.5}
                fill="url(#regGradient)"
                dot={{ r: 4, fill: "#3b82f6", strokeWidth: 2, stroke: "#fff" }}
                activeDot={{ r: 6, fill: "#2563eb", stroke: "#fff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── AI PANEL ───────────────────────────────────────────────────────── */}
      <AIPanel />
    </div>
  );
}
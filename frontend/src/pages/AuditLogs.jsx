import { useEffect, useState } from "react";
import api from "../services/api";
import useDebounce from "../hooks/useDebounce";

const ACTION_COLORS = {
  CREATE: "bg-green-100 text-green-700",
  UPDATE: "bg-yellow-100 text-yellow-700",
  DELETE: "bg-red-100 text-red-700",
};

export default function AuditLogs() {
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  // filters
  const [search, setSearch]       = useState("");
  const [actionFilter, setAction] = useState("");
  const debouncedSearch           = useDebounce(search, 400);

  useEffect(() => {
    setLoading(true);
    api.get("/audit-logs")
      .then(res => setLogs(res.data))
      .catch(() => setError("Failed to load audit logs."))
      .finally(() => setLoading(false));
  }, []);

  // client-side filter (logs list is typically small)
  const visible = logs.filter(log => {
    const matchesAction = !actionFilter || log.action === actionFilter;
    const matchesSearch = !debouncedSearch ||
      String(log.id).includes(debouncedSearch) ||
      String(log.entityId).includes(debouncedSearch) ||
      log.entityName?.toLowerCase().includes(debouncedSearch.toLowerCase());
    return matchesAction && matchesSearch;
  });

  if (loading) return <p className="p-6 text-gray-500">Loading audit logs...</p>;
  if (error)   return <p className="p-6 text-red-500">{error}</p>;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Audit Logs</h1>

      {/* FILTER BAR */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          className="border p-2 rounded flex-1"
          placeholder="Search by ID, entity ID, or entity name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="border p-2 rounded"
          value={actionFilter}
          onChange={e => setAction(e.target.value)}
        >
          <option value="">All actions</option>
          <option value="CREATE">CREATE</option>
          <option value="UPDATE">UPDATE</option>
          <option value="DELETE">DELETE</option>
        </select>
        {(search || actionFilter) && (
          <button
            className="text-sm text-blue-500 underline"
            onClick={() => { setSearch(""); setAction(""); }}
          >
            Clear
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">No audit logs found.</p>
          <p className="text-sm mt-1">
            {logs.length > 0 ? "Try adjusting your filters." : "Actions on users will appear here."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded shadow">
          <table className="min-w-full border">
            <thead className="bg-blue-100">
              <tr>
                <th className="border px-3 py-2 text-left whitespace-nowrap">ID</th>
                <th className="border px-3 py-2 text-left whitespace-nowrap">Action</th>
                <th className="border px-3 py-2 text-left whitespace-nowrap">Entity</th>
                <th className="border px-3 py-2 text-left whitespace-nowrap">Entity ID</th>
                <th className="border px-3 py-2 text-left whitespace-nowrap">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(log => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="border px-3 py-2 text-sm whitespace-nowrap">{log.id}</td>
                  <td className="border px-3 py-2 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      ACTION_COLORS[log.action] ?? "bg-gray-100 text-gray-700"
                    }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="border px-3 py-2 text-sm whitespace-nowrap">{log.entityName}</td>
                  <td className="border px-3 py-2 text-sm whitespace-nowrap">{log.entityId}</td>
                  <td className="border px-3 py-2 text-sm text-gray-500 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-gray-400 mt-3">
        Showing {visible.length} of {logs.length} entries
      </p>
    </div>
  );
}

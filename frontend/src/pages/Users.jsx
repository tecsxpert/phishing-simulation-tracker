import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import UserForm from "../components/UserForm";
import useDebounce from "../hooks/useDebounce";

const PAGE_SIZE = 5;
const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

export default function Users() {
  const [users, setUsers]             = useState([]);
  const [total, setTotal]             = useState(0);
  const [page, setPage]               = useState(0);
  const [loading, setLoading]         = useState(true);
  const [saving, setSaving]           = useState(false);
  const [fetchError, setFetchError]   = useState(null);
  const [editingUser, setEditingUser] = useState(null);

  const [search, setSearch]     = useState("");
  const [status, setStatus]     = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate]     = useState("");

  const debouncedSearch = useDebounce(search, 400);

  const [fetchTick, setFetchTick] = useState(0);
  const refetch = () => setFetchTick(t => t + 1);

  // ── upload state ──────────────────────────────────────────────────────────
  const fileInputRef                    = useRef(null);
  const [uploadFile, setUploadFile]     = useState(null);
  const [uploading, setUploading]       = useState(false);
  const [uploadResult, setUploadResult] = useState(null); // { imported, skipped, error }
  const [uploadError, setUploadError]   = useState(null);

  // ── export state ─────────────────────────────────────────────────────────
  const [exporting, setExporting] = useState(false);

  useEffect(() => { setPage(0); }, [debouncedSearch, status, fromDate, toDate]);

  useEffect(() => {
    setLoading(true);
    setFetchError(null);
    api.get("/users/all", {
      params: {
        page,
        size: PAGE_SIZE,
        q:        debouncedSearch || undefined,
        status:   status          || undefined,
        fromDate: fromDate        || undefined,
        toDate:   toDate          || undefined,
      },
    })
      .then(res => {
        setUsers(res.data.content      ?? res.data);
        setTotal(res.data.totalElements ?? res.data.length);
      })
      .catch(() => setFetchError("Failed to load users. Please try again."))
      .finally(() => setLoading(false));
  }, [page, debouncedSearch, status, fromDate, toDate, fetchTick]);

  const handleSubmit = ({ name, email }) => {
    setSaving(true);
    const req = editingUser
      ? api.put(`/users/${editingUser.id}`, { name, email })
      : api.post("/users", { name, email });
    req
      .then(() => { setEditingUser(null); refetch(); })
      .catch(() => setFetchError("Failed to save user. Please try again."))
      .finally(() => setSaving(false));
  };

  const handleDelete = (id) => {
    api.delete(`/users/${id}`)
      .then(() => setUsers(prev => prev.filter(u => u.id !== id)))
      .catch(() => setFetchError("Failed to delete user. Please try again."));
  };

  // ── export CSV ────────────────────────────────────────────────────────────
  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await api.get("/users/export", { responseType: "blob" });
      const url  = URL.createObjectURL(new Blob([res.data], { type: "text/csv" }));
      const link = document.createElement("a");
      link.href     = url;
      link.download = "users.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setFetchError("Failed to export CSV. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  // ── upload CSV ────────────────────────────────────────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setUploadResult(null);
    setUploadError(null);

    if (!file) { setUploadFile(null); return; }

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setUploadError("Only CSV files are allowed.");
      setUploadFile(null);
      e.target.value = "";
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError("File exceeds the 2 MB limit.");
      setUploadFile(null);
      e.target.value = "";
      return;
    }
    setUploadFile(file);
  };

  const handleUpload = async () => {
    if (!uploadFile) return;
    setUploading(true);
    setUploadResult(null);
    setUploadError(null);

    const form = new FormData();
    form.append("file", uploadFile);

    try {
      const res = await api.post("/users/upload", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUploadResult(res.data);
      setUploadFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      refetch();
    } catch (err) {
      const msg = err.response?.data?.error ?? "Upload failed. Please try again.";
      setUploadError(msg);
    } finally {
      setUploading(false);
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="p-6 max-w-5xl mx-auto">

      {/* ── HEADER ROW ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
        <h1 className="text-2xl font-bold">Users</h1>

        {/* Export button */}
        <button
          onClick={handleExport}
          disabled={exporting}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm disabled:opacity-50"
        >
          {exporting ? (
            <>
              <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
              Exporting…
            </>
          ) : (
            <>⬇ Export CSV</>
          )}
        </button>
      </div>

      {/* ── FILTERS ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <input
          className="border p-2 rounded"
          placeholder="Search name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="border p-2 rounded"
          value={status}
          onChange={e => setStatus(e.target.value)}
        >
          <option value="">All</option>
          <option value="active">Active</option>
          <option value="deleted">Deleted</option>
        </select>
        <input type="date" className="border p-2 rounded" value={fromDate} onChange={e => setFromDate(e.target.value)} />
        <input type="date" className="border p-2 rounded" value={toDate}   onChange={e => setToDate(e.target.value)} />
      </div>

      {/* ── CREATE / EDIT FORM ─────────────────────────────────────────── */}
      <div className="mb-5">
        <UserForm
          initialValues={editingUser ? { name: editingUser.name, email: editingUser.email } : null}
          onSubmit={handleSubmit}
          onCancel={() => setEditingUser(null)}
          loading={saving}
        />
      </div>

      {/* ── BULK UPLOAD ────────────────────────────────────────────────── */}
      <div className="mb-6 border rounded-lg p-4 bg-gray-50">
        <h2 className="font-semibold text-gray-700 mb-2">Bulk Import via CSV</h2>
        <p className="text-xs text-gray-500 mb-3">
          CSV must have columns <code className="bg-gray-200 px-1 rounded">name</code> and{" "}
          <code className="bg-gray-200 px-1 rounded">email</code> (first row = header). Max 2 MB.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="text-sm text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-sm file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          <button
            onClick={handleUpload}
            disabled={!uploadFile || uploading}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm disabled:opacity-50"
          >
            {uploading ? (
              <>
                <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                Uploading…
              </>
            ) : (
              <>⬆ Upload</>
            )}
          </button>
          {uploadFile && !uploading && (
            <span className="text-xs text-gray-500">{uploadFile.name}</span>
          )}
        </div>

        {/* Upload feedback */}
        {uploadError && (
          <p className="mt-2 text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded">
            {uploadError}
          </p>
        )}
        {uploadResult && (
          <div className="mt-2 text-sm bg-green-50 border border-green-200 px-3 py-2 rounded text-green-800">
            ✓ Import complete — <strong>{uploadResult.imported}</strong> imported,{" "}
            <strong>{uploadResult.skipped}</strong> skipped.
          </div>
        )}
      </div>

      {/* ── TABLE ──────────────────────────────────────────────────────── */}
      {fetchError && (
        <p className="text-red-500 text-sm mb-3 bg-red-50 border border-red-200 px-3 py-2 rounded">
          {fetchError}
        </p>
      )}
      {loading ? (
        <p className="text-gray-500 py-8 text-center">Loading users...</p>
      ) : users.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">No users found.</p>
          <p className="text-sm mt-1">Try adjusting your filters or add a new user above.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded shadow">
            <table className="min-w-full border">
              <thead className="bg-blue-100">
                <tr>
                  <th className="border px-3 py-2 text-left whitespace-nowrap">ID</th>
                  <th className="border px-3 py-2 text-left whitespace-nowrap">Name</th>
                  <th className="border px-3 py-2 text-left whitespace-nowrap">Email</th>
                  <th className="border px-3 py-2 text-left whitespace-nowrap">Status</th>
                  <th className="border px-3 py-2 text-left whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr
                    key={user.id}
                    className={user.deleted ? "bg-gray-100 text-gray-400" : "hover:bg-gray-50"}
                  >
                    <td className="border px-3 py-2 whitespace-nowrap">{user.id}</td>
                    <td className="border px-3 py-2 whitespace-nowrap">
                      <Link to={`/users/${user.id}`} className="text-blue-500 underline">
                        {user.name}
                      </Link>
                    </td>
                    <td className="border px-3 py-2 whitespace-nowrap">{user.email}</td>
                    <td className="border px-3 py-2 whitespace-nowrap">
                      <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                        user.deleted ? "bg-gray-200 text-gray-500" : "bg-green-100 text-green-700"
                      }`}>
                        {user.deleted ? "Deleted" : "Active"}
                      </span>
                    </td>
                    <td className="border px-3 py-2 whitespace-nowrap space-x-2">
                      {!user.deleted && (
                        <>
                          <button
                            className="bg-yellow-400 px-2 py-1 rounded text-sm"
                            onClick={() => setEditingUser(user)}
                          >
                            Edit
                          </button>
                          <button
                            className="bg-red-500 text-white px-2 py-1 rounded text-sm"
                            onClick={() => handleDelete(user.id)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="mt-4 flex justify-between items-center">
            <button
              onClick={() => setPage(p => p - 1)}
              disabled={page === 0}
              className="bg-gray-300 px-3 py-1 rounded disabled:opacity-40"
            >
              Prev
            </button>
            <span className="text-sm text-gray-600">
              Page {page + 1} of {totalPages || 1}
            </span>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={page + 1 >= totalPages}
              className="bg-gray-300 px-3 py-1 rounded disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
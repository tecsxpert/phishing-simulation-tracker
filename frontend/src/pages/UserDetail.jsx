import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import ScoreBadge from "../components/ScoreBadge";
import UserForm from "../components/UserForm";

export default function UserDetail() {
  const { id }       = useParams();
  const navigate     = useNavigate();

  const [user, setUser]       = useState(null);
  const [error, setError]     = useState(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    api.get(`/users/${id}`)
      .then(res => setUser(res.data))
      .catch(err => setError(err.response?.data || "User not found."));
  }, [id]);

  const handleUpdate = ({ name, email }) => {
    setSaving(true);
    api.put(`/users/${id}`, { name, email })
      .then(res => { setUser(res.data); setEditing(false); })
      .catch(() => setError("Failed to update user."))
      .finally(() => setSaving(false));
  };

  const handleDelete = () => {
    if (!window.confirm(`Delete ${user.name}? This cannot be undone.`)) return;
    api.delete(`/users/${id}`)
      .then(() => navigate("/users"))
      .catch(() => setError("Failed to delete user."));
  };

  if (error) return (
    <div className="p-6">
      <button onClick={() => navigate(-1)} className="text-blue-500 underline text-sm mb-4 block">← Back</button>
      <p className="text-red-500">{error}</p>
    </div>
  );

  if (!user) return <p className="p-6 text-gray-500">Loading...</p>;

  // risk_score comes from phishing_simulation; users don't have one yet,
  // so we derive a demo value from the user id for display purposes.
  const riskScore = user.riskScore ?? (user.id * 13) % 101;

  return (
    <div className="p-6 max-w-xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="text-blue-500 underline text-sm mb-5 block"
      >
        ← Back to Users
      </button>

      <div className="bg-white rounded shadow p-6">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-xl font-bold">{user.name}</h1>
          <ScoreBadge score={riskScore} />
        </div>

        {!editing ? (
          <>
            <dl className="space-y-2 text-sm mb-6">
              <div className="flex gap-2">
                <dt className="text-gray-500 w-24 shrink-0">ID</dt>
                <dd className="text-gray-800">{user.id}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-gray-500 w-24 shrink-0">Email</dt>
                <dd className="text-gray-800">{user.email}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-gray-500 w-24 shrink-0">Status</dt>
                <dd>
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                    user.deleted ? "bg-gray-200 text-gray-500" : "bg-green-100 text-green-700"
                  }`}>
                    {user.deleted ? "Deleted" : "Active"}
                  </span>
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-gray-500 w-24 shrink-0">Created</dt>
                <dd className="text-gray-800">
                  {user.createdAt ? new Date(user.createdAt).toLocaleString() : "—"}
                </dd>
              </div>
            </dl>

            {!user.deleted && (
              <div className="flex gap-3">
                <button
                  onClick={() => setEditing(true)}
                  className="bg-yellow-400 hover:bg-yellow-500 px-4 py-2 rounded text-sm font-medium"
                >
                  Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="mt-2">
            <p className="text-sm text-gray-500 mb-3">Edit user details</p>
            <UserForm
              initialValues={{ name: user.name, email: user.email }}
              onSubmit={handleUpdate}
              onCancel={() => setEditing(false)}
              loading={saving}
            />
          </div>
        )}
      </div>
    </div>
  );
}

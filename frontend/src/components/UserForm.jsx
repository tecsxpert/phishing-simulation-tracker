import { useState, useEffect } from "react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(name, email) {
  const errors = {};
  if (!name.trim()) errors.name = "Name is required.";
  else if (name.trim().length < 2) errors.name = "Name must be at least 2 characters.";

  if (!email.trim()) errors.email = "Email is required.";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Enter a valid email address.";

  return errors;
}

/**
 * Props:
 *   initialValues  – { name, email } — pass when editing, omit for create
 *   onSubmit(data) – called with { name, email } when form is valid
 *   onCancel()     – called when user cancels an edit
 *   loading        – disables submit while request is in flight
 */
export default function UserForm({ initialValues, onSubmit, onCancel, loading }) {
  const isEditing = Boolean(initialValues);

  const [name, setName]     = useState(initialValues?.name  ?? "");
  const [email, setEmail]   = useState(initialValues?.email ?? "");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Sync fields when switching between create / edit
  useEffect(() => {
    setName(initialValues?.name  ?? "");
    setEmail(initialValues?.email ?? "");
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const handleBlur = (field) =>
    setTouched(prev => ({ ...prev, [field]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const allTouched = { name: true, email: true };
    setTouched(allTouched);

    const errs = validate(name, email);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    onSubmit({ name: name.trim(), email: email.trim() });
  };

  // Live validation on touched fields
  const liveErrors = touched.name || touched.email
    ? validate(name, email)
    : {};

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="flex flex-col md:flex-row gap-2 mb-1">
        <div className="flex flex-col w-full">
          <input
            placeholder="Name"
            className={`p-2 border rounded w-full ${liveErrors.name ? "border-red-400" : ""}`}
            value={name}
            onChange={e => setName(e.target.value)}
            onBlur={() => handleBlur("name")}
            disabled={loading}
          />
          {touched.name && liveErrors.name && (
            <span className="text-red-500 text-xs mt-0.5">{liveErrors.name}</span>
          )}
        </div>

        <div className="flex flex-col w-full">
          <input
            type="email"
            placeholder="Email"
            className={`p-2 border rounded w-full ${liveErrors.email ? "border-red-400" : ""}`}
            value={email}
            onChange={e => setEmail(e.target.value)}
            onBlur={() => handleBlur("email")}
            disabled={loading}
          />
          {touched.email && liveErrors.email && (
            <span className="text-red-500 text-xs mt-0.5">{liveErrors.email}</span>
          )}
        </div>

        <div className="flex gap-2 shrink-0 w-full md:w-auto">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 md:flex-none bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {loading ? "Saving..." : isEditing ? "Update" : "Add User"}
          </button>

          {isEditing && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 md:flex-none bg-gray-300 px-4 py-2 rounded"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

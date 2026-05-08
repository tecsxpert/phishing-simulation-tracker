import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS = [
  { to: "/dashboard",  label: "Dashboard" },
  { to: "/users",      label: "Users" },
  { to: "/analytics",  label: "Analytics" },
  { to: "/audit-logs", label: "Audit Logs" },
];

export default function Navbar() {
  const { token, logout } = useAuth();
  const navigate          = useNavigate();
  const location          = useLocation();
  const [open, setOpen]   = useState(false);

  const handleLogout = () => { logout(); navigate("/login"); };
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-blue-500 text-white">
      {/* ── top bar ── */}
      <div className="px-4 py-3 flex justify-between items-center">
        <span
          className="font-bold text-lg cursor-pointer select-none"
          onClick={() => navigate(token ? "/dashboard" : "/login")}
        >
          Phishing Simulator Tracker
        </span>

        <div className="flex items-center gap-3">
          {/* Desktop nav */}
          {token && (
            <div className="hidden md:flex items-center gap-4">
              {NAV_LINKS.map(l => (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`text-sm hover:underline ${isActive(l.to) ? "font-bold underline" : ""}`}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          )}

          {token && (
            <button
              onClick={handleLogout}
              className="hidden md:block bg-red-500 px-3 py-1 rounded text-sm hover:bg-red-600"
            >
              Logout
            </button>
          )}

          {/* Mobile hamburger */}
          {token && (
            <button
              className="md:hidden p-1 rounded focus:outline-none"
              aria-label="Toggle menu"
              onClick={() => setOpen(o => !o)}
            >
              <div className={`w-5 h-0.5 bg-white mb-1 transition-transform ${open ? "rotate-45 translate-y-1.5" : ""}`} />
              <div className={`w-5 h-0.5 bg-white mb-1 transition-opacity ${open ? "opacity-0" : ""}`} />
              <div className={`w-5 h-0.5 bg-white transition-transform ${open ? "-rotate-45 -translate-y-1.5" : ""}`} />
            </button>
          )}
        </div>
      </div>

      {/* ── mobile drawer ── */}
      {token && open && (
        <div className="md:hidden border-t border-blue-400 px-4 py-3 flex flex-col gap-3">
          {NAV_LINKS.map(l => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className={`text-sm py-1 hover:underline ${isActive(l.to) ? "font-bold underline" : ""}`}
            >
              {l.label}
            </Link>
          ))}
          <button
            onClick={handleLogout}
            className="bg-red-500 px-3 py-1 rounded text-sm hover:bg-red-600 self-start"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}

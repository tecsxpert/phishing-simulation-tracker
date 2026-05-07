import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Users from "./pages/Users";
import Dashboard from "./pages/Dashboard";
import { AuthProvider, useAuth } from "./context/AuthContext";
import UserDetail from "./pages/UserDetail";
import Analytics from "./pages/Analytics";
import AuditLogs from "./pages/AuditLogs";

function AppRoutes() {
  const { token } = useAuth();

  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/login" element={!token ? <Login /> : <Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/login" replace />} />
        <Route path="/users" element={token ? <Users /> : <Navigate to="/login" replace />} />
        <Route path="/users/:id" element={token ? <UserDetail /> : <Navigate to="/login" replace />} />
        <Route path="/analytics" element={token ? <Analytics /> : <Navigate to="/login" replace />} />
        <Route path="/audit-logs" element={token ? <AuditLogs /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to={token ? "/dashboard" : "/login"} replace />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
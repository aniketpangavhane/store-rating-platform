import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AdminDashboard from "./pages/AdminDashboard";
import UserDashboard from "./pages/UserDashboard";
import StoreOwnerDashboard from "./pages/StoreOwnerDashboard";
import Unauthorized from "./pages/Unauthorized";

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>

          {/* Public Routes */}
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Admin */}
          <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          {/* Store Owner */}
          <Route element={<ProtectedRoute allowedRoles={["STORE_OWNER"]} />}>
            <Route path="/store-owner" element={<StoreOwnerDashboard />} />
          </Route>

          {/* Normal User */}
          <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>
            <Route path="/dashboard" element={<UserDashboard />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Login />} />

        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;

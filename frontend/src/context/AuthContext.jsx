import { createContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import axios from "axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      try {
        const decoded = jwtDecode(token);

        // ✅ SAFE expiry check
        if (decoded.exp && decoded.exp * 1000 < Date.now()) {
          logout();
        } else {
          setUser(decoded);
          axios.defaults.headers.common[
            "Authorization"
          ] = `Bearer ${token}`;
        }
      } catch (error) {
        console.error("Invalid token", error);
        logout();
      }
    }

    setLoading(false);
  }, []);

  const login = (token) => {
    localStorage.setItem("token", token);

    const decoded = jwtDecode(token);
    setUser(decoded);

    axios.defaults.headers.common[
      "Authorization"
    ] = `Bearer ${token}`;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);

    delete axios.defaults.headers.common["Authorization"];

    // Redirect safely
    window.location.href = "/login";
  };

  // ✅ Prevent blank screen while loading
  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

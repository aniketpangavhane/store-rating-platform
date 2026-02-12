import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import UserTable from "../components/admin/UserTable";
import StoreTable from "../components/admin/StoreTable";

const AdminDashboard = () => {

  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0
  });

  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await API.get("/users/dashboard-stats");
      setStats(res.data);
    } catch (error) {
      console.error("Error fetching stats");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // ✅ LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">

        <h1 className="text-3xl font-bold">
          Admin Dashboard
        </h1>

        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          Logout
        </button>

      </div>

      {/* STATS */}
      {loading ? (
        <p>Loading stats...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

          <div className="bg-white p-6 rounded shadow">
            <h3>Total Users</h3>
            <p className="text-3xl font-bold">
              {stats.totalUsers}
            </p>
          </div>

          <div className="bg-white p-6 rounded shadow">
            <h3>Total Stores</h3>
            <p className="text-3xl font-bold">
              {stats.totalStores}
            </p>
          </div>

          <div className="bg-white p-6 rounded shadow">
            <h3>Total Ratings</h3>
            <p className="text-3xl font-bold">
              {stats.totalRatings}
            </p>
          </div>

        </div>
      )}

      {/* TABLES */}
      <div className="space-y-10">
        <UserTable />
        <StoreTable />
      </div>

    </div>
  );
};

export default AdminDashboard;

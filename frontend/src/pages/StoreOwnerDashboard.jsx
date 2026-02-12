import { useState, useEffect, useContext } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { useForm } from "react-hook-form";

const StoreOwnerDashboard = () => {
  const { user } = useContext(AuthContext);

  const [storeData, setStoreData] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");

  // ✅ NEW STATES (Fix loading stuck)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  // ===============================
  // FETCH OWNER DASHBOARD
  // ===============================
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);

        const res = await API.get("/stores/owner/dashboard");

        setStoreData({
          name: res.data.storeName,
          averageRating: res.data.averageRating,
        });

        setRatings(res.data.ratings || []);
      } catch (error) {
        console.error("Error fetching owner dashboard", error);
        setError(
          error.response?.data?.message ||
            "Failed to load dashboard data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  // ===============================
  // LOGOUT
  // ===============================
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // ===============================
  // CHANGE PASSWORD
  // ===============================
  const onChangePassword = async (data) => {
    alert("Password updated successfully! (Mock)");
    reset();
  };

  // ===============================
  // UI
  // ===============================
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* HEADER */}
      <header className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-800">
          Store Owner Portal
        </h1>

        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`text-sm font-medium ${
              activeTab === "dashboard"
                ? "text-blue-600"
                : "text-gray-500"
            }`}
          >
            Dashboard
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`text-sm font-medium ${
              activeTab === "settings"
                ? "text-blue-600"
                : "text-gray-500"
            }`}
          >
            Settings
          </button>

          <button
            onClick={handleLogout}
            className="text-sm font-medium text-red-600 ml-4"
          >
            Logout
          </button>
        </div>
      </header>

      {/* MAIN */}
      <main className="flex-1 p-8 max-w-5xl mx-auto w-full">
        {/* ================= DASHBOARD ================= */}
        {activeTab === "dashboard" && (
          <>
            {/* 🔄 LOADING */}
            {loading && (
              <div className="text-center text-gray-500 mt-10">
                Loading Store Data...
              </div>
            )}

            {/* ❌ ERROR */}
            {!loading && error && (
              <div className="text-center text-red-500 mt-10">
                {error}
              </div>
            )}

            {/* ✅ DATA */}
            {!loading && !error && storeData && (
              <div className="space-y-6">
                {/* STORE NAME */}
                <div className="bg-white p-6 rounded shadow">
                  <h2 className="text-xl font-bold">
                    {storeData.name}
                  </h2>
                </div>

                {/* STATS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded shadow border-l-4 border-blue-500">
                    <h3 className="text-sm text-gray-500 uppercase">
                      Overall Rating
                    </h3>
                    <div className="text-4xl font-bold">
                      {storeData.averageRating || "0.0"}
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded shadow border-l-4 border-green-500">
                    <h3 className="text-sm text-gray-500 uppercase">
                      Total Reviews
                    </h3>
                    <div className="text-4xl font-bold">
                      {ratings.length}
                    </div>
                  </div>
                </div>

                {/* RATINGS TABLE */}
                <div className="bg-white shadow rounded overflow-hidden">
                  <table className="min-w-full divide-y">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left">
                          Customer
                        </th>
                        <th className="px-6 py-3 text-left">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left">
                          Rating
                        </th>
                        <th className="px-6 py-3 text-left">
                          Date
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {ratings.map((r) => (
                        <tr key={r.id}>
                          <td className="px-6 py-4">
                            {r.User?.name}
                          </td>
                          <td className="px-6 py-4">
                            {r.User?.email}
                          </td>
                          <td className="px-6 py-4">
                            ⭐ {r.value}
                          </td>
                          <td className="px-6 py-4">
                            {new Date(
                              r.createdAt
                            ).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}

                      {ratings.length === 0 && (
                        <tr>
                          <td
                            colSpan="4"
                            className="text-center py-6"
                          >
                            No ratings yet
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* ================= SETTINGS ================= */}
        {activeTab === "settings" && (
          <div className="bg-white p-6 rounded shadow max-w-md">
            <h3 className="text-lg font-bold mb-4">
              Change Password
            </h3>

            <form onSubmit={handleSubmit(onChangePassword)}>
              <input
                type="password"
                {...register("newPassword", {
                  required: true,
                })}
                className="border p-2 w-full mb-4"
                placeholder="New Password"
              />

              <button className="bg-blue-600 text-white px-4 py-2 rounded">
                Update
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};

export default StoreOwnerDashboard;

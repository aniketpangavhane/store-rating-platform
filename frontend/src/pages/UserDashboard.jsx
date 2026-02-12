import { useState, useEffect } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

const UserDashboard = () => {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState("name_asc");

  // ✅ CHANGE PASSWORD STATES
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const navigate = useNavigate();

  // ================= DEBOUNCE =================
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // ================= FETCH STORES =================
  const fetchStores = async () => {
    try {
      const res = await API.get("/stores", {
        params: {
          search: debouncedSearch,
          sort: sort,
        },
      });

      setStores(res.data);
    } catch (error) {
      console.error("Error fetching stores", error);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [debouncedSearch, sort]);

  // ================= RATE STORE =================
  const handleRate = async (storeId, value) => {
    try {
      await API.post("/ratings", {
        storeId,
        value,
      });

      fetchStores();
    } catch (error) {
      alert("Error submitting rating");
    }
  };

  // ================= LOGOUT =================
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

 // ================= CHANGE PASSWORD =================
const handleChangePassword = async () => {

  if (newPassword !== confirmPassword) {
    return alert("Passwords do not match");
  }

  try {

    // ✅ FIXED ENDPOINT
    await API.put("/auth/change-password", {
      oldPassword,
      newPassword,
    });

    alert("Password updated successfully. Please login again.");

    localStorage.removeItem("token");
    navigate("/login");

  } catch (error) {

    alert(
      error.response?.data?.message ||
      "Error updating password"
    );

  }
};


  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Store Browser
          </h1>

          <div className="flex gap-4">
            {/* CHANGE PASSWORD BUTTON */}
            <button
              onClick={() => setIsPasswordModalOpen(true)}
              className="text-blue-600 font-medium"
            >
              Change Password
            </button>

            {/* LOGOUT */}
            <button
              onClick={handleLogout}
              className="text-red-600 font-medium"
            >
              Log Out
            </button>
          </div>
        </div>

        {/* SEARCH */}
        <div className="mb-8">
          <input
            type="text"
            placeholder="Search stores by name or address..."
            className="w-full p-4 rounded-lg shadow-sm border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* STORE GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => (
            <div
              key={store.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-2">
                {store.name}
              </h2>

              <p className="text-gray-500 text-sm mb-4 h-12 overflow-hidden">
                {store.address}
              </p>

              <div className="flex justify-between items-center border-t pt-4">

                {/* AVG RATING */}
                <div>
                  <p className="text-xs text-gray-400 uppercase">
                    Overall Rating
                  </p>

                  <div className="text-2xl font-bold text-yellow-500">
                    ★ {store.averageRating || "0.0"}
                  </div>
                </div>

                {/* MY RATING */}
                <div className="text-right">
                  <p className="text-xs text-gray-400 uppercase mb-1">
                    Your Rating
                  </p>

                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() =>
                          handleRate(store.id, star)
                        }
                        className={`text-lg transition-colors ${
                          store.myRating &&
                          star <= store.myRating
                            ? "text-yellow-400"
                            : "text-gray-300 hover:text-yellow-200"
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>

      </div>

      {/* ================= CHANGE PASSWORD MODAL ================= */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

          <div className="bg-white p-8 rounded-lg shadow-xl w-96">

            <h3 className="text-xl font-bold mb-4">
              Change Password
            </h3>

            <div className="space-y-4">

              <input
                type="password"
                placeholder="Old Password"
                className="w-full border p-2 rounded"
                value={oldPassword}
                onChange={(e) =>
                  setOldPassword(e.target.value)
                }
              />

              <input
                type="password"
                placeholder="New Password"
                className="w-full border p-2 rounded"
                value={newPassword}
                onChange={(e) =>
                  setNewPassword(e.target.value)
                }
              />

              <input
                type="password"
                placeholder="Confirm Password"
                className="w-full border p-2 rounded"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
              />

            </div>

            {/* ACTIONS */}
            <div className="flex justify-end gap-2 mt-6">

              <button
                onClick={() =>
                  setIsPasswordModalOpen(false)
                }
                className="px-4 py-2 text-gray-600"
              >
                Cancel
              </button>

              <button
                onClick={handleChangePassword}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                Update
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default UserDashboard;

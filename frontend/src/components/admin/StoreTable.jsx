import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useForm } from 'react-hook-form';

const StoreTable = () => {
    const [stores, setStores] = useState([]);
    const [users, setUsers] = useState([]); // Owners list
    const [editingStore, setEditingStore] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [sort, setSort] = useState('name_asc');
    const [search, setSearch] = useState('');

    // ✅ NEW → Debounce state
    const [debouncedSearch, setDebouncedSearch] = useState('');

    const { register, handleSubmit, reset, formState: { errors } } = useForm();

    // ===============================
    // DEBOUNCE SEARCH (FIX)
    // ===============================
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
        }, 500);

        return () => clearTimeout(timer);
    }, [search]);

    // ===============================
    // FETCH STORES
    // ===============================
    const fetchStores = async () => {
        try {
            const res = await API.get('/stores', {
                params: { sort, search: debouncedSearch }
            });

            console.log("Stores:", res.data);
            setStores(res.data);

        } catch (error) {
            console.error("Error fetching stores:", error);
        }
    };

    // ===============================
    // FETCH STORE OWNERS
    // ===============================
    const fetchOwners = async () => {
        try {
            const res = await API.get('/users');

            const owners = res.data.filter(
                (u) => u.role === "STORE_OWNER"
            );

            setUsers(owners);

        } catch (error) {
            console.error("Error fetching owners");
        }
    };

    // ===============================
    // LOAD DATA
    // ===============================
    useEffect(() => {
        fetchStores();
        fetchOwners();
    }, [sort, debouncedSearch]);

    // ===============================
    // ADD / UPDATE STORE
    // ===============================
    const onSubmit = async (data) => {
        try {

            if (editingStore) {

                await API.put(`/stores/${editingStore.id}`, data);
                alert("Store updated successfully!");

            } else {

                await API.post('/stores', data);
                alert("Store added successfully!");
            }

            setIsModalOpen(false);
            setEditingStore(null);
            reset();

            // ✅ Realtime refresh
            fetchStores();

        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Error saving store");
        }
    };

    // ===============================
    // EDIT HANDLER
    // ===============================
    const handleEdit = (store) => {

        setEditingStore(store);
        setIsModalOpen(true);

        reset({
            name: store.name,
            email: store.email,
            address: store.address,
            ownerId: store.ownerId || ""
        });
    };

    // ===============================
    // DELETE HANDLER
    // ===============================
    const handleDelete = async (id) => {

        if (!window.confirm("Delete this store?")) return;

        try {
            await API.delete(`/stores/${id}`);

            // ✅ Realtime refresh
            fetchStores();

        } catch (error) {
            alert("Error deleting store");
        }
    };

    return (
        <div className="bg-white rounded-lg shadow p-6">

            {/* HEADER */}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">
                    Store Management
                </h2>

                <button
                    onClick={() => {
                        setEditingStore(null);
                        setIsModalOpen(true);
                        reset();
                    }}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                    + Add New Store
                </button>
            </div>

            {/* CONTROLS */}
            <div className="flex gap-4 mb-4">

                <input
                    type="text"
                    placeholder="Search stores..."
                    className="border p-2 rounded w-full md:w-1/3"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    className="border p-2 rounded"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                >
                    <option value="name_asc">Name (A-Z)</option>
                    <option value="name_desc">Name (Z-A)</option>
                    <option value="createdAt_desc">Newest First</option>
                </select>

            </div>

            {/* TABLE */}
            <div className="overflow-x-auto">

                <table className="min-w-full divide-y divide-gray-200">

                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Store Name
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Email
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Address
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Rating
                            </th>

                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="bg-white divide-y divide-gray-200">

                        {stores.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="text-center py-6 text-gray-500">
                                    No stores found.
                                </td>
                            </tr>
                        ) : (
                            stores.map((store) => (
                                <tr key={store.id}>

                                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                                        {store.name}
                                    </td>

                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {store.email}
                                    </td>

                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 truncate max-w-xs">
                                        {store.address}
                                    </td>

                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-sm font-bold">
                                            ★ {store.averageRating || 'N/A'}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4 whitespace-nowrap flex gap-2">

                                        <button
                                            onClick={() => handleEdit(store)}
                                            className="bg-yellow-500 text-white px-2 py-1 rounded"
                                        >
                                            Edit
                                        </button>

                                        <button
                                            onClick={() => handleDelete(store.id)}
                                            className="bg-red-600 text-white px-2 py-1 rounded"
                                        >
                                            Delete
                                        </button>

                                    </td>

                                </tr>
                            ))
                        )}

                    </tbody>
                </table>
            </div>

            {/* MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

                    <div className="bg-white p-8 rounded-lg shadow-xl w-96">

                        <h3 className="text-xl font-bold mb-4">
                            {editingStore ? "Edit Store" : "Add Store"}
                        </h3>

                        <form onSubmit={handleSubmit(onSubmit)}>

                            <div className="mb-4">
                                <label className="block text-sm font-bold mb-1">
                                    Store Name
                                </label>

                                <input
                                    {...register("name", {
                                        required: "Name is required",
                                        minLength: {
                                            value: 20,
                                            message: "Min 20 characters"
                                        }
                                    })}
                                    className="w-full border p-2 rounded"
                                />

                                {errors.name && (
                                    <p className="text-red-500 text-xs">
                                        {errors.name.message}
                                    </p>
                                )}
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-bold mb-1">
                                    Email
                                </label>

                                <input
                                    type="email"
                                    {...register("email", {
                                        required: "Email is required"
                                    })}
                                    className="w-full border p-2 rounded"
                                />
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-bold mb-1">
                                    Address
                                </label>

                                <textarea
                                    {...register("address", {
                                        required: "Address is required",
                                        maxLength: {
                                            value: 400,
                                            message: "Max 400 chars"
                                        }
                                    })}
                                    className="w-full border p-2 rounded"
                                />
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-bold mb-1">
                                    Assign Owner
                                </label>

                                <select
                                    {...register("ownerId")}
                                    className="w-full border p-2 rounded"
                                >
                                    <option value="">None</option>

                                    {users.map((u) => (
                                        <option key={u.id} value={u.id}>
                                            {u.name} ({u.email})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex justify-end gap-2">

                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsModalOpen(false);
                                        setEditingStore(null);
                                    }}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                    {editingStore ? "Update" : "Create"}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default StoreTable;

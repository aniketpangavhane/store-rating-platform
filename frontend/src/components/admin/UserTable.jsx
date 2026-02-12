import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useForm } from 'react-hook-form';

const UserTable = () => {

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('name');
    const [isModalOpen, setIsModalOpen] = useState(false);

    // ✅ NEW STATE → Edit Mode
    const [editingUser, setEditingUser] = useState(null);

    const { register, handleSubmit, reset, formState: { errors } } = useForm();

    // ✅ FETCH USERS
    const fetchUsers = async () => {
        try {
            const res = await API.get('/users', {
                params: { search, sort }
            });

            console.log("Users:", res.data);
            setUsers(res.data);

        } catch (error) {
            console.error("Error fetching users:", error);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [search, sort]);

    // ✅ ADD / UPDATE USER
    const onSubmit = async (data) => {
        try {

            // ✏️ EDIT MODE
            if (editingUser) {

                // If password empty → remove it
                if (!data.password) {
                    delete data.password;
                }

                await API.put(`/users/${editingUser.id}`, data);

                alert("User updated successfully!");

            } else {

                // ➕ CREATE
                await API.post('/users', data);
                alert("User created successfully!");
            }

            setIsModalOpen(false);
            setEditingUser(null);
            reset();
            fetchUsers();

        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Error saving user");
        }
    };

    // ✏️ EDIT HANDLER
    const handleEdit = (user) => {
        setEditingUser(user);
        setIsModalOpen(true);

        reset({
            name: user.name,
            email: user.email,
            role: user.role,
            address: user.address
        });
    };

    // 🗑️ DELETE HANDLER
    const handleDelete = async (id) => {
        if (!window.confirm("Delete this user?")) return;

        try {
            await API.delete(`/users/${id}`);
            fetchUsers();
        } catch (error) {
            alert("Error deleting user");
        }
    };

    return (
        <div className="bg-white rounded-lg shadow p-6">

            {/* HEADER */}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">
                    User Management
                </h2>

                <button
                    onClick={() => {
                        setEditingUser(null);
                        setIsModalOpen(true);
                        reset();
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    + Add User
                </button>
            </div>

            {/* FILTERS */}
            <div className="flex gap-4 mb-4">

                <input
                    type="text"
                    placeholder="Search users..."
                    className="border p-2 rounded w-full md:w-1/3"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    className="border p-2 rounded"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                >
                    <option value="name">Sort by Name</option>
                    <option value="email">Sort by Email</option>
                    <option value="role">Sort by Role</option>
                </select>

            </div>

            {/* TABLE */}
            <div className="overflow-x-auto">

                <table className="min-w-full divide-y divide-gray-200">

                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Name
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Email
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Role
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Address
                            </th>

                            {/* NEW COLUMN */}
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="bg-white divide-y divide-gray-200">

                        {users.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="text-center py-6 text-gray-500">
                                    No users found.
                                </td>
                            </tr>
                        ) : (
                            users.map(user => (
                                <tr key={user.id}>

                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {user.name}
                                    </td>

                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {user.email}
                                    </td>

                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                                            ${user.role === 'ADMIN'
                                                ? 'bg-purple-100 text-purple-800'
                                                : user.role === 'STORE_OWNER'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {user.role}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 truncate max-w-xs">
                                        {user.address}
                                    </td>

                                    {/* ACTION BUTTONS */}
                                    <td className="px-6 py-4 whitespace-nowrap flex gap-2">

                                        <button
                                            onClick={() => handleEdit(user)}
                                            className="bg-yellow-500 text-white px-2 py-1 rounded"
                                        >
                                            Edit
                                        </button>

                                        <button
                                            onClick={() => handleDelete(user.id)}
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

            {/* ADD / EDIT USER MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

                    <div className="bg-white p-8 rounded-lg shadow-xl w-96">

                        <h3 className="text-xl font-bold mb-4">
                            {editingUser ? "Edit User" : "Add New User"}
                        </h3>

                        <form onSubmit={handleSubmit(onSubmit)}>

                            {/* NAME */}
                            <div className="mb-4">
                                <label className="block text-sm font-bold mb-1">
                                    Name
                                </label>

                                <input
                                    {...register("name", { required: true })}
                                    className="w-full border p-2 rounded"
                                />
                            </div>

                            {/* EMAIL */}
                            <div className="mb-4">
                                <label className="block text-sm font-bold mb-1">
                                    Email
                                </label>

                                <input
                                    type="email"
                                    {...register("email", { required: true })}
                                    className="w-full border p-2 rounded"
                                />
                            </div>

                            {/* PASSWORD */}
                            <div className="mb-4">
                                <label className="block text-sm font-bold mb-1">
                                    Password
                                </label>

                                <input
                                    type="password"
                                    {...register("password")}
                                    placeholder={editingUser ? "Leave blank to keep same" : ""}
                                    className="w-full border p-2 rounded"
                                />
                            </div>

                            {/* ROLE */}
                            <div className="mb-4">
                                <label className="block text-sm font-bold mb-1">
                                    Role
                                </label>

                                <select
                                    {...register("role")}
                                    className="w-full border p-2 rounded"
                                >
                                    <option value="USER">USER</option>
                                    <option value="STORE_OWNER">STORE_OWNER</option>
                                    <option value="ADMIN">ADMIN</option>
                                </select>
                            </div>

                            {/* ADDRESS */}
                            <div className="mb-6">
                                <label className="block text-sm font-bold mb-1">
                                    Address
                                </label>

                                <textarea
                                    {...register("address")}
                                    className="w-full border p-2 rounded"
                                />
                            </div>

                            {/* ACTIONS */}
                            <div className="flex justify-end gap-2">

                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsModalOpen(false);
                                        setEditingUser(null);
                                    }}
                                    className="px-4 py-2 text-gray-600"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded"
                                >
                                    {editingUser ? "Update" : "Create"}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default UserTable;

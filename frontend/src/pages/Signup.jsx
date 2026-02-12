import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useState } from 'react';

const Signup = () => {
    const { register, handleSubmit, formState: { errors }, watch } = useForm();
    const navigate = useNavigate();
    const [serverError, setServerError] = useState('');

    const onSubmit = async (data) => {
        try {
            // Default role for public signup is usually 'NORMAL_USER'
            // We don't send 'role' here unless you want to allow picking it (not recommended for security)
            await axios.post('http://localhost:5000/api/auth/signup', data);
            navigate('/login'); // Redirect to login on success
        } catch (err) {
            setServerError(err.response?.data?.message || 'Signup failed.');
        }
    };

    // Watch password to confirm match (optional enhancement)
    const password = watch("password");

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-lg shadow-md w-96">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Create Account</h2>
                
                {serverError && <div className="text-red-500 mb-4 text-center">{serverError}</div>}

                <form onSubmit={handleSubmit(onSubmit)}>
                    {/* Name */}
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Name</label>
                        <input 
                            {...register("name", { 
                                required: "Name is required",
                                minLength: { value: 20, message: "Name must be at least 20 characters" },
                                maxLength: { value: 60, message: "Name cannot exceed 60 characters" }
                            })}
                            className="w-full px-3 py-2 border rounded-lg"
                        />
                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                    </div>

                    {/* Email */}
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
                        <input 
                            type="email"
                            {...register("email", { required: "Email is required" })}
                            className="w-full px-3 py-2 border rounded-lg"
                        />
                    </div>

                    {/* Address */}
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Address</label>
                        <textarea 
                            {...register("address", { maxLength: { value: 400, message: "Max 400 chars" } })}
                            className="w-full px-3 py-2 border rounded-lg"
                        ></textarea>
                    </div>

                    {/* Password */}
                    <div className="mb-6">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Password</label>
                        <input 
                            type="password"
                            {...register("password", { 
                                required: "Password is required",
                                minLength: { value: 8, message: "Min 8 characters" },
                                maxLength: { value: 16, message: "Max 16 characters" },
                                pattern: {
                                    value: /^(?=.*[A-Z])(?=.*[!@#$%^&*])/,
                                    message: "Must contain 1 Uppercase & 1 Special Char"
                                }
                            })}
                            className="w-full px-3 py-2 border rounded-lg"
                        />
                        {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                    </div>

                    <button type="submit" className="w-full bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700">
                        Sign Up
                    </button>
                </form>
                <p className="mt-4 text-center text-sm text-gray-600">
                    Already have an account? <Link to="/login" className="text-blue-600">Login</Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;
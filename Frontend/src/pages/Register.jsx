import { useState } from "react";
import { useAuth } from "../context/AuthContext"; // Assuming this context handles API calls
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import API from "../utils/api"; // Import standardized API

const Register = () => {
  const [activeTab, setActiveTab] = useState("user"); // "user" or "owner"
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    address: "",
    restaurantName: "",
    restaurantAddress: "",
    description: "",
    isVeg: false,
    adminSecret: "", // Only for owner
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth(); // Assuming login function updates context state
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: activeTab === "owner" ? "admin" : "user",
        address: formData.address, // User address
      };

      if (activeTab === "owner") {
        payload.restaurantName = formData.restaurantName;
        payload.restaurantAddress = formData.restaurantAddress; // Restaurant address
        payload.description = formData.description;
        payload.isVeg = formData.isVeg;
        payload.adminSecret = formData.adminSecret;
      }

      // We use API directly or context function. 
      const { data } = await API.post("/auth/register", payload); // Standardized API returns data

      if (data && data.token) {
        toast.success("Registration successful!");
        navigate("/login");
      }

    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || err.message || "Registration failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Create your account
        </h2>
        <div className="mt-6 flex justify-center space-x-4">
          <button
            type="button"
            onClick={() => setActiveTab("user")}
            className={`px-4 py-2 rounded-md transition-colors duration-200 ${activeTab === "user"
              ? "bg-orange-600 text-white shadow-sm"
              : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-300"
              }`}
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("owner")}
            className={`px-4 py-2 rounded-md transition-colors duration-200 ${activeTab === "owner"
              ? "bg-orange-600 text-white shadow-sm"
              : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-300"
              }`}
          >
            Restaurant Owner
          </button>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>

            {/* Common Fields */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <div className="mt-1">
                <input
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Email address</label>
              <div className="mt-1">
                <input
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <div className="mt-1">
                <input
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Confirm Password</label>
              <div className="mt-1">
                <input
                  name="confirmPassword"
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                />
              </div>
            </div>

            {/* Customer Specific Fields */}
            {activeTab === "user" && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Delivery Address</label>
                <div className="mt-1">
                  <textarea
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    rows={3}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                  />
                </div>
              </div>
            )}

            {/* Restaurant Owner Specific Fields */}
            {activeTab === "owner" && (
              <>
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Restaurant Details</h3>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Restaurant Name</label>
                  <div className="mt-1">
                    <input
                      name="restaurantName"
                      type="text"
                      required
                      value={formData.restaurantName}
                      onChange={handleChange}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Shop Location / Address</label>
                  <div className="mt-1">
                    <textarea
                      name="restaurantAddress"
                      required
                      value={formData.restaurantAddress}
                      onChange={handleChange}
                      rows={2}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <div className="mt-1">
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows={2}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    id="isVeg"
                    name="isVeg"
                    type="checkbox"
                    checked={formData.isVeg}
                    onChange={handleChange}
                    className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                  />
                  <label htmlFor="isVeg" className="ml-2 block text-sm text-gray-900">
                    Pure Veg Restaurant?
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Admin Secret Key</label>
                  <div className="mt-1">
                    <input
                      name="adminSecret"
                      type="password"
                      required
                      value={formData.adminSecret}
                      onChange={handleChange}
                      placeholder="Required for owner registration"
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50"
              >
                {loading ? "Creating Account..." : activeTab === "owner" ? "Register Restaurant" : "Register"}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  Already have an account?
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3">
              <Link
                to="/login"
                className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

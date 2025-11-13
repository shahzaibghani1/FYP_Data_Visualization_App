// components/Profile.jsx
import React, { useState, useEffect } from "react";
import { Edit, Save, X, Lock, User, Mail } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

const Profile = () => {
  const [userData, setUserData] = useState({
    name: "shahzaibghani",
    email: "shahzaibghani.official@gmail.com",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load user data from localStorage or API on component mount
  useEffect(() => {
    const savedUserData = localStorage.getItem("userProfile");
    if (savedUserData) {
      setUserData(JSON.parse(savedUserData));
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);

    // Simulate API call
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Save to localStorage (replace with actual API call)
      localStorage.setItem("userProfile", JSON.stringify(userData));

      setIsEditing(false);
      // Show success message
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error("Error updating profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("New passwords do not match!");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      alert("Password must be at least 6 characters long!");
      return;
    }

    setIsLoading(true);

    // Simulate API call
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Reset password fields
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setIsChangingPassword(false);
      toast.success("Password changed successfully!");
    } catch (error) {
      toast.error("Error changing password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const cancelEdit = () => {
    // Reload original data
    const savedUserData = localStorage.getItem("userProfile");
    if (savedUserData) {
      setUserData(JSON.parse(savedUserData));
    }
    setIsEditing(false);
  };

  const cancelPasswordChange = () => {
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setIsChangingPassword(false);
  };

  return (
    <>
      <Toaster />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Profile Settings
            </h1>
            <p className="text-gray-600">
              Manage your account information and security
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Sidebar - Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <nav className="space-y-2">
                  <button
                    onClick={() => {
                      setIsEditing(true);
                      setIsChangingPassword(false);
                    }}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      isEditing
                        ? "bg-blue-50 text-blue-600 border border-blue-200"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <User size={18} />
                      <span>Personal Information</span>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setIsChangingPassword(true);
                      setIsEditing(false);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                      isChangingPassword
                        ? "bg-blue-50 text-blue-600 border border-blue-200"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Lock size={18} />
                      <span>Change Password</span>
                    </div>
                  </button>
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Personal Information Card */}
              {!isChangingPassword && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-semibold text-gray-900">
                      Personal Information
                    </h3>
                    {!isEditing ? (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="btn btn-outline rounded-md p-4 btn-sm flex items-center gap-2 hover:bg-blue-500 hover:text-white"
                      >
                        <Edit size={16} />
                        Edit Profile
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={cancelEdit}
                          className="btn btn-outline btn-error btn-sm flex items-center gap-2"
                          disabled={isLoading}
                        >
                          <X size={16} />
                          Cancel
                        </button>
                        <button
                          onClick={handleSaveProfile}
                          className="btn bg-blue-500 text-white btn-sm flex items-center gap-2"
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <div className="loading loading-spinner loading-sm"></div>
                          ) : (
                            <Save size={16} />
                          )}
                          {isLoading ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="form-control">
                        <label className="label">
                          <span className="label-text font-medium">
                            Full Name
                          </span>
                        </label>
                        {isEditing ? (
                          <input
                            type="text"
                            name="name"
                            value={userData.name}
                            onChange={handleInputChange}
                            className="input input-bordered"
                            placeholder="Enter your full name"
                          />
                        ) : (
                          <p className="text-gray-900 py-2 px-1">
                            {userData.name}
                          </p>
                        )}
                      </div>

                      <div className="form-control">
                        <label className="label">
                          <span className="label-text font-medium">
                            Email Address
                          </span>
                        </label>
                        {isEditing ? (
                          <input
                            type="email"
                            name="email"
                            value={userData.email}
                            onChange={handleInputChange}
                            className="input input-bordered"
                            placeholder="Enter your email"
                          />
                        ) : (
                          <div className="flex items-center gap-2 text-gray-900 py-2">
                            <Mail size={16} />
                            {userData.email}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Change Password Card */}
              {isChangingPassword && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-semibold text-gray-900">
                      Change Password
                    </h3>
                    <div className="flex gap-2">
                      <button
                        onClick={cancelPasswordChange}
                        className="btn btn-outline btn-error btn-sm flex items-center gap-2"
                        disabled={isLoading}
                      >
                        <X size={16} />
                        Cancel
                      </button>
                      <button
                        onClick={handleChangePassword}
                        className="btn bg-blue-500 text-white btn-sm flex py-4 rounded-md items-center gap-2"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <div className="loading loading-spinner loading-sm"></div>
                        ) : (
                          <Lock size={16} />
                        )}
                        {isLoading ? "Updating..." : "Update Password"}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="form-control">
                      <label className="label">
                        <span className="label-text font-medium">
                          Current Password
                        </span>
                      </label>
                      <input
                        type="password"
                        name="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange}
                        className="input input-bordered ml-10"
                        placeholder="Enter current password"
                      />
                    </div>

                    <div className="form-control">
                      <label className="label">
                        <span className="label-text font-medium">
                          New Password
                        </span>
                      </label>
                      <input
                        type="password"
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        className="input input-bordered ml-15"
                        placeholder="Enter new password"
                      />
                      <label className="label">
                        <span className="label-text-alt text-gray-500">
                          Password must be at least 8 characters long
                        </span>
                      </label>
                    </div>

                    <div className="form-control">
                      <label className="label">
                        <span className="label-text font-medium">
                          Confirm Password
                        </span>
                      </label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        className="input input-bordered ml-8"
                        placeholder="Confirm new password"
                      />
                    </div>

                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
                      <div className="flex items-start space-x-3">
                        <div className="text-yellow-600 mt-0.5">
                          <Lock size={16} />
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-yellow-800">
                            Password Requirements
                          </h4>
                          <ul className="text-sm text-yellow-700 mt-1 list-disc list-inside space-y-1">
                            <li>At least 6 characters long</li>
                            <li>Include uppercase and lowercase letters</li>
                            <li>Include numbers and special characters</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;

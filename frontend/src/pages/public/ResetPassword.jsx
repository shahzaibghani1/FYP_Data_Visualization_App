import { useState, useEffect } from "react";
import { Eye, EyeOff, Lock, Shield } from 'lucide-react';
import toast, { Toaster } from "react-hot-toast";
import { BarChart3 } from 'lucide-react';
import axios from "axios";
import { useNavigate } from "react-router";

export default function ResetPassword() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: "",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [isVisible, setIsVisible] = useState(false);
    const [userData, setUserData] = useState({
        email: null,
        purpose: null,
        token: null
    });

    useEffect(() => {
        // Check localStorage for required data
        const email = localStorage.getItem("email");
        const purpose = localStorage.getItem("purpose");
        const token = localStorage.getItem("token");

        // Validate required fields and purpose
        if (!email || !purpose || !token || purpose !== "forget_password") {
            toast.error("Invalid access. Redirecting to sign up...");
            setTimeout(() => {
                // navigate("/register");
                console.log("Should redirect to /register");
            }, 2000);
            return;
        }

        setUserData({ email, purpose, token });

        // Trigger animations after component mounts
        const timer = setTimeout(() => {
            setIsVisible(true);
        }, 100);
        return () => clearTimeout(timer);
    }, []);

    // Password validation function
    const validatePassword = (password) => {
        return password.length >= 8;
    };

    const validateForm = () => {
        const newErrors = {};

        // Password validation
        if (!formData.password) {
            newErrors.password = "Password is required";
        } else if (!validatePassword(formData.password)) {
            newErrors.password = "Password must be at least 8 characters long";
        }

        // Confirm password validation
        if (!formData.confirmPassword) {
            newErrors.confirmPassword = "Please confirm your password";
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors((prev) => ({
                ...prev,
                [name]: "",
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            const response = await toast.promise(
                axios.post(`${import.meta.env.VITE_BASE_URL}/auth/reset-password`, {
                    password: formData.password,
                }, {
                    headers: {
                        'Authorization': `Bearer ${userData.token}`,
                        'Content-Type': 'application/json'
                    }
                }),
                {
                    loading: "Resetting your password...",
                }
            );

            if (response?.status === 200) {

                toast.success(response?.data?.detail?.msg || "Password reset successfully!");
                setIsLoading(false);

                // Clear localStorage
                localStorage.removeItem("purpose");
                localStorage.removeItem("token");

                navigate("/sign-in");

            }


        } catch (error) {
            toast.error(error?.response?.data?.detail?.msg || "Failed to reset password");
            console.error("Reset password error:", error);
            setIsLoading(false);
        }
    };

    // Don't render if user data is invalid
    if (!userData.email || !userData.purpose || !userData.token) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-600">Validating access...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white flex flex-col">
            <Toaster position="top-center" />

            {/* Logo - Fixed position */}
            <div className="absolute top-4 left-4 sm:top-8 sm:left-10 z-10">
                <div className="flex items-center group cursor-pointer">
                    <BarChart3 className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500 transition-transform duration-300 group-hover:scale-110" />
                    <span className="ml-2 text-lg sm:text-2xl font-bold text-gray-900">
                        Insight X
                    </span>
                </div>
            </div>

            {/* Main Content - Centered and responsive */}
            <div className="flex-1 flex items-center justify-center p-4 pt-20 sm:pt-4">
                <div className="w-full max-w-md">
                    {/* Header */}
                    <div className={`text-center mb-8 sm:mb-10 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-5'
                        }`}>
                        <div className="inline-flex items-center justify-center w-16 h-16 sm:w-16 sm:h-16 bg-blue-500 rounded-full mb-4 sm:mb-6 shadow-lg">
                            <Shield className="w-8 h-8 sm:w-8 sm:h-8 text-white" />
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                            Reset Password
                        </h1>
                        <p className="text-gray-600 text-sm sm:text-base">
                            Enter your new password below to complete the reset process.
                        </p>
                    </div>

                    {/* Form */}
                    <div className={`bg-white rounded-2xl shadow-xl p-6 sm:p-8 transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                        }`}>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Password Field */}
                            <div className="space-y-2">
                                <label
                                    htmlFor="password"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    New Password
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        id="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        className={`w-full pl-10 pr-12 py-3 sm:py-4 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-base ${errors.password
                                            ? "border-red-500 bg-red-50"
                                            : "border-gray-300 hover:border-gray-400"
                                            }`}
                                        placeholder="Enter your new password"
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer hover:text-blue-500 transition-colors duration-200"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-5 w-5 text-gray-400" />
                                        ) : (
                                            <Eye className="h-5 w-5 text-gray-400" />
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="text-red-500 text-sm animate-pulse">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            {/* Confirm Password Field */}
                            <div className="space-y-2">
                                <label
                                    htmlFor="confirmPassword"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Confirm New Password
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleInputChange}
                                        className={`w-full pl-10 pr-12 py-3 sm:py-4 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-base ${errors.confirmPassword
                                            ? "border-red-500 bg-red-50"
                                            : "border-gray-300 hover:border-gray-400"
                                            }`}
                                        placeholder="Confirm your new password"
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer hover:text-blue-500 transition-colors duration-200"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff className="h-5 w-5 text-gray-400" />
                                        ) : (
                                            <Eye className="h-5 w-5 text-gray-400" />
                                        )}
                                    </button>
                                </div>
                                {errors.confirmPassword && (
                                    <p className="text-red-500 text-sm animate-pulse">
                                        {errors.confirmPassword}
                                    </p>
                                )}
                            </div>

                            {/* Password Requirements */}
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                <p className="text-sm text-blue-800 font-medium mb-1">Password Requirements:</p>
                                <ul className="text-xs text-blue-700 space-y-1">
                                    <li className="flex items-center">
                                        <div className={`w-2 h-2 rounded-full mr-2 ${formData.password.length >= 8 ? 'bg-green-500' : 'bg-gray-300'
                                            }`}></div>
                                        At least 8 characters long
                                    </li>
                                    <li className="flex items-center">
                                        <div className={`w-2 h-2 rounded-full mr-2 ${formData.password === formData.confirmPassword && formData.password.length > 0
                                            ? 'bg-green-500' : 'bg-gray-300'
                                            }`}></div>
                                        Passwords match
                                    </li>
                                </ul>
                            </div>

                            {/* Finish Button */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className={`w-full py-3 sm:py-4 px-4 rounded-lg font-medium text-white text-base transition-all duration-200 transform hover:scale-[1.02] focus:ring-4 focus:ring-blue-300 cursor-pointer ${isLoading
                                    ? "bg-gray-400 cursor-not-allowed"
                                    : "bg-blue-500 hover:bg-blue-700 hover:shadow-lg active:scale-95"
                                    }`}
                            >
                                {isLoading ? (
                                    <div className="flex items-center justify-center">
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                        Resetting Password...
                                    </div>
                                ) : (
                                    "Finish"
                                )}
                            </button>
                        </form>

                        {/* Footer Info */}
                        <div className="mt-6 text-center">
                            <p className="text-xs text-gray-500">
                                Resetting password for: <span className="font-medium text-gray-700">{userData.email}</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Custom Animations */}
            <style jsx>{`
        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes shake {
          0%, 100% {
            transform: translateX(0);
          }
          10%, 30%, 50%, 70%, 90% {
            transform: translateX(-2px);
          }
          20%, 40%, 60%, 80% {
            transform: translateX(2px);
          }
        }
        
        .animate-fade-in-down {
          animation: fadeInDown 0.6s ease-out;
        }
        
        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out 0.2s both;
        }
        
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
        
        /* Enhanced hover effects */
        .form-container:hover {
          transform: translateY(-2px);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
        }
        
        /* Smooth focus transitions */
        input:focus {
          transform: scale(1.01);
        }
        
        /* Button press effect */
        button:active {
          transform: scale(0.98);
        }
      `}</style>
        </div>
    );
}

import { useEffect, useState } from "react";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { BarChart3 } from "lucide-react";
import GoogleIcon from "../../assets/google.png";
import axios from "axios";
import { useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { useGoogleAuth } from "../../utils/GoogleAuth";

export default function Login() {
  const { gLogin } = useGoogleAuth(
    (user) => {

      console.log("Google login success:", user);
      toast.success("Login Successful")
      // send user info to backend for login/signup
    },
    (error) => {
      console.error("Google login failed:", error);
    }
  );
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    localStorage.clear();
  }, []);

  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    return password.length >= 8;
  };

  const validateForm = () => {
    const newErrors = {};

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (!validatePassword(formData.password)) {
      newErrors.password = "Password must be at least 8 characters long";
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
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/auth/signin`,
        {
          username: formData.email,
          password: formData.password,
        },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );
      console.log(response);
      if (response.status === 200) {
        const { token } = response?.data?.detail?.data;
        login(token);
        // Redirect to dashboard after a short delay
        setIsLoading(false);
        toast.success(response?.data?.detail?.msg);
        navigate("/dashboard");
      }
    } catch (error) {
      toast.error(error?.response?.data?.detail?.msg);
      console.error("Login error:", error);
      // Clear password on error
      setFormData(() => ({
        email: "",
        password: "",
      }));
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    gLogin();
  };

  const handleForgotPassword = () => {
    navigate("/forget-password");
  };

  const handleSignUpRedirect = () => {
    navigate("/sign-up");
  };

  return (
    <>
      <div className="min-h-screen">
        <div className="inline-block static">
          <div className="flex-shrink-0 flex items-center group cursor-pointer absolute top-8 left-10">
            <BarChart3 className="h-8 w-8 text-blue-500 transition-transform duration-300 group-hover:scale-110" />
            <span className="ml-2 text-2xl font-bold text-gray-900">
              Insight X
            </span>
          </div>
        </div>

        <div className=" bg-white min-h-screen flex items-center justify-center p-0">
          <Toaster position="top-center" />

          <div className="w-full max-w-md">
            {/* Header */}
            <div className="text-center mb-8 animate-fade-in-down">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500 rounded-full mb-4 shadow-lg">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Welcome Back
              </h1>
              <p className="text-gray-600">
                Sign in to your account to continue
              </p>
            </div>

            {/* Form */}
            <div className="bg-white rounded-2xl shadow-xl p-8 animate-fade-in-up">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email Field */}
                <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                        errors.email
                          ? "border-red-500 bg-red-50"
                          : "border-gray-300 hover:border-gray-400"
                      }`}
                      placeholder="Enter your email"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-500 text-sm animate-shake">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Password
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
                      className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                        errors.password
                          ? "border-red-500 bg-red-50"
                          : "border-gray-300 hover:border-gray-400"
                      }`}
                      placeholder="Enter your password"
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
                    <p className="text-red-500 text-sm animate-shake">
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* Forgot Password Link */}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-sm text-blue-500 hover:text-blue-700 hover:underline transition-colors duration-200 cursor-pointer"
                  >
                    Forgot your password?
                  </button>
                </div>

                {/* Login Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-all duration-200 transform hover:scale-102 focus:ring-4 focus:ring-blue-300 cursor-pointer ${
                    isLoading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-500 hover:bg-blue-700 hover:shadow-lg active:scale-95"
                  }`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Signing In...
                    </div>
                  ) : (
                    "Sign In"
                  )}
                </button>

                {/* Divider */}
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">OR</span>
                  </div>
                </div>

                {/* Google Sign In */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="w-full flex items-center justify-center py-3 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 transform hover:scale-102 focus:ring-4 focus:ring-gray-200 cursor-pointer"
                >
                  <img
                    src={GoogleIcon || "/placeholder.svg"}
                    alt="Google icon"
                    width="20px"
                    height="20px"
                    className="mr-2"
                  />
                  Sign in with Google
                </button>
              </form>

              {/* Footer Links */}
              <div className="mt-8 text-center space-y-4">
                <div className="text-sm text-gray-600">
                  Don't have an account?{" "}
                  <button
                    onClick={handleSignUpRedirect}
                    className="text-blue-500 hover:text-blue-700 hover:underline font-medium transition-colors duration-200 cursor-pointer"
                  >
                    Sign up here
                  </button>
                </div>
              </div>
            </div>
          </div>

          <style jsx>{`
            @keyframes fade-in-down {
              from {
                opacity: 0;
                transform: translateY(-20px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }

            @keyframes fade-in-up {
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
              0%,
              100% {
                transform: translateX(0);
              }
              10%,
              30%,
              50%,
              70%,
              90% {
                transform: translateX(-2px);
              }
              20%,
              40%,
              60%,
              80% {
                transform: translateX(2px);
              }
            }

            @keyframes pulse-glow {
              0%,
              100% {
                box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
              }
              50% {
                box-shadow: 0 0 0 8px rgba(59, 130, 246, 0);
              }
            }

            .animate-fade-in-down {
              animation: fade-in-down 0.6s ease-out;
            }

            .animate-fade-in-up {
              animation: fade-in-up 0.6s ease-out 0.2s both;
            }

            .animate-shake {
              animation: shake 0.5s ease-in-out;
            }

            button[type="submit"]:not(:disabled):hover {
              animation: pulse-glow 1.5s infinite;
            }
          `}</style>
        </div>
      </div>
    </>
  );
}

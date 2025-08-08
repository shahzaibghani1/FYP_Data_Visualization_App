import { useState, useEffect } from "react";
import { Mail } from 'lucide-react';
import toast, { Toaster } from "react-hot-toast";
import { BarChart3 } from 'lucide-react';
import axios from "axios";
import { useNavigate } from "react-router";

export default function ForgetPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // localStorage.clear();
    // Trigger animations after component mounts
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Email validation function
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleInputChange = (e) => {
    setEmail(e.target.value);
    // Clear error when user starts typing
    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate email
    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {

      const response = await toast.promise(
        axios.post(`${import.meta.env.VITE_BASE_URL}/auth/email-verify`, {
          email: email,
        }),
        {
          loading: "Verifying...",
        }
      );

      if (response?.status === 200) {
        setTimeout(() => {
          toast.success(response?.data?.detail?.msg);
          setIsLoading(false);
          localStorage.setItem("email", email);
          localStorage.setItem("purpose", "forget_password");
          localStorage.setItem("otp_verify", true);
          navigate("/otp-verify");
        }, 1000);
      }

    } catch (error) {
      toast.error(error?.response?.data?.detail?.msg);
      console.error("Forgot password error:", error);
      setIsLoading(false);
    }
  };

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
              <Mail className="w-8 h-8 sm:w-8 sm:h-8 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              Forget Password
            </h1>
            <p className="text-gray-600 text-sm sm:text-base">
              Enter your email address and we'll send you an OTP to verify
            </p>
          </div>

          {/* Form */}
          <div className={`bg-white rounded-2xl shadow-xl p-6 sm:p-8 transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            }`}>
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
                    value={email}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-4 py-3 sm:py-4 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-base ${error
                      ? "border-red-500 bg-red-50"
                      : "border-gray-300 hover:border-gray-400"
                      }`}
                    placeholder="Enter your email address"
                    autoComplete="email"
                  />
                </div>
                {error && (
                  <p className="text-red-500 text-sm animate-pulse">
                    {error}
                  </p>
                )}
              </div>

              {/* Continue Button */}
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
                    Sending Reset Link...
                  </div>
                ) : (
                  "Continue"
                )}
              </button>
            </form>

            {/* Footer Links */}
            <div className="mt-8 text-center space-y-4">
              <div className="text-sm text-gray-600">
                Remember your password?{" "}
                <a
                  href="/sign-in"
                  className="text-blue-500 hover:text-blue-700 hover:underline font-medium transition-colors duration-200 cursor-pointer"
                >
                  Sign in here
                </a>
              </div>
              <div className="text-sm text-gray-600">
                Don't have an account?{" "}
                <a
                  href="/sign-up"
                  className="text-blue-500 hover:text-blue-700 hover:underline font-medium transition-colors duration-200 cursor-pointer"
                >
                  Create one now
                </a>
              </div>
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

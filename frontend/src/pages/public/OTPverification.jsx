import { useState, useRef, useEffect } from "react";
import { BarChart3, Shield } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import axios from "axios";
import { useNavigate } from "react-router";

export default function OTPVerification() {
  const email = localStorage.getItem("email");
  const status = localStorage.getItem("otp_verify");
  const purpose = localStorage.getItem("purpose");
  const navigate = useNavigate();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    // Focus on first input when component mounts
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
    if (!email || !status) {
      navigate("/sign-up");
    }
  }, []);

  const handleInputChange = (index, value) => {
    // Only allow single digit
    if (value.length > 1) return;

    // Only allow numbers
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-verify when all digits are entered
    if (newOtp.every((digit) => digit !== "") && !isLoading) {
      verifyOTP(newOtp.join(""));
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    // Handle paste
    if (e.key === "v" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      navigator.clipboard.readText().then((text) => {
        const digits = text.replace(/\D/g, "").slice(0, 6).split("");
        const newOtp = [...otp];
        digits.forEach((digit, i) => {
          if (i < 6) newOtp[i] = digit;
        });
        setOtp(newOtp);

        // Focus on next empty input or last input
        const nextEmptyIndex = newOtp.findIndex((digit) => digit === "");
        const focusIndex = nextEmptyIndex === -1 ? 5 : nextEmptyIndex;
        inputRefs.current[focusIndex]?.focus();

        // Auto-verify if all digits filled
        if (newOtp.every((digit) => digit !== "")) {
          verifyOTP(newOtp.join(""));
        }
      });
    }
  };

  const verifyOTP = async (otpCode) => {
    setIsLoading(true);

    try {
      const response = await toast.promise(
        axios.post(`${import.meta.env.VITE_BASE_URL}/auth/otp-verify`, {
          email: email,
          otp: otpCode,
          purpose: purpose
        }),
        {
          loading: "Verifying OTP...",
          //   success: "OTP verified successfully!",
          //   error: "Invalid OTP. Please try again.",
        }
      );

      if (response?.status == 200) {
        toast.success(response?.data?.detail?.msg);
        if (purpose == "verify") {
          navigate("/sign-in")
        } else if (purpose == "forget_password") {
          localStorage.removeItem("otp-verify")
          localStorage.setItem("token", response?.data?.detail?.data.token)
          navigate("/reset-password")
        }

      }
    } catch (error) {
      toast.error(error?.response?.data?.detail?.msg)
      console.error("OTP verification error:", error);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      const response = await toast.promise(
        axios.post(`${import.meta.env.VITE_BASE_URL}/auth/resend-otp`, {
          email: email,
          purpose: purpose
        }),
        {
          loading: "Resending OTP...",
        }
      );
      if (response?.status == 200) {
        toast.success(response?.data?.detail?.msg);
      }
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (error) {
      toast.error(error?.response?.data?.detail?.msg)
      console.error("OTP verification error:", error);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="m-0 p-0">
        <div className="inline-block static">
          <div className="flex-shrink-0 flex items-center group cursor-pointer absolute top-8 left-10">
            <BarChart3 className="h-8 w-8 text-blue-500 transition-transform duration-300 group-hover:scale-110" />
            <span className="ml-2 text-2xl font-bold text-gray-900">
              Insight X
            </span>
          </div>
        </div>

        <div className="min-h-screen bg-white flex items-center justify-center p-0">
          <Toaster position="top-center" />

          <div className="w-full max-w-md">
            {/* Header */}
            <div className="text-center mb-8 animate-fade-in-down">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500 rounded-full mb-4 shadow-lg">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Verify Your Email
              </h1>
              <p className="text-gray-600 text-sm">
                We've sent a 6-digit verification code to your email address
              </p>
            </div>

            {/* OTP Form */}
            <div className="bg-white rounded-2xl shadow-xl p-8 animate-fade-in-up">
              <div className="space-y-6">
                {/* OTP Input Fields */}
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-gray-700 text-center">
                    Enter Verification Code
                  </label>

                  <div className="flex justify-center space-x-3">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => (inputRefs.current[index] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength="1"
                        value={digit}
                        onChange={(e) =>
                          handleInputChange(index, e.target.value)
                        }
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        className={`w-12 h-12 text-center text-xl font-bold border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${digit
                          ? "border-blue-500 bg-blue-50 text-blue-500"
                          : "border-gray-300 hover:border-gray-400"
                          } ${isLoading
                            ? "cursor-not-allowed opacity-50"
                            : "cursor-text"
                          }`}
                        disabled={isLoading}
                      />
                    ))}
                  </div>
                </div>

                {/* Loading State */}
                {isLoading && (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mr-3"></div>
                    <span className="text-gray-600">Verifying...</span>
                  </div>
                )}

                {/* Resend OTP */}
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-3">
                    Didn't receive the code?
                  </p>
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={isLoading}
                    className="text-blue-500 hover:text-blue-700 hover:underline font-medium transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Resend OTP
                  </button>
                </div>

                {/* Instructions */}
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="flex items-start">
                    <Shield className="h-5 w-5 text-blue-500 mt-0.5 mr-3 flex-shrink-0" />
                    <div className="text-sm text-blue-800">
                      <p className="font-medium mb-1">Security Tips:</p>
                      <ul className="text-xs space-y-1 text-blue-700">
                        <li>• The code will expire in 10 minutes</li>
                        <li>• Don't share this code with anyone</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Links */}
              <div className="mt-8 text-center">
                <div className="text-sm text-gray-600">
                  Having trouble?{" "}
                  <a
                    href="/support"
                    className="text-blue-500 hover:text-blue-700 hover:underline font-medium transition-colors duration-200 cursor-pointer"
                  >
                    Contact Support
                  </a>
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

            @keyframes pulse-border {
              0%,
              100% {
                border-color: #3b82f6;
                box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
              }
              50% {
                border-color: #1d4ed8;
                box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
              }
            }

            .animate-fade-in-down {
              animation: fade-in-down 0.6s ease-out;
            }

            .animate-fade-in-up {
              animation: fade-in-up 0.6s ease-out 0.2s both;
            }

            input:focus {
              animation: pulse-border 0.6s ease-in-out;
            }

            /* Custom number input styling */
            input[type="text"]::-webkit-outer-spin-button,
            input[type="text"]::-webkit-inner-spin-button {
              -webkit-appearance: none;
              margin: 0;
            }

            input[type="text"] {
              -moz-appearance: textfield;
            }
          `}</style>
        </div>
      </div>
    </>
  );
}

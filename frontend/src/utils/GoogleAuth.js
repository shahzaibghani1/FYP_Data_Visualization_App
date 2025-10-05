import { googleLogout, useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router";

export const useGoogleAuth = (onSuccess, onError) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  // Initialize Google login
  const gLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        // Get user info from Google API
        const res = await axios.get(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: {
              Authorization: `Bearer ${tokenResponse.access_token}`,
            },
          }
        );

        // Pass data back to caller (Login/Register page)
        onSuccess(res.data);
        const response = await axios.post(
          `${import.meta.env.VITE_BASE_URL}/auth/signinwithgoogle`,
          {
            id: res.data.sub,
            name: res.data.name,
            email: res.data.email,
          }
        );
        if (response.status === 200) {
          const { token } = response?.data?.detail?.data;
          login(token);
          // Redirect to dashboard after a short delay
          navigate("/dashboard");
        }
      } catch (err) {
        console.error("Error fetching user info", err);
        onError && onError(err);
      }
    },
    onError: (err) => {
      console.error("Google login failed:", err);
      onError && onError(err);
    },
  });

  // Optional logout function
  const gLogout = () => {
    googleLogout();
  };

  return { gLogin, gLogout };
};

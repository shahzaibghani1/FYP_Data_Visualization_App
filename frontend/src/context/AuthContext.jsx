import { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { getToken, setToken, removeToken } from "../utils/storage";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = () => {
    const token = getToken();
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const now = Math.floor(Date.now() / 1000);
        console.log(token);

        console.log(decoded);
        if (decoded.exp < now) {
          console.log("Token has expired");
          logout();
          return;
        }

        // const timeLeft = decoded.exp - now;
        // const hours = Math.floor(timeLeft / 3600);
        // const minutes = Math.floor((timeLeft % 3600) / 60);
        // const formatted = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
        // console.log(`Token is valid. Time left: ${formatted}`);

        setUser(decoded);
        setIsAuthenticated(true);
      } catch (error) {
        logout();
        console.log(error);
      }
    }
    setLoading(false);
  };

  const login = (token) => {
    setToken(token);
    const decoded = jwtDecode(token);
    setUser(decoded);
    setIsAuthenticated(true);
  };

  const logout = () => {
    removeToken();
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, login, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

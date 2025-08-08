import { Routes, Route } from "react-router";
import LandingPage from "../pages/public/Landingpage";
import RegisterPage from "../pages/public/Register";
import OTPverification from "../pages/public/OTPverification";
import Login from "../pages/public/Login";
import ProtectedRoute from "./ProtectedRoutes";
import Dashboard from "../pages/private/Dashboard";
import ForgetPassword from "../pages/public/ForgetPassword";
import ResetPassword from "../pages/public/ResetPassword";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />}></Route>
      <Route path="/sign-up" element={<RegisterPage />}></Route>
      <Route path="/otp-verify" element={<OTPverification />}></Route>
      <Route path="/sign-in" element={<Login />}></Route>
      <Route path="/forget-password" element={<ForgetPassword />}></Route>
      <Route path="/reset-password" element={<ResetPassword />}></Route>
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default AppRoutes;

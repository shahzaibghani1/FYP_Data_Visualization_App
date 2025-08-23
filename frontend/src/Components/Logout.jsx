import { useNavigate } from "react-router";

const Logout = () => {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.clear();
    navigate("/sign-in");
  };

  return (
    <a className="text-red-500" onClick={handleLogout}>
      Log out
    </a>
  );
};

export default Logout;

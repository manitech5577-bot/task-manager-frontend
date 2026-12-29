import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand">TaskFlow</Link>
        <nav className="nav-links">
          {isAuthenticated ? (
            <>
              <Link to="/">Tasks</Link>
              <Link to="/tasks/new" className="btn btn-primary btn-sm">+ New Task</Link>
              {user?.email && <span className="nav-user">{user.email}</span>}
              <button onClick={handleLogout} className="btn btn-secondary btn-sm">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

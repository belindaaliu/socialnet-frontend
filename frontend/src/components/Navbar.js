import { Link, useNavigate } from "react-router-dom";

export default function Navbar({ user, logout }) {
  const navigate = useNavigate();

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light shadow-sm">
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold text-primary" to="/">
          <img
            src="/logo.png"
            alt="logo"
            style={{  height: "32px", verticalAlign: "middle", }}
          />
          <span
            style={{
              fontSize: "24px",
              lineHeight: "32px",
              position: "relative",
              top: "2px",
              color: "#225777",
              }}
          >
            angout
          </span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            {/* Logged out (public) */}
            {!user && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">Login</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/register">Register</Link>
                </li>
              </>
            )}

            {/* Logged in user */}
            {user && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/feed">Feed</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/profile/me">Profile</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/friends">Friends</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/notifications">Notifications</Link>
                </li>

                {/* Admin-only links */}
                {user.role === "admin" && (
                  <>
                    <li className="nav-item">
                      <Link className="nav-link" to="/admin/dashboard">Admin Dashboard</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/admin/users">Manage Users</Link>
                    </li>
                  </>
                )}

                <li className="nav-item">
                  <button
                    className="btn btn-link nav-link"
                    onClick={() => {
                      logout();
                      navigate("/login");
                    }}
                  >
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

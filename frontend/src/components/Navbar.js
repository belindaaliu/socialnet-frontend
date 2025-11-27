import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState, useContext } from "react";
import { SearchContext } from "./SearchContext";
import api from "../services/api";

export default function Navbar({ user, logout }) {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const { setSearchQuery, setFilter } = useContext(SearchContext);

  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    let interval;

    const fetchUnreadCount = async () => {
      if (!user) return;
      try {
        const res = await api.get("/notifications/unread-count");
        setUnreadCount(res.data.count);
      } catch (err) {
        console.error("Failed to load unread count", err);
      }
    };

    if (user) {
      fetchUnreadCount(); // initial load
      interval = setInterval(fetchUnreadCount, 5000); // refresh every 10s
    }

    return () => clearInterval(interval); // cleanup
  }, [user]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    console.log("Search submitted:", inputValue);
    setSearchQuery(inputValue);
    setFilter("posts"); // default search type

    navigate("/search");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light shadow-sm">
      <div className="container-fluid">
        <Link
          className="navbar-brand fw-bold text-primary"
          to={
            !user
              ? "/" // logged out → home
              : user.role === "admin"
              ? "/admin" // admin → admin dashboard
              : "/posts/friends" // normal user → feed
          }
        >
          <img
            src="/logo.png"
            alt="logo"
            style={{ height: "32px", verticalAlign: "middle" }}
          />
          <span
            style={{
              fontSize: "24px",
              lineHeight: "32px",
              position: "relative",
              top: "4px",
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
          {/* SEARCH BAR */}
          {user && (
            <form
              className="d-flex ms-3 align-items-center"
              onSubmit={handleSearch}
              style={{ fontSize: "0.9rem" }}
            >
              <div
                className="input-group input-group-lg"
                style={{ width: "500px" }}
              >
                <input
                  type="text"
                  className="form-control shadow-none rounded-start"
                  placeholder="Search posts, people, media…"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  style={{ minWidth: "350px", fontSize: "0.95rem" }}
                />

                {/* BUTTON ON RIGHT */}
                <button
                  className="btn btn-outline-primary"
                  type="submit"
                  style={{ fontSize: "0.95rem" }}
                >
                  <i className="bi bi-search me-1"></i> Search
                </button>
              </div>
            </form>
          )}

          <ul className="navbar-nav ms-auto">
            {/* Logged out (public) */}
            {!user && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">
                    Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/register">
                    Register
                  </Link>
                </li>
              </>
            )}

            {/* Logged in user */}
            {user && (
              <>
                <li className="nav-item">
                  <Link
                    className="nav-link d-flex align-items-center"
                    to={user.role === "admin" ? "/admin" : "/posts/friends"}
                  >
                    <i className="bi bi-house fs-4"></i>
                  </Link>
                </li>

                {/* <li className="nav-item">
                  <Link
                    className="nav-link d-flex align-items-center"
                    to={user.role === "admin" ? "/admin" : "/feed"}
                  > */}
                    {/* <i className="bi bi-house fs-4"></i> */}
                    {/* <i className="bi bi-people fs-4"></i>
                  </Link>
                </li> */}

                <li className="nav-item position-relative">
                  <Link
                    className="nav-link d-flex align-items-center"
                    to="/notifications"
                    onClick={() => setUnreadCount(0)}
                  >
                    <i className="bi bi-bell fs-4"></i>
                    {unreadCount > 0 && (
                      <span
                        className="position-absolute top-1 start-75 translate-middle badge rounded-pill bg-danger"
                        style={{ fontSize: "0.7rem" }}
                      >
                        {unreadCount > 20 ? "+20" : unreadCount}
                      </span>
                    )}
                  </Link>
                </li>

                {/* Profile dropdown */}
                <li className="nav-item dropdown">
                  <button
                    className="btn nav-link dropdown-toggle d-flex align-items-center"
                    id="profileDropdown"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                    style={{ border: "none", background: "transparent" }}
                  >
                    <img
                      src={user.profilePic}
                      alt="profile"
                      className="rounded-circle"
                      style={{
                        width: "32px",
                        height: "32px",
                        objectFit: "cover",
                      }}
                    />
                  </button>
                  <ul
                    className="dropdown-menu dropdown-menu-end"
                    aria-labelledby="profileDropdown"
                  >
                    {user.role === "admin" ? (
                      <li>
                        <Link
                          className="dropdown-item"
                          to="/admin/edit-profile"
                        >
                          Edit Profile
                        </Link>
                      </li>
                    ) : (
                      <>
                        <li>
                          <Link className="dropdown-item" to="/profile/me">
                            Profile
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item" to="/bookmarks">
                            Bookmarks
                          </Link>
                        </li>
                      </>
                    )}
                    <li>
                      <button
                        className="dropdown-item"
                        onClick={() => {
                          logout();
                          navigate("/login");
                        }}
                      >
                        Logout
                      </button>
                    </li>
                  </ul>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

import { useState } from "react";
import api from "../services/api";
import { useNavigate, useLocation } from "react-router-dom";

export default function Login({ setUser }) {
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.identifier || !form.password) {
      return setError("Please enter your email/username and password.");
    }

    try {
      const res = await api.post("/auth/login", form);
      const { accessToken, refreshToken } = res.data.tokens;
      const user = res.data.user;

        sessionStorage.setItem("accessToken", accessToken);
        sessionStorage.setItem("refreshToken", refreshToken);
        sessionStorage.setItem("user", JSON.stringify(user));

      if (setUser) setUser(user);
      // navigate("/profile/me");
      if (user.role === "admin") {
      navigate("/admin");
    } else {
      navigate("/feed");
    }
    } catch (err) {
      const msg = err.response?.data?.error || "Login failed";
      setError(msg);
    }
  };

  return (
    <div className="container mt-5">
      <div className="card shadow p-4 mx-auto" style={{ maxWidth: "400px" }}>
        <h2 className="text-center text-primary mb-4">Log Into Hangout</h2>

        {/* Show success message if redirected from Register */}
        {location.state?.registered && (
          <div className="alert alert-success">
            Registration successful! Please log in below.
          </div>
        )}

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label className="form-label">Email or Username</label>
          <input
            type="text"
            className="form-control mb-3"
            value={form.identifier}
            onChange={(e) => setForm({ ...form, identifier: e.target.value })}
          />

          <label className="form-label">Password</label>
          <input
            type="password"
            className="form-control mb-3"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <button type="submit" className="btn btn-primary w-100 mb-3">
            Log In
          </button>

          <div className="text-center mb-3">
            <a href="/forgot" className="text-decoration-none">Forgot account?</a>
          </div>

          <hr />

          <button
            type="button"
            className="btn btn-success w-100"
            onClick={() => navigate("/register")}
          >
            Create new account
          </button>
        </form>
      </div>
    </div>
  );
}

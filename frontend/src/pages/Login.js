import { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email || !form.password) {
      return setError("Please enter both email and password.");
    }

    try {
      const res = await api.post("/auth/login", form);
      const { accessToken, refreshToken } = res.data.tokens;

      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);

      navigate("/profile/me");
    } catch (err) {
      const msg = err.response?.data?.error || "Login failed";
      setError(msg);
    }
  };

  return (
    <div className="container mt-5">
      <div className="card shadow p-4 mx-auto" style={{ maxWidth: "400px" }}>
        <h2 className="text-center text-primary mb-4">Log Into Facebook Clone</h2>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control mb-3"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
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

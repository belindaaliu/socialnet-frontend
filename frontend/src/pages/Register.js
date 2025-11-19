import { useState } from "react";
import api from "../services/api";

export default function Register() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    birthday: "",
    firstName: "",
    lastName: "",
    gender: "",
  });

  const [errors, setErrors] = useState({}); // field-level errors
  const [generalError, setGeneralError] = useState("");

  // Password validation
  const validatePassword = (password) => {
    const regex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[\W_]).{6,50}$/;
    return regex.test(password);
  };

  // Age validation
  const calculateAge = (birthday) => {
    const birthDate = new Date(birthday);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError("");

    // Client-side validations
    let newErrors = {};
    if (!form.username) newErrors.username = "Username is required.";
    if (!form.email) newErrors.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = "Invalid email format.";
    if (!form.password) newErrors.password = "Password is required.";
    else if (!validatePassword(form.password)) {
      newErrors.password =
        "Password must be 6-50 chars, include uppercase, lowercase, number, and special character.";
    }
    if (!form.birthday) newErrors.birthday = "Birthday is required.";
    else if (calculateAge(form.birthday) < 13) {
      newErrors.birthday = "You must be at least 13 years old to register.";
    }

    if (Object.keys(newErrors).length > 0) {
      return setErrors(newErrors);
    }

    try {
      await api.post("/auth/register", form);
      alert("Registration successful!");
    } catch (err) {
      const msg = err.response?.data?.error || "Registration failed";

      // Backend error handling
      if (msg.includes("Username")) {
        setErrors({ username: "Username already exists. Please choose another." });
      } else if (msg.includes("Email")) {
        setErrors({ email: "Email already registered. Try logging in or use a different email." });
      } else if (msg.includes("Invalid email format")) {
        setErrors({ email: "Please enter a valid email address." });
      } else {
        setGeneralError(msg);
      }
    }
  };

  return (
    <div className="container mt-5">
      <div className="card shadow p-4 mx-auto" style={{ maxWidth: "500px" }}>
        <h2 className="text-center mb-3">Create a new account</h2>
        <p className="text-center text-muted">It's quick and easy.</p>

        {generalError && <div className="alert alert-danger">{generalError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="row mb-2">
            <div className="col">
              <label className="form-label">First name</label>
              <input
                type="text"
                className="form-control"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />
            </div>
            <div className="col">
              <label className="form-label">Last name</label>
              <input
                type="text"
                className="form-control"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />
            </div>
          </div>

          <label className="form-label">
            Username <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            className={`form-control mb-2 ${errors.username ? "is-invalid" : ""}`}
            value={form.username}
            onChange={(e) => {
              setForm({ ...form, username: e.target.value });
              setErrors({ ...errors, username: "" });
            }}
          />
          {errors.username && <div className="invalid-feedback">{errors.username}</div>}

          <label className="form-label">
            Email <span className="text-danger">*</span>
          </label>
          <input
            type="email"
            className={`form-control mb-2 ${errors.email ? "is-invalid" : ""}`}
            value={form.email}
            onChange={(e) => {
              setForm({ ...form, email: e.target.value });
              setErrors({ ...errors, email: "" });
            }}
          />
          {errors.email && <div className="invalid-feedback">{errors.email}</div>}

          <label className="form-label">
            Password <span className="text-danger">*</span>
          </label>
          <input
            type="password"
            className={`form-control mb-2 ${errors.password ? "is-invalid" : ""}`}
            value={form.password}
            onChange={(e) => {
              setForm({ ...form, password: e.target.value });
              setErrors({ ...errors, password: "" });
            }}
          />
          {errors.password && <div className="invalid-feedback">{errors.password}</div>}

          <label className="form-label">
            Birthday <span className="text-danger">*</span>
          </label>
          <input
            type="date"
            className={`form-control mb-2 ${errors.birthday ? "is-invalid" : ""}`}
            value={form.birthday}
            onChange={(e) => {
              setForm({ ...form, birthday: e.target.value });
              setErrors({ ...errors, birthday: "" });
            }}
          />
          {errors.birthday && <div className="invalid-feedback">{errors.birthday}</div>}

          <label className="form-label">Gender</label>
          <div className="d-flex justify-content-between mb-3">
            {["Female", "Male", "Custom"].map((g) => (
              <div className="form-check" key={g}>
                <input
                  className="form-check-input"
                  type="radio"
                  name="gender"
                  value={g}
                  checked={form.gender === g}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                />
                <label className="form-check-label">{g}</label>
              </div>
            ))}
          </div>

          <button type="submit" className="btn btn-success w-100">
            Sign Up
          </button>
        </form>

        <p className="text-center mt-3">
          Already have an account? <a href="/login">Log in</a>
        </p>
      </div>
    </div>
  );
}

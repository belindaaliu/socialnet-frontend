import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const Admin = ({ user }) => {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user?.role === "admin") {
      api.get("/admin/users").then(res => setUsers(res.data));
    }
  }, [user]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const validatePassword = (password) => {
    // Example: at least 8 chars, one number
    const regex = /^(?=.*[0-9]).{8,}$/;
    return regex.test(password);
  };

  const createUser = async () => {
    if (!validatePassword(form.password)) {
      setMessage("Password must be at least 8 characters and contain a number.");
      return;
    }

    try {
      const res = await api.post("/admin/users", { ...form, role: "admin" }); // force admin role
      setUsers([...users, res.data]);
      setForm({ username: "", email: "", password: "" });
      setMessage("Admin user created successfully!");
    } catch (err) {
      setMessage("Failed to create admin user.");
    }
  };

  const deleteUser = async id => {
    await api.delete(`/admin/users/${id}`);
    setUsers(users.filter(u => u.id !== id));
  };

  if (!user || user.role !== "admin") {
    return <div className="alert alert-danger text-center mt-5">You are not authorised</div>;
  }

  return (
    <div className="container py-5">
      <h2 className="text-center mb-4">Admin Dashboard</h2>

      {/* Create Admin User Form */}
      <div className="card mb-4 shadow-sm">
        <div className="card-body">
          <h4 className="card-title mb-3">Create Admin User</h4>
          {message && <div className="alert alert-info">{message}</div>}
          <div className="row g-3">
            <div className="col-md-4">
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Username"
                className="form-control"
              />
            </div>
            <div className="col-md-4">
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email"
                className="form-control"
              />
            </div>
            <div className="col-md-4">
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Password (min 8 chars, include number)"
                className="form-control"
              />
            </div>
            <div className="col-md-3">
              <button onClick={createUser} className="btn btn-primary w-100">Create Admin</button>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card shadow-sm">
        <div className="card-body">
          <h4 className="card-title mb-3">All Users</h4>
          <table className="table table-striped table-hover">
            <thead>
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === "admin" ? "bg-danger" : "bg-secondary"}`}>
                      {u.role}
                    </span>
                  </td>
                  <td>
                    <div className="btn-group">
                      <button onClick={() => deleteUser(u.id)} className="btn btn-sm btn-outline-danger">
                        Delete
                      </button>
                      <Link to={`/admin/users/${u.id}`} className="btn btn-sm btn-outline-primary">
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Admin;

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement
} from "chart.js";
import { Pie, Bar, Line } from "react-chartjs-2";
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement
);


ChartJS.register(ArcElement, Tooltip, Legend);

const Admin = ({ user }) => {
  const [users, setUsers] = useState([]);
  const [flaggedPosts, setFlaggedPosts] = useState([]);
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (user?.role === "admin") {
      api.get("/admin/users").then(res => setUsers(res.data));
      api.get("/admin/flagged-posts").then(res => setFlaggedPosts(res.data));
    }
  }, [user]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const validatePassword = (password) => /^(?=.*[0-9]).{8,}$/.test(password);

  const createUser = async () => {
    if (!validatePassword(form.password)) {
      setMessage("Password must be at least 8 characters and contain a number.");
      return;
    }
    try {
      const res = await api.post("/admin/users", { ...form, role: "admin" });
      setUsers([...users, res.data]);
      setForm({ username: "", email: "", password: "" });
      setMessage("Admin user created successfully!");
    } catch {
      setMessage("Failed to create admin user.");
    }
  };

  const deleteUser = async id => {
    await api.delete(`/admin/users/${id}`);
    setUsers(users.filter(u => u.id !== id));
  };

  const acceptPost = async id => {
    await api.put(`/admin/flagged-posts/${id}/accept`);
    setFlaggedPosts(flaggedPosts.filter(p => p.id !== id));
  };

  const declinePost = async id => {
    await api.delete(`/admin/flagged-posts/${id}/decline`);
    setFlaggedPosts(flaggedPosts.filter(p => p.id !== id));
  };

  if (!user || user.role !== "admin") {
    return <div className="alert alert-danger text-center mt-5">You are not authorised</div>;
  }

  // Stats
  const totalUsers = users.length;
  const now = new Date();
  const usersThisMonth = users.filter(u => {
    const created = new Date(u.createdAt);
    return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
  }).length;
  const usersToday = users.filter(u => new Date(u.createdAt).toDateString() === now.toDateString()).length;

// Helper to calculate age from birthday
function calculateAge(birthday) {
  const birth = new Date(birthday);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

  // Age ranges for pie chart
  const ageRanges = { "13-18": 0, "18-24": 0, "24-34": 0, "34-44": 0, "45-60": 0, "60+": 0 };

users.forEach(u => {
  if (!u.birthday) return; // skip if no birthday
  const age = calculateAge(u.birthday);

  if (age >= 13 && age <= 18) ageRanges["13-18"]++;
  else if (age <= 24) ageRanges["18-24"]++;
  else if (age <= 34) ageRanges["24-34"]++;
  else if (age <= 44) ageRanges["34-44"]++;
  else if (age <= 60) ageRanges["45-60"]++;
  else if (age > 60) ageRanges["60+"]++;
});

const pieData = {
  labels: Object.keys(ageRanges),
  datasets: [
    {
      data: Object.values(ageRanges),
      backgroundColor: ["#FF6384","#36A2EB","#FFCE56","#4BC0C0","#9966FF","#FF9F40"]
    }
  ]
};

const genderCounts = users.reduce(
    (acc, u) => {
      if (u.gender === "Male") acc.male++;
      else if (u.gender === "female") acc.female++;
      else acc.other++;
      return acc;
    },
    { male: 0, female: 0, other: 0 }
  );

  const genderPieData = {
    labels: ["Male", "Female", "Other"],
    datasets: [
      {
        data: [genderCounts.male, genderCounts.female, genderCounts.other],
        backgroundColor: ["#4e73df", "#e83e8c", "#36b9cc"],
      },
    ],
  };

  // ***************************
  //  TOP CITIES BAR CHART
  // ***************************
  const cityCounts = {};
  users.forEach((u) => {
    if (!u.location) return;
    const c = u.location;
    cityCounts[c] = (cityCounts[c] || 0) + 1;
  });

  const topCities = Object.entries(cityCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const cityBarData = {
    labels: topCities.map((c) => c[0]),
    datasets: [
      {
        label: "Users",
        data: topCities.map((c) => c[1]),
        backgroundColor: "#1cc88a",
      },
    ],
  };

  // *************************************
  //  MONTHLY GROWTH LINE CHART
  // *************************************
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  const monthlyCounts = new Array(12).fill(0);

  users.forEach((u) => {
    const d = new Date(u.createdAt);
    monthlyCounts[d.getMonth()]++;
  });

  const growthData = {
    labels: months,
    datasets: [
      {
        label: "Monthly New Users",
        data: monthlyCounts,
        borderColor: "#4e73df",
        backgroundColor: "rgba(78,115,223,0.2)",
        fill: true,
      },
    ],
  };

  // Search
  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.location && u.location.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="container py-5">
      <h2 className="text-center mb-4">Admin Dashboard</h2>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-3" id="adminTabs" role="tablist">
        <li className="nav-item">
          <button className="nav-link active" id="stats-tab" data-bs-toggle="tab" data-bs-target="#stats" type="button" role="tab">Stats</button>
        </li>
        <li className="nav-item">
          <button className="nav-link" id="create-tab" data-bs-toggle="tab" data-bs-target="#create" type="button" role="tab">Create Admin</button>
        </li>
        <li className="nav-item">
          <button className="nav-link" id="users-tab" data-bs-toggle="tab" data-bs-target="#users" type="button" role="tab">All Users</button>
        </li>
        <li className="nav-item">
          <button className="nav-link" id="users-tab" data-bs-toggle="tab" data-bs-target="#flagged" type="button" role="tab">Flagged Posts</button>
        </li>
      </ul>

      <div className="tab-content">
        {/* Stats Tab */}
        <div className="tab-pane fade show active" id="stats" role="tabpanel">
          <div className="row mb-4 text-center">
            <div className="col-md-4"><div className="card shadow-sm"><div className="card-body"><h5>Total Users</h5><h3>{totalUsers}</h3></div></div></div>
            <div className="col-md-4"><div className="card shadow-sm"><div className="card-body"><h5>Joined This Month</h5><h3>{usersThisMonth}</h3></div></div></div>
            <div className="col-md-4"><div className="card shadow-sm"><div className="card-body"><h5>Joined Today</h5><h3>{usersToday}</h3></div></div></div>
          </div>
          {/* Charts 2 × 2 layout */}
          <div className="row">
            {/* AGE PIE CHART */}
            <div className="col-md-6 mb-4">
              <div className="card shadow-sm">
                <div className="card-body text-center">
                  <h4 className="card-title mb-3">Age Range Distribution</h4>
                  <div style={{ width: "60%", margin: "0 auto" }}>
                    <Pie data={pieData} />
                  </div>
                </div>
              </div>
            </div>

            {/* GENDER PIE CHART */}
            <div className="col-md-6 mb-4">
              <div className="card shadow-sm">
                <div className="card-body text-center">
                  <h4 className="card-title mb-3">Gender Distribution</h4>
                  <div style={{ width: "60%", margin: "0 auto" }}>
                    <Pie data={genderPieData} />
                  </div>
                </div>
              </div>
            </div>

            {/* TOP CITIES BAR CHART */}
            <div className="col-md-6 mb-4">
              <div className="card shadow-sm">
                <div className="card-body text-center">
                  <h4 className="card-title mb-3">Top 5 Cities</h4>
                  <div style={{ width: "90%", margin: "0 auto" }}>
                    <Bar data={cityBarData} />
                  </div>
                </div>
              </div>
            </div>

            {/* MONTHLY GROWTH LINE CHART */}
            <div className="col-md-6 mb-4">
              <div className="card shadow-sm">
                <div className="card-body text-center">
                  <h4 className="card-title mb-3">User Growth by Month</h4>
                  <div style={{ width: "90%", margin: "0 auto" }}>
                    <Line data={growthData} />
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Create Admin Tab */}
        <div className="tab-pane fade" id="create" role="tabpanel">
          <div className="card mb-4 shadow-sm">
            <div className="card-body">
              <h4 className="card-title mb-3">Create Admin User</h4>
              {message && <div className="alert alert-info">{message}</div>}
              <div className="row g-3">
                <div className="col-md-4">
                  <input name="username" value={form.username} onChange={handleChange} placeholder="Username" className="form-control" />
                </div>
                <div className="col-md-4">
                  <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" className="form-control" />
                </div>
                <div className="col-md-4">
                  <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password (min 8 chars, include number)" className="form-control" />
                </div>
                <div className="col-md-3">
                  <button onClick={createUser} className="btn btn-primary w-100">Create Admin</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Users Tab */}
        <div className="tab-pane fade" id="users" role="tabpanel">
          <div className="card shadow-sm">
            <div className="card-body">
              <h4 className="card-title mb-3">All Users</h4>
              <div className="mb-3">
                <input type="text" placeholder="Search by username, email, or location..." className="form-control" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <table className="table table-striped table-hover">
                <thead>
                  <tr>
                    <th>ID</th><th>Username</th><th>Email</th><th>City</th><th>Role</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.username}</td>
                      <td>{u.email}</td>
                      <td>{u.location || "—"}</td>
                      <td><span className={`badge ${u.role === "admin" ? "bg-danger" : "bg-secondary"}`}>{u.role}</span></td>
                      <td>
                        <div className="btn-group">
                          <button onClick={() => deleteUser(u.id)} className="btn btn-sm btn-outline-danger">Delete</button>
                          <Link to={`/admin/users/${u.id}`} className="btn btn-sm btn-outline-primary">Edit</Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan="6" className="text-center">No users found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>

{/* Flagged Posts Tab */}
<div className="tab-pane fade" id="flagged" role="tabpanel">
  <div className="card mb-4 shadow-sm">
    <div className="card-body">
      <h4 className="card-title mb-3">Flagged Posts</h4>

      {flaggedPosts.length === 0 ? (
        <div className="alert alert-info">No flagged posts at the moment.</div>
      ) : (
        <table className="table table-striped">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Content</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {flaggedPosts.map(post => (
              <tr key={post.id}>
                <td>{post.id}</td>
                <td>{post.user_id}</td>
                <td style={{ maxWidth: "400px" }}>{post.content}</td>
                <td>{new Date(post.created_at).toLocaleString()}</td>
                <td>
                  <button
                    onClick={() => acceptPost(post.id)}
                    className="btn btn-success btn-sm me-2"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => declinePost(post.id)}
                    className="btn btn-danger btn-sm"
                  >
                    Decline
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  </div>
</div>
    </div>
    </div>
  );
};

export default Admin;
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function AdminUserEdit({ user }) {
  const { id } = useParams();
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get(`/admin/users/${id}`);
        setForm({ ...res.data, password: "" }); // keep password blank
      } catch (err) {
        setMessage("Failed to load user.");
      }
    };
    if (user?.role === "admin") fetchUser();
  }, [id, user]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/users/${id}`, form);
      setMessage("User updated successfully!");
      navigate("/admin");
    } catch (err) {
      setMessage("Update failed.");
    }
  };

  const handleUploadPhoto = async () => {
    if (!file) return setMessage("Please select a photo first.");
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await api.post("/upload/profile-pic", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const updatedUser = { ...form, profilePic: res.data.url };
      setForm(updatedUser);
      setMessage("Profile photo updated!");
    } catch (err) {
      setMessage("Photo upload failed.");
    }
  };

  if (!user || user.role !== "admin") {
    return <div className="text-center mt-5">You are not authorised</div>;
  }

  if (!form.username) {
    return (
      <div className="text-center mt-5">{message || "Loading user..."}</div>
    );
  }

  return (
    <div
      className="container py-5"
      style={{
        backgroundImage: 'url("/back.jpg")',
        backgroundSize: "cover",
        minHeight: "100vh",
      }}
    >
      <div className="card mx-auto shadow-lg" style={{ maxWidth: "700px" }}>
        <div className="card-body">
          <div className="text-center mb-3">
            <img
              src={form.profilePic || "/default-avatar.png"}
              alt="Profile"
              className="rounded-circle mb-3"
              style={{ width: "120px", height: "120px", objectFit: "cover" }}
            />
            <div className="mb-3">
              <input
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
                className="form-control mb-2"
              />
              <button
                type="button"
                onClick={handleUploadPhoto}
                className="btn btn-secondary btn-sm"
              >
                Upload New Photo
              </button>
            </div>
          </div>

          <h2 className="text-center mb-4">Edit User</h2>

          {message && (
            <div className="alert alert-info text-center">{message}</div>
          )}

          <form onSubmit={handleUpdate}>
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input
                name="username"
                value={form.username || ""}
                onChange={handleChange}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                name="email"
                value={form.email || ""}
                onChange={handleChange}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">New Password</label>
              <input
                type="password"
                name="password"
                value={form.password || ""}
                onChange={handleChange}
                className="form-control"
                placeholder="Leave blank to keep current"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">First Name</label>
              <input
                name="firstName"
                value={form.firstName || ""}
                onChange={handleChange}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Last Name</label>
              <input
                name="lastName"
                value={form.lastName || ""}
                onChange={handleChange}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Birthday</label>
              <input
                type="date"
                name="birthday"
                value={form.birthday || ""}
                onChange={handleChange}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Gender</label>
              <select
                name="gender"
                value={form.gender || ""}
                onChange={handleChange}
                className="form-select"
              >
                <option value="">Select</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Custom">Custom</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Custom Gender</label>
              <input
                name="customGender"
                value={form.customGender || ""}
                onChange={handleChange}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Mobile</label>
              <input
                name="mobile"
                value={form.mobile || ""}
                onChange={handleChange}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Bio</label>
              <textarea
                name="bio"
                rows="3"
                value={form.bio || ""}
                onChange={handleChange}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Location</label>
              <input
                name="location"
                value={form.location || ""}
                onChange={handleChange}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Role</label>
              <select
                name="role"
                value={form.role || "user"}
                onChange={handleChange}
                className="form-select"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary w-100">
              Save Changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

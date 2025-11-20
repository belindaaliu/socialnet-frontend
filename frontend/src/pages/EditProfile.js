import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

export default function Profile() {
  const { id } = useParams(); // grabs :id from URL
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null); // for profile photo upload

  const isOwner = !id; // true if viewing /profile/me

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = id
          ? await api.get(`/users/${id}`) // public profile
          : await api.get("/users/me");   // current user
        setUser(res.data.user);
        setForm(res.data.user);
      } catch (err) {
        setMessage("Failed to load profile.");
      }
    };

    fetchProfile();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!isOwner) return;

    try {
      await api.put(`/users/${user.id}`, form);
      setMessage("Profile updated successfully!");
    } catch (err) {
      setMessage("Update failed.");
    }
  };

  const handleUploadPhoto = async () => {
    if (!file) return setMessage("Please select a photo first.");
    const formData = new FormData();
    formData.append("image", file); // must match multer field name

    try {
      const res = await api.post("/upload/profile-pic", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Update local state + localStorage
      const updatedUser = { ...user, profilePic: res.data.url };
      setUser(updatedUser);
      setForm(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setMessage("Profile photo updated!");
    } catch (err) {
      setMessage("Photo upload failed.");
    }
  };

  if (!user) {
    return (
      <div className="text-center mt-5">
        {message || "Loading profile..."}
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <div className="card shadow p-4 mx-auto" style={{ maxWidth: "600px" }}>
        <div className="text-center mb-4">
        
          <img
            src={user.profilePic || "/default-avatar.png"}
            alt="Profile"
            className="rounded-circle mb-3"
            style={{ width: "120px", height: "120px", objectFit: "cover" }}
          />
          {isOwner && (
            <div className="mb-3">
              <input
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
              />
              <button
                type="button"
                className="btn btn-secondary mt-2"
                onClick={handleUploadPhoto}
              >
                Upload New Photo
              </button>
            </div>
          )}
        </div>

        <h2 className="text-center mb-4">
          {isOwner ? "Your Profile" : `${user.firstName}'s Profile`}
        </h2>
        {message && <div className="alert alert-info">{message}</div>}

        <form onSubmit={handleUpdate}>
          <label className="form-label">First Name</label>
          <input
            type="text"
            className="form-control mb-2"
            value={form.firstName || ""}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            disabled={!isOwner}
          />

          <label className="form-label">Last Name</label>
          <input
            type="text"
            className="form-control mb-2"
            value={form.lastName || ""}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            disabled={!isOwner}
          />

          <label className="form-label">Gender</label>
          <select
            className="form-select mb-2"
            value={form.gender || ""}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
            disabled={!isOwner}
          >
            <option value="">Select</option>
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Custom">Custom</option>
          </select>

          <label className="form-label">Pronoun</label>
          <input
            type="text"
            className="form-control mb-2"
            value={form.pronoun || ""}
            onChange={(e) => setForm({ ...form, pronoun: e.target.value })}
            disabled={!isOwner}
          />

          <label className="form-label">Custom Gender</label>
          <input
            type="text"
            className="form-control mb-2"
            value={form.customGender || ""}
            onChange={(e) => setForm({ ...form, customGender: e.target.value })}
            disabled={!isOwner}
          />

          <label className="form-label">Mobile</label>
          <input
            type="text"
            className="form-control mb-2"
            value={form.mobile || ""}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            disabled={!isOwner}
          />

          <label className="form-label">Bio</label>
          <textarea
            className="form-control mb-2"
            rows="3"
            value={form.bio || ""}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            disabled={!isOwner}
          />

          <label className="form-label">Location</label>
          <input
            type="text"
            className="form-control mb-3"
            value={form.location || ""}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            disabled={!isOwner}
          />

          {isOwner && (
            <button type="submit" className="btn btn-primary w-100">
              Update Profile
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

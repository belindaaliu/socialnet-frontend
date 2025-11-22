import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function EditProfile({ user }) {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const navigate = useNavigate();

  const isOwner = !id; // editing own profile if no id in URL

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = id
          ? await api.get(`/users/${id}`)
          : await api.get("/users/me");
        setProfile(res.data.user);
        setForm(res.data.user);
      } catch (err) {
        setMessage("Failed to load profile.");
      }
    };
    fetchProfile();
  }, [id]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!isOwner) return;

    try {
      await api.put(`/users/${profile.id}`, form);
      setMessage("Profile updated successfully!");

      // Redirect based on role (safe check)
      if (user && user.role === "admin") {
        navigate("/admin"); // admin dashboard
      } else {
        navigate("/profile/me"); // normal user profile
      }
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

      const updatedUser = { ...profile, profilePic: res.data.url };
      setProfile(updatedUser);
      setForm(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setMessage("Profile photo updated!");
    } catch (err) {
      setMessage("Photo upload failed.");
    }
  };

  if (!profile) {
    return (
      <div className="text-center mt-5">
        {message || "Loading profile..."}
      </div>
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
      <div className="card mx-auto shadow-lg" style={{ maxWidth: "600px" }}>
        <div className="card-body">
          <div className="text-center mb-3">
            <img
              src={profile.profilePic || "/default-avatar.png"}
              alt="Profile"
              className="rounded-circle mb-3"
              style={{ width: "120px", height: "120px", objectFit: "cover" }}
            />
            {isOwner && (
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
            )}
          </div>

          <h2 className="text-center mb-4">
            {isOwner ? "Edit Your Profile" : `${profile.firstName}'s Profile`}
          </h2>

          {message && (
            <div className="alert alert-info text-center">{message}</div>
          )}

          <form onSubmit={handleUpdate}>
            {/* Always editable for both */}
            <div className="mb-3">
              <label className="form-label">First Name</label>
              <input
                name="firstName"
                value={form.firstName || ""}
                onChange={handleChange}
                disabled={!isOwner}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Last Name</label>
              <input
                name="lastName"
                value={form.lastName || ""}
                onChange={handleChange}
                disabled={!isOwner}
                className="form-control"
              />
            </div>

            {/* Only for normal users (safe check) */}
            {profile?.role !== "admin" && (
          <>
            <div className="mb-3">
              <label className="form-label">Gender</label>
              <select
                name="gender"
                value={form.gender || ""}
                onChange={handleChange}
                disabled={!isOwner}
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
                disabled={!isOwner}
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
                disabled={!isOwner}
                className="form-control"
              />
            </div>
          </>
        )}


            {/* Shared fields for both admin and user */}
            <div className="mb-3">
              <label className="form-label">Mobile</label>
              <input
                name="mobile"
                value={form.mobile || ""}
                onChange={handleChange}
                disabled={!isOwner}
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
                disabled={!isOwner}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Location</label>
              <input
                name="location"
                value={form.location || ""}
                onChange={handleChange}
                disabled={!isOwner}
                className="form-control"
              />
            </div>

            {isOwner && (
              <button type="submit" className="btn btn-primary w-100">
                Update Profile
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

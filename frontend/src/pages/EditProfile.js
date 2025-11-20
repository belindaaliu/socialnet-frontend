import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Profile() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const navigate = useNavigate();

  const isOwner = !id;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = id
          ? await api.get(`/users/${id}`)
          : await api.get("/users/me");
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
      navigate("/profile/me");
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
      <div style={{ textAlign: "center", marginTop: "5rem" }}>
        {message || "Loading profile..."}
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundImage: 'url("/back.jpg")',
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        minHeight: "100vh",
        paddingTop: "50px",
        paddingBottom: "50px",
      }}
    >
      <div
        style={{
          maxWidth: "600px",
          margin: "0 auto",
          backgroundColor: "rgba(255, 255, 255, 0.9)",
          borderRadius: "10px",
          boxShadow: "0 0 10px rgba(0,0,0,0.2)",
          padding: "30px",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <img
            src={user.profilePic || "/default-avatar.png"}
            alt="Profile"
            style={{
              width: "120px",
              height: "120px",
              objectFit: "cover",
              borderRadius: "50%",
              marginBottom: "15px",
            }}
          />
          {isOwner && (
            <div style={{ marginBottom: "15px" }}>
              <input
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
              />
              <button
                type="button"
                onClick={handleUploadPhoto}
                style={{
                  marginTop: "10px",
                  padding: "8px 16px",
                  backgroundColor: "#6c757d",
                  color: "#fff",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Upload New Photo
              </button>
            </div>
          )}
        </div>

        <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
          {isOwner ? "Your Profile" : `${user.firstName}'s Profile`}
        </h2>
        {message && (
          <div
            style={{
              backgroundColor: "#e9f5ff",
              padding: "10px",
              borderRadius: "5px",
              marginBottom: "15px",
              textAlign: "center",
            }}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleUpdate}>
          <label>First Name</label>
          <input
            type="text"
            value={form.firstName || ""}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            disabled={!isOwner}
            style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
          />

          <label>Last Name</label>
          <input
            type="text"
            value={form.lastName || ""}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            disabled={!isOwner}
            style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
          />

          <label>Gender</label>
          <select
            value={form.gender || ""}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
            disabled={!isOwner}
            style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
          >
            <option value="">Select</option>
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Custom">Custom</option>
          </select>

          <label>Custom Gender</label>
          <input
            type="text"
            value={form.customGender || ""}
            onChange={(e) =>
              setForm({ ...form, customGender: e.target.value })
            }
            disabled={!isOwner}
            style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
          />

          <label>Mobile</label>
          <input
            type="text"
            value={form.mobile || ""}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            disabled={!isOwner}
            style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
          />

          <label>Bio</label>
          <textarea
            rows="3"
            value={form.bio || ""}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            disabled={!isOwner}
            style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
          />

          <label>Location</label>
          <input
            type="text"
            value={form.location || ""}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            disabled={!isOwner}
            style={{ width: "100%", marginBottom: "15px", padding: "8px" }}
          />

          {isOwner && (
            <button
              type="submit"
              style={{
                width: "100%",
                padding: "10px",
                backgroundColor: "#007bff",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Update Profile
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

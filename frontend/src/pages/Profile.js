import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/users/me"); // current logged-in user
        setUser(res.data.user);
      } catch (err) {
        setMessage("Failed to load profile.");
      }
    };
    fetchProfile();
  }, []);

  if (!user) {
    return (
      <div className="text-center mt-5">
        {message || "Loading profile..."}
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundImage: 'url("/back.jpg")',   // background from public folder
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        minHeight: "100vh",
        paddingTop: "50px",
        paddingBottom: "50px",
      }}
    >
      <div
        className="card shadow p-4 mx-auto"
        style={{
          maxWidth: "600px",
          backgroundColor: "rgba(255, 255, 255, 0.9)", // semi-transparent card
          borderRadius: "10px",
          boxShadow: "0 0 10px rgba(0,0,0,0.2)",
        }}
      >
        <div className="text-center mb-4">
          <img
            src={user.profilePic || "/default-avatar.png"}
            alt="Profile"
            className="rounded-circle"
            style={{ width: "120px", height: "120px", objectFit: "cover" }}
          />
          <h2>{user.firstName} {user.lastName}</h2>
          <p className="text-muted">@{user.username}</p>
        </div>

        <p><strong>Gender:</strong> {user.gender}</p>
        <p><strong>Mobile:</strong> {user.mobile}</p>
        <p><strong>Location:</strong> {user.location}</p>
        <p><strong>Bio:</strong> {user.bio}</p>

        <div className="text-center mt-3">
          <Link to="/profile/edit" className="btn btn-primary">
            Edit Profile
          </Link>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import Post from "./Post";

export default function Profile() {
  const { id } = useParams(); // if present, viewing someone else's profile
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("posts");
  const [isFriend, setIsFriend] = useState(false);
  const [posts, setPosts] = useState([]);
  const isOwner = !id;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = id
          ? await api.get(`/users/${id}`) // visiting someone else's profile
          : await api.get("/users/me"); // viewing own profile

        setUser(res.data.user);
        setIsFriend(res.data.user.isFriend || false); // backend should return this

        const postsRes = id
          ? await api.get(`/users/${id}/posts`)
          : await api.get("/users/me/posts");

        setPosts(postsRes.data.posts);
      } catch (err) {
        setMessage("Failed to load profile.");
      }
    };
    fetchProfile();
  }, [id]);

  const sendFriendRequest = async () => {
    try {
      await api.post(`/friends/request/${id}`);
      setMessage("Friend request sent!");
    } catch (err) {
      setMessage("Failed to send request.");
    }
  };

  if (!user) {
    return (
      <div className="text-center mt-5">{message || "Loading profile..."}</div>
    );
  }

  return (
    <div
      style={{
        backgroundImage: 'url("/back.jpg")',
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
        minHeight: "100vh",
        paddingTop: "50px",
        paddingBottom: "50px",
      }}
    >
      <div
        className="card shadow p-4 mx-auto"
        style={{
          maxWidth: "700px",
          backgroundColor: "rgba(255, 255, 255, 0.9)",
          borderRadius: "10px",
          boxShadow: "0 0 10px rgba(0,0,0,0.2)",
        }}
      >
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <img
              src={user.profilePic || "/default-avatar.png"}
              alt="Profile"
              className="rounded-circle"
              style={{ width: "120px", height: "120px", objectFit: "cover" }}
            />
            <h2>
              {user.firstName} {user.lastName}
            </h2>
            <p className="text-muted">@{user.username}</p>
          </div>
          <div>
            {isOwner ? (
              <Link to="/profile/edit" className="btn btn-outline-primary">
                Edit Profile
              </Link>
            ) : !isFriend ? (
              <button className="btn btn-success" onClick={sendFriendRequest}>
                Send Friend Request
              </button>
            ) : null}
          </div>
        </div>

        {/* Tabs */}
        {isOwner || isFriend ? (
          <>
            <div className="nav nav-tabs mb-3">
              <button
                className={`nav-link ${activeTab === "posts" ? "active" : ""}`}
                onClick={() => setActiveTab("posts")}
              >
                Posts
              </button>
              <button
                className={`nav-link ${activeTab === "about" ? "active" : ""}`}
                onClick={() => setActiveTab("about")}
              >
                About
              </button>
              <button
                className={`nav-link ${
                  activeTab === "friends" ? "active" : ""
                }`}
                onClick={() => setActiveTab("friends")}
              >
                Friends
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === "posts" && (
              <div>
                {posts.length === 0 ? (
                    <p>No posts yet.</p>
                  ) : (
                    posts
                      .filter((post) => post.status === "approved" && post.parent_id === null)   // only approved
                      .map((post) => (
                        <Post key={post.id} post={post} onLikeUpdate={() => {}} />
                      ))
                  )}

              </div>
            )}

            {activeTab === "about" && (
              <div>
                <p>
                  <strong>Gender:</strong> {user.gender}
                </p>
                <p>
                  <strong>Mobile:</strong> {user.mobile}
                </p>
                <p>
                  <strong>Location:</strong> {user.location}
                </p>
                <p>
                  <strong>Bio:</strong> {user.bio}
                </p>
              </div>
            )}

            {activeTab === "friends" && (
              <div className="row">
                {user.friends && user.friends.length > 0 ? (
                  user.friends.map((friend) => (
                    <div key={friend.id} className="col-4 text-center mb-3">
                      <Link to={`/profile/${friend.id}`}>
                        <img
                          src={friend.profilePic || "/default-avatar.png"}
                          alt={friend.firstName}
                          className="rounded-circle"
                          style={{
                            width: "80px",
                            height: "80px",
                            objectFit: "cover",
                          }}
                        />
                        <p>{friend.firstName}</p>
                      </Link>
                    </div>
                  ))
                ) : (
                  <p>No friends yet.</p>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="text-center">
            <p>This profile is private. Send a friend request to view more.</p>
          </div>
        )}

        {message && (
          <div className="alert alert-info mt-3 text-center">{message}</div>
        )}
      </div>
    </div>
  );
}
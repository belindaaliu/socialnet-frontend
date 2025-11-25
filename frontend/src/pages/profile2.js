import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import Post from "./Post";

export default function Profile() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("posts");
  const [isFriend, setIsFriend] = useState(false);
   const [friendStatus, setFriendStatus] = useState(null); 
  const [posts, setPosts] = useState([]);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const profileId = id ? parseInt(id) : null;
  const isOwner = currentUser && (!id || profileId === currentUser.id);

  // Fetch current user info
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await api.get("/users/me");
        setCurrentUser(res.data.user);
      } catch (err) {
        console.error("Failed to load current user", err);
      }
    };
    fetchCurrentUser();
  }, []);

  // Fetch profile and posts
  useEffect(() => {
    if (!currentUser) return;

    const fetchProfile = async () => {
      try {
        const res = isOwner
          ? await api.get("/users/me")
          : await api.get(`/users/${id}`);

        setUser(res.data.user);
        setIsFriend(res.data.isFriend || false);
        setFriendStatus(res.data.friendStatus || null);

        const postsRes = isOwner
          ? await api.get("/users/me/posts")
          : await api.get(`/users/${id}/posts`);
        setPosts(postsRes.data.posts);
      } catch (err) {
        setMessage("Failed to load profile.");
      }
    };
    fetchProfile();
  }, [id, currentUser, isOwner]);

  // Live search for friends as you type
  useEffect(() => {
  if (!query) {
    setResults([]);
    return;
  }

  const delayDebounceFn = setTimeout(async () => {
    try {
      let res;
      if (activeTab === "friends") {
        // ✅ Search only among friends of the profile
        res = await api.get(`/friends/${user.id}/search?q=${query}`);
      } else {
        // fallback, e.g., search all users
        res = await api.get(`/users/search?q=${query}`);
      }
      setResults(res.data.users);
    } catch (err) {
      console.error("Search failed", err);
    }
  }, 300);

  return () => clearTimeout(delayDebounceFn);
}, [query, activeTab, user]);


  const connect = async (userId) => {
    try {
      await api.post(`/friends/connect/${userId}`);
      setResults((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, friendStatus: "pending" } : u
        )
      );
    } catch (err) {
      console.error("Connect failed", err);
    }
  };

  const unfollow = async (userId) => {
    try {
      await api.delete(`/friends/unfollow/${userId}`);
      if (results.length > 0) setResults((prev) => prev.filter(u => u.id !== userId));
      if (user && user.id === userId) setIsFriend(false);
      setFriendStatus("none");
    } catch (err) {
      console.error("Unfollow failed", err);
    }
  };

//  Added acceptRequest function to handle incoming friend requests
  const acceptRequest = async (userId) => {
    try {
      await api.post("/friends/request", { action: "accept", requesterId: userId });
      setIsFriend(true);
      setFriendStatus("accepted");
    } catch (err) {
      console.error("Accept request failed", err);
    }
  };

  const sendFriendRequest = async () => {
    try {
      await api.post(`/friends/request`, { action: "send", receiverId: id });
      setMessage("Friend request sent!");
      setFriendStatus("pending");
    } catch (err) {
      setMessage("Failed to send request.");
    }
  };

  if (!user) {
    return <div className="text-center mt-5">{message || "Loading profile..."}</div>;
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
          maxWidth: "1000px",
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
            <h2>{user.firstName} {user.lastName}</h2>
            <p className="text-muted">@{user.username}</p>
          </div>
          <div>
            {isOwner ? (
              <Link to="/profile/edit" className="btn btn-outline-primary">Edit Profile</Link>
            ) : friendStatus === "accepted" ? (
              <button className="btn btn-outline-danger" onClick={() => unfollow(user.id)}>Unfollow</button>
            ) : friendStatus === "pending" ? (
              <button className="btn btn-secondary" disabled>Pending</button>
            ) : friendStatus === "received" ? (
              <button className="btn btn-primary" onClick={acceptRequest}>Accept Request</button>
            ) : (
              <button className="btn btn-success" onClick={sendFriendRequest}>Send Friend Request</button>
            )}

          </div>
        </div>

        {/* Tabs */}
        {isOwner || isFriend || friendStatus === "accepted" ? (
          <>
            <div className="nav nav-tabs mb-3">
              <button className={`nav-link ${activeTab === "posts" ? "active" : ""}`} onClick={() => setActiveTab("posts")}>Posts</button>
              <button className={`nav-link ${activeTab === "about" ? "active" : ""}`} onClick={() => setActiveTab("about")}>About</button>
              <button className={`nav-link ${activeTab === "friends" ? "active" : ""}`} onClick={() => setActiveTab("friends")}>Friends</button>
            </div>

            {/* Tab Content */}
            {activeTab === "posts" && (
              <div>
                {posts.length === 0 ? <p>No posts yet.</p> :
                  posts
                    .filter(post => post.status === "approved" && post.parent_id === null)
                    .map(post => <Post key={post.id} post={post} onLikeUpdate={() => {}} />)
                }
              </div>
            )}

            {activeTab === "about" && (
              <div>
                <p><strong>Gender:</strong> {user.gender}</p>
                <p><strong>Mobile:</strong> {user.mobile}</p>
                <p><strong>Location:</strong> {user.location}</p>
                <p><strong>Bio:</strong> {user.bio}</p>
              </div>
            )}

            {activeTab === "friends" && (
              <div className="container">
                {/* Search box */}
                <div className="input-group mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search by username or name"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>

                {/* Search results */}
                {results.length > 0 && (
                  <ul className="list-group mb-4">
                    {results.map((u) => {
                      const showConnect = currentUser && u.id !== currentUser.id && u.friendStatus !== "accepted";
                      const displayName = u.firstName || u.username;
                      return (
                        <li key={u.id} className="list-group-item d-flex justify-content-between align-items-center">
                          <div>
                            <img
                              src={u.profilePic || "/default-avatar.png"}
                              alt={displayName}
                              style={{ width: 32, height: 32, borderRadius: "50%", marginRight: 8 }}
                            />
                            <Link to={`/profile/${u.id}`} className="text-decoration-none">
                              {displayName}
                            </Link>
                          </div>

                          {showConnect ? (
                            u.friendStatus === "pending" ? (
                              <button className="btn btn-secondary btn-sm" disabled>Pending</button>
                            ) : (
                              <button className="btn btn-outline-success btn-sm" onClick={() => connect(u.id)}>Connect</button>
                            )
                          ) : u.friendStatus === "accepted" ? (
                            <button className="btn btn-outline-danger btn-sm" onClick={() => unfollow(u.id)}>Unfollow</button>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                )}

                {/* Existing friends grid */}
                <div className="row">
                  {user.friends && user.friends.length > 0 ? (
                    user.friends.map((friend) => (
                      <div key={friend.id} className="col-4 text-center mb-3">
                        <Link to={`/profile/${friend.id}`}>
                          <img
                            src={friend.profilePic || "/default-avatar.png"}
                            alt={friend.firstName || friend.username}
                            className="rounded-circle"
                            style={{ width: 80, height: 80, objectFit: "cover" }}
                          />
                          <p>{friend.firstName || friend.username}</p>
                        </Link>
                      </div>
                    ))
                  ) : <p>No friends yet.</p>}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center">
            <p>This profile is private. Send a friend request to view more.</p>
          </div>
        )}

        {message && <div className="alert alert-info mt-3 text-center">{message}</div>}
      </div>
    </div>
  );
}

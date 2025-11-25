// import { useState, useEffect } from "react";
// import { useParams, Link } from "react-router-dom";
// import api from "../services/api";
// import Post from "./Post";

// export default function Profile() {
//   const { id } = useParams();
//   const [user, setUser] = useState(null);
//   const [currentUser, setCurrentUser] = useState(null);
//   const [message, setMessage] = useState("");
//   const [activeTab, setActiveTab] = useState("posts");

//   // friendStatus values: "none", "pending" (sent), "received" (incoming), "accepted"
//   const [friendStatus, setFriendStatus] = useState("none");
//   const [posts, setPosts] = useState([]);

//   const [query, setQuery] = useState("");
//   const [results, setResults] = useState([]);

//   // --- Helper Logic Moved Up ---
//   // FIX 1: Defined isOwner here so it can be used in useEffects below
//   const isOwner = currentUser && user && (currentUser.id === user.id);

//   // 1. Fetch Current Logged in User
//   useEffect(() => {
//     const fetchCurrentUser = async () => {
//       try {
//         const res = await api.get("/users/me");
//         setCurrentUser(res.data.user);
//       } catch (err) {
//         console.error("Failed to load current user", err);
//       }
//     };
//     fetchCurrentUser();
//   }, []);

//   // 2. Fetch Profile Data
//   useEffect(() => {
//     if (!currentUser) return;

//     const fetchProfile = async () => {
//       try {
//         // Determine if we are viewing "me" or an "id"
//         const isMe = !id || parseInt(id) === currentUser.id;
//         const endpoint = isMe ? "/users/me" : `/users/${id}`;

//         const res = await api.get(endpoint);
//         setUser(res.data.user);

//         // Set status
//         if (isMe) {
//           setFriendStatus(null);
//         } else {
//           setFriendStatus(res.data.friendStatus || "none");
//         }

//         // VISIBILITY LOGIC:
//         const isAccepted = res.data.friendStatus === "accepted";

//         if (isMe || isAccepted) {
//           const postsEndpoint = isMe ? "/users/me/posts" : `/users/${id}/posts`;
//           const postsRes = await api.get(postsEndpoint);
//           setPosts(postsRes.data.posts);
//         } else {
//           setPosts([]);
//         }

//       } catch (err) {
//         setMessage("Failed to load profile.");
//         console.error(err);
//       }
//     };
//     fetchProfile();
//   }, [id, currentUser]);

//   // 3. Search Logic
//   useEffect(() => {
//     if (!query) { setResults([]); return; }

//     // FIX 2: Check if 'user' is loaded to prevent "cannot read id of null"
//     if (!user && activeTab === "friends") return;

//     const delayDebounceFn = setTimeout(async () => {
//       try {
//         let res;
//         if (activeTab === "friends") {
//           if (isOwner) {
//             // Owner searches all users
//             res = await api.get(`/users/search?q=${query}`);
//           } else {
//             // Viewing someone else: search only their friends
//             res = await api.get(`/friends/${user.id}/search?q=${query}`);
//           }
//         } else {
//           // fallback for other tabs
//           res = await api.get(`/users/search?q=${query}`);
//         }
//         setResults(res.data.users || []); // Safety fallback to empty array
//       } catch (err) {
//         console.error("Search failed", err);
//       }
//     }, 300);

//     return () => clearTimeout(delayDebounceFn);
//     // FIX 3: Added missing dependencies to array
//   }, [query, activeTab, isOwner, user]);


//   // --- Button Actions ---

//   // FIX 4: Updated to accept an optional targetId. 
//   // If targetId is passed (from search list), use it. Otherwise use current profile user.id.
//   const connect = async (targetId = null) => {
//     const idToConnect = targetId || user.id; 
//     try {
//       await api.post(`/friends/connect/${idToConnect}`);
      
//       // Only update main UI state if we acted on the main profile user
//       if (!targetId || targetId === user.id) {
//         setFriendStatus("pending");
//       } else {
//         // Optional: You might want to update the search result item UI here locally
//         // by mapping through 'results' and updating status, to avoid a refetch.
//         alert("Request sent!");
//       }
//     } catch (err) {
//       console.error("Connect failed", err);
//       setMessage("Failed to send request.");
//     }
//   };

//   const removeConnection = async (targetId = null) => {
//     const idToRemove = targetId || user.id;
//     try {
//       await api.delete(`/friends/unfollow/${idToRemove}`);
      
//       if (!targetId || targetId === user.id) {
//          setFriendStatus("none");
//          setPosts([]); 
//       } else {
//          alert("Connection removed.");
//       }
//     } catch (err) {
//       console.error("Remove failed", err);
//     }
//   };

//   const acceptRequest = async () => {
//     try {
//       await api.patch(`/friends/accept/${user.id}`);
//       setFriendStatus("accepted");
//       setMessage("Friend request accepted!");
//       const postsRes = await api.get(`/users/${user.id}/posts`);
//       setPosts(postsRes.data.posts);
//     } catch (err) {
//       console.error("Accept failed", err);
//       setMessage("Failed to accept request.");
//     }
//   };

//   // --- Render Helpers ---

//   const canViewProfile = isOwner || friendStatus === "accepted";

//   const renderActionButton = () => {
//     if (isOwner) {
//       return (
//         <Link to="/profile/edit" className="btn btn-outline-primary">
//           Edit Profile
//         </Link>
//       );
//     }

//     switch (friendStatus) {
//       case "accepted":
//         return <button className="btn btn-outline-danger" onClick={() => removeConnection()}>Unfollow</button>;
//       case "pending":
//         return <button className="btn btn-danger" onClick={() => removeConnection()}>Delete Request</button>;
//       case "received":
//         return <button className="btn btn-primary" onClick={acceptRequest}>Accept</button>;
//       case "none":
//       default:
//         return <button className="btn btn-outline-success" onClick={() => connect()}>Connect</button>;
//     }
//   };

//   if (!user) return <div className="text-center mt-5">Loading...</div>;

//   return (
//     <div style={{
//         backgroundImage: 'url("/back.jpg")', backgroundSize: "cover",
//         minHeight: "100vh", paddingTop: "50px", paddingBottom: "50px",
//       }}>
//       <div className="card shadow p-4 mx-auto"
//         style={{ maxWidth: "1000px", backgroundColor: "rgba(255, 255, 255, 0.95)", borderRadius: "10px" }}>
        
//         {/* Header */}
//         <div className="d-flex justify-content-between align-items-center mb-4">
//           <div className="d-flex align-items-center">
//             <img src={user.profilePic || "/default-avatar.png"} alt="Profile"
//               className="rounded-circle me-3" style={{ width: "120px", height: "120px", objectFit: "cover" }} />
//             <div>
//               <h2>{user.firstName} {user.lastName}</h2>
//               <p className="text-muted mb-0">@{user.username}</p>
              
//               {!isOwner && friendStatus === "pending" && <small className="text-warning">Request Pending</small>}
//               {!isOwner && friendStatus === "received" && <small className="text-info">Request Received</small>}
//             </div>
//           </div>
          
//           <div>{renderActionButton()}</div>
//         </div>

//         {message && <div className="alert alert-info">{message}</div>}
//         <hr />

//         {/* Content Section */}
//         {canViewProfile ? (
//           <>
//             <div className="nav nav-tabs mb-3">
//               <button className={`nav-link ${activeTab === "posts" ? "active" : ""}`} onClick={() => setActiveTab("posts")}>Posts</button>
//               <button className={`nav-link ${activeTab === "about" ? "active" : ""}`} onClick={() => setActiveTab("about")}>About</button>
//               <button className={`nav-link ${activeTab === "friends" ? "active" : ""}`} onClick={() => setActiveTab("friends")}>Friends</button>
//             </div>

//             {/* Posts Tab */}
//             {activeTab === "posts" && (
//               <div>
//                 {posts.length === 0 ? <p className="text-center text-muted">No posts available.</p> :
//                   posts.filter(p => p.status === "approved" && !p.parent_id)
//                         .map(p => <Post key={p.id} post={p} onLikeUpdate={() => {}} />)
//                 }
//               </div>
//             )}

//             {/* About Tab */}
//             {activeTab === "about" && (
//               <div>
//                 <p><strong>Bio:</strong> {user.bio}</p>
//                 <p><strong>Location:</strong> {user.location}</p>
//                 <p><strong>Gender:</strong> {user.gender}</p>
//               </div>
//             )}

//             {/* Friends Tab */}
//              {activeTab === "friends" && (
//               <div className="container">
//                 {/* Search box */}
//                 <div className="input-group mb-3">
//                   <input
//                     type="text"
//                     className="form-control"
//                     placeholder="Search by username or name"
//                     value={query}
//                     onChange={(e) => setQuery(e.target.value)}
//                   />
//                 </div>

//                 {/* Search results */}
//                 {results.length > 0 && (
//                   <ul className="list-group mb-4">
//                     {results.map((u) => {
//                       // Check logic to show buttons in search results
//                       const showConnect = currentUser && u.id !== currentUser.id;
//                       const displayName = u.firstName || u.username;
                      
//                       return (
//                         <li key={u.id} className="list-group-item d-flex justify-content-between align-items-center">
//                           <div className="d-flex align-items-center">
//                             <img
//                               src={u.profilePic || "/default-avatar.png"}
//                               alt={displayName}
//                               style={{ width: 32, height: 32, borderRadius: "50%", marginRight: 8 }}
//                             />
//                             <Link to={`/profile/${u.id}`} className="text-decoration-none text-dark">
//                               {displayName}
//                             </Link>
//                           </div>

//                           {showConnect && (
//                              u.friendStatus === "pending" ? (
//                                 <button className="btn btn-secondary btn-sm" disabled>Pending</button>
//                              ) : u.friendStatus === "accepted" ? (
//                                 // FIX 5: Call removeConnection (not unfollow) with specific ID
//                                 <button className="btn btn-outline-danger btn-sm" onClick={() => removeConnection(u.id)}>Unfollow</button>
//                              ) : (
//                                 // FIX 6: Call connect with specific ID
//                                 <button className="btn btn-outline-success btn-sm" onClick={() => connect(u.id)}>Connect</button>
//                              )
//                           )}
//                         </li>
//                       );
//                     })}
//                   </ul>
//                 )}

//                 {/* Existing friends grid */}
//                 <div className="row">
//                   {user.friends && user.friends.length > 0 ? (
//                     user.friends.map((friend) => (
//                       <div key={friend.id} className="col-4 text-center mb-3">
//                         <Link to={`/profile/${friend.id}`} className="text-decoration-none text-dark">
//                           <img
//                             src={friend.profilePic || "/default-avatar.png"}
//                             alt={friend.firstName || friend.username}
//                             className="rounded-circle mb-1"
//                             style={{ width: 80, height: 80, objectFit: "cover" }}
//                           />
//                           <p>{friend.firstName || friend.username}</p>
//                         </Link>
//                       </div>
//                     ))
//                   ) : <p>No friends yet.</p>}
//                 </div>
//               </div>
//             )}
//           </>
//         ) : (
//           /* Private Profile Message */
//           <div className="text-center py-5">
//             <div style={{ fontSize: "3rem" }}>🔒</div>
//             <h4>This profile is private</h4>
//             <p className="text-muted">
//                 {friendStatus === "pending" 
//                    ? "You have sent a friend request. Please wait for acceptance."
//                    : friendStatus === "received"
//                    ? "Accept the friend request to see this profile."
//                    : "Connect with this user to see their posts and info."}
//             </p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }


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

  // friendStatus values: "none", "pending" (sent), "received" (incoming), "accepted"
  const [friendStatus, setFriendStatus] = useState("none");
  const [posts, setPosts] = useState([]);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  // --- Helper Logic ---
  const isOwner = currentUser && user && (currentUser.id === user.id);

  // 1. Fetch Current Logged in User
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

  // 2. Fetch Profile Data (Depends on URL ID)
  useEffect(() => {
    if (!currentUser) return;

    const fetchProfile = async () => {
      try {
        // This logic ensures 'user' is always the profile being VIEWED
        const isMe = !id || parseInt(id) === currentUser.id;
        const endpoint = isMe ? "/users/me" : `/users/${id}`;

        const res = await api.get(endpoint);
        setUser(res.data.user);

        if (isMe) {
          setFriendStatus(null);
        } else {
          setFriendStatus(res.data.friendStatus || "none");
        }

        const isAccepted = res.data.friendStatus === "accepted";

        if (isMe || isAccepted) {
          const postsEndpoint = isMe ? "/users/me/posts" : `/users/${id}/posts`;
          const postsRes = await api.get(postsEndpoint);
          setPosts(postsRes.data.posts);
        } else {
          setPosts([]);
        }

      } catch (err) {
        setMessage("Failed to load profile.");
        console.error(err);
      }
    };
    fetchProfile();
  }, [id, currentUser]);

  // 3. Search Logic
  useEffect(() => {
    if (!query) { setResults([]); return; }
    if (!user && activeTab === "friends") return;

    const delayDebounceFn = setTimeout(async () => {
      try {
        let res;
        if (activeTab === "friends") {
          if (isOwner) {
            // If I am viewing MY profile, search Global Users (to add new friends)
            res = await api.get(`/users/search?q=${query}`);
          } else {
            // If I am viewing User 11, search ONLY User 11's friends
            res = await api.get(`/friends/${user.id}/search?q=${query}`);
          }
        } else {
          res = await api.get(`/users/search?q=${query}`);
        }
        setResults(res.data.users || []);
      } catch (err) {
        console.error("Search failed", err);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query, activeTab, isOwner, user]);

  // --- Actions ---

  const connect = async (targetId = null) => {
    const idToConnect = targetId || user.id; 
    try {
      await api.post(`/friends/connect/${idToConnect}`);
      
      if (!targetId || targetId === user.id) {
        setFriendStatus("pending");
      } else {
        // alert("Request sent!");
        setResults(prev =>
        prev.map(u =>
          u.id === idToConnect ? { ...u, friendStatus: "pending" } : u
        )
      );
    }
    } catch (err) {
      console.error("Connect failed", err);
      setMessage("Failed to send request.");
    }
  };

  const removeConnection = async (targetId = null) => {
    const idToRemove = targetId || user.id;
    try {
      await api.delete(`/friends/unfollow/${idToRemove}`);
      
      if (!targetId || targetId === user.id) {
         setFriendStatus("none");
         setPosts([]); 
      } else {
         alert("Connection removed.");
      }
    } catch (err) {
      console.error("Remove failed", err);
    }
  };

  const acceptRequest = async () => {
    try {
      await api.patch(`/friends/accept/${user.id}`);
      setFriendStatus("accepted");
      setMessage("Friend request accepted!");
      const postsRes = await api.get(`/users/${user.id}/posts`);
      setPosts(postsRes.data.posts);
    } catch (err) {
      console.error("Accept failed", err);
      setMessage("Failed to accept request.");
    }
  };

  const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
};

  // --- Render Helpers ---

  const canViewProfile = isOwner || friendStatus === "accepted";

  const renderActionButton = () => {
    if (isOwner) {
      return <Link to="/profile/edit" className="btn btn-outline-primary">Edit Profile</Link>;
    }
    switch (friendStatus) {
      case "accepted": return <button className="btn btn-outline-danger" onClick={() => removeConnection()}>Unfollow</button>;
      case "pending": return <button className="btn btn-danger" onClick={() => removeConnection()}>Delete Request</button>;
      case "received": return <button className="btn btn-primary" onClick={acceptRequest}>Accept</button>;
      default: return <button className="btn btn-outline-success" onClick={() => connect()}>Connect</button>;
    }
  };

  if (!user) return <div className="text-center mt-5">Loading...</div>;

  return (
    <div style={{ backgroundImage: 'url("/back.jpg")', backgroundSize: "cover", minHeight: "100vh", paddingTop: "50px", paddingBottom: "50px" }}>
      <div className="card shadow p-4 mx-auto" style={{ maxWidth: "1000px", backgroundColor: "rgba(255, 255, 255, 0.95)", borderRadius: "10px" }}>
        
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div className="d-flex align-items-center">
            <img src={user.profilePic || "/default-avatar.png"} alt="Profile" className="rounded-circle me-3" style={{ width: "120px", height: "120px", objectFit: "cover" }} />
            <div>
              <h2>{user.firstName} {user.lastName}</h2>
              <p className="text-muted mb-0">@{user.username}</p>
              {!isOwner && friendStatus === "pending" && <small className="text-warning">Request Pending</small>}
              {!isOwner && friendStatus === "received" && <small className="text-info">Request Received</small>}
            </div>
          </div>
          <div>{renderActionButton()}</div>
        </div>

        {message && <div className="alert alert-info">{message}</div>}
        <hr />

        {canViewProfile ? (
          <>
            <div className="nav nav-tabs mb-3">
              <button className={`nav-link ${activeTab === "posts" ? "active" : ""}`} onClick={() => setActiveTab("posts")}>Posts</button>
              <button className={`nav-link ${activeTab === "about" ? "active" : ""}`} onClick={() => setActiveTab("about")}>About</button>
              <button className={`nav-link ${activeTab === "friends" ? "active" : ""}`} onClick={() => setActiveTab("friends")}>Friends</button>
            </div>

            {/* Posts Tab */}
            {activeTab === "posts" && (
              <div>
                {posts.length === 0 ? <p className="text-center text-muted">No posts available.</p> :
                  posts.filter(p => p.status === "approved" && !p.parent_id).map(p => <Post key={p.id} post={p} onLikeUpdate={() => {}} />)
                }
              </div>
            )}

            {/* About Tab */}
            {activeTab === "about" && (
              <div>
                <p><strong>Bio:</strong> {user.bio}</p>
                <p><strong>Location:</strong> {user.location}</p>
                <p><strong>Gender:</strong> {user.gender}</p>
                <p><strong>Birthday:</strong> {formatDate(user.birthday)}</p>
                <p><strong>Joined at:</strong> {formatDate(user.createdAt)}</p>
              </div>
            )}

            {/* Friends Tab */}
             {activeTab === "friends" && (
              <div className="container">
                <div className="input-group mb-3">
                  <input type="text" className="form-control" placeholder={isOwner ? "Find new friends..." : `Search ${user.firstName}'s friends...`} value={query} onChange={(e) => setQuery(e.target.value)} />
                </div>

                {/* Show Search Results IF query exists */}
                {query ? (
                  results.length > 0 ? (
                    <ul className="list-group mb-4">
                      {results.map((u) => {
                        const showConnect = currentUser && u.id !== currentUser.id;
                        const displayName = u.firstName || u.username;
                        return (
                          <li key={u.id} className="list-group-item d-flex justify-content-between align-items-center">
                            <div className="d-flex align-items-center">
                              <img src={u.profilePic || "/default-avatar.png"} alt={displayName} style={{ width: 32, height: 32, borderRadius: "50%", marginRight: 8 }} />
                              <Link to={`/profile/${u.id}`} className="text-decoration-none text-dark">{displayName}</Link>
                            </div>
                            {showConnect && (
                               u.friendStatus === "pending" ? <button className="btn btn-secondary btn-sm" disabled>Pending</button> :
                               u.friendStatus === "accepted" ? <button className="btn btn-outline-danger btn-sm" onClick={() => removeConnection(u.id)}>Unfollow</button> :
                               <button className="btn btn-outline-success btn-sm" onClick={() => connect(u.id)}>Connect</button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  ) : <p className="text-center">No results found.</p>
                ) : (
                  /* Show Existing Friends List ONLY if NOT searching (Clean UX) */
                  <div className="row">
                    {user.friends && user.friends.length > 0 ? (
                      user.friends.map((friend) => (
                        <div key={friend.id} className="col-4 text-center mb-3">
                          <Link to={`/profile/${friend.id}`} className="text-decoration-none text-dark">
                            <img src={friend.profilePic || "/default-avatar.png"} alt={friend.firstName} className="rounded-circle mb-1" style={{ width: 80, height: 80, objectFit: "cover" }} />
                            <p>{friend.firstName || friend.username}</p>
                          </Link>
                        </div>
                      ))
                    ) : <p>No friends yet.</p>}
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-5">
            <div style={{ fontSize: "3rem" }}>🔒</div>
            <h4>This profile is private</h4>
          </div>
        )}
      </div>
    </div>
  );
}
// import React, { useState, useCallback, useEffect, useContext } from "react";
// import InfiniteScroll from "react-infinite-scroll-component";
// import { useNavigate } from "react-router-dom";
// import api from "../services/api";
// import Post from "./Post";
// import CreatePost from "./CreatePost";
// import { SearchContext } from "../components/SearchContext";
// import { Link } from "react-router-dom";

// const PAGE_SIZE = 3;

// export default function Feed() {
//   const [posts, setPosts] = useState([]);
//   const [offset, setOffset] = useState(0);
//   const [hasMore, setHasMore] = useState(true);
//   const [loading, setLoading] = useState(false);
//   const [editingPost, setEditingPost] = useState(null);
//   const [deletingPost, setDeletingPost] = useState(null);

//   // AI Assistant state
//   const [question, setQuestion] = useState("");
//   const [answer, setAnswer] = useState("");
//   const { setSearchQuery, setFilter } = useContext(SearchContext);
//   const navigate = useNavigate();
//   const [aiLoading, setAiLoading] = useState(false);
//   const [trending, setTrending] = useState([]);
//   const [history, setHistory] = useState([]);

//   const loadTrending = async () => {
//     try {
//       const res = await api.get("/trending");
//       setTrending(res.data);
//     } catch (err) {
//       console.error("Trending load error:", err);
//     }
//   };

//   const fetchMore = useCallback(async () => {
//     if (loading || !hasMore) return;

//     setLoading(true);

//     try {
//       const res = await api.get("/posts/all", {
//         params: { limit: PAGE_SIZE, offset },
//       });

//       const data = res.data;

//       if (!data || data.length < PAGE_SIZE) {
//         setHasMore(false);
//       }

//       setPosts((prev) => {
//         const existingIds = new Set(prev.map((p) => p.id));
//         const newPosts = data.filter((p) => !existingIds.has(p.id));
//         return [...prev, ...newPosts];
//       });

//       setOffset((prev) => prev + PAGE_SIZE);
//     } catch (error) {
//       console.error(
//         "Error loading posts from API:",
//         error.response ? error.response.data : error.message
//       );
//       setHasMore(false);
//     } finally {
//       setLoading(false);
//     }
//   }, [offset, loading, hasMore]);

//   useEffect(() => {
//     fetchMore();
//     loadTrending();
//   }, []);

//   useEffect(() => {
//     api
//       .get("/posts/trending")
//       .then((res) => setTrending(res.data))
//       .catch((err) => console.error(err));
//   }, []);

//   const handleTrendingClick = (tag) => {
//     setSearchQuery(tag);
//     setFilter("hashtags");
//     navigate(`/search`);
//   };

//   const addPostToTop = (post) => {
//     if (post.parent_id) {
//       console.log("Comment/Reply created, not adding to main feed:", post.id);
//       return;
//     }
//     if (post.status === "flagged") {
//       alert(
//         "Your post has been flagged for admin review and will not be visible until approved."
//       );
//       return;
//     }
//     setPosts((prev) => [post, ...prev]);
//     setOffset((prev) => prev + 1);
//   };

//   const updatePostLike = (postId, likeCount, liked) => {
//     setPosts((prev) =>
//       prev.map((p) =>
//         p.id === postId ? { ...p, like_count: likeCount, liked } : p
//       )
//     );
//   };

//   const renderLoader = (
//     <div className="text-center py-3">
//       <div className="spinner-border text-primary" role="status">
//         <span className="visually-hidden">Loading...</span>
//       </div>
//     </div>
//   );

//   const askAi = async () => {
//     if (!question.trim()) return;
//     setAiLoading(true);
//     // console.log("typeof setAnswer:", typeof setAnswer);
//     setAnswer("");
//     try {
//       const res = await api.post("/assistant/ask", { question });
//       const newAnswer = res.data.answer;

//       setAnswer(newAnswer);

//       // Add to history
//       setHistory((prev) => {
//         const updated = [...prev, { question, answer: newAnswer }];
//         return updated.slice(-5); // keep only last 5
//       });

//       setQuestion(""); // clear input
//     } catch (err) {
//       setAnswer("Sorry, I couldn't process that right now.");
//     } finally {
//       setAiLoading(false);
//     }
//   };

//   const [friendRequests, setFriendRequests] = useState([]);

//   useEffect(() => {
//     const loadRequests = async () => {
//       try {
//         const res = await api.get("/friends/requests/pending");
//         setFriendRequests(res.data.requests || []);
//       } catch (err) {
//         console.error("Failed to load requests", err);
//       }
//     };
//     loadRequests();
//   }, []);

//   const acceptRequest = async (requesterId) => {
//     try {
//       await api.patch(`/friends/accept/${requesterId}`);
//       setFriendRequests((prev) => prev.filter((r) => r.id !== requesterId));
//     } catch (err) {
//       console.error("Accept failed", err);
//     }
//   };

//   const declineRequest = async (requesterId) => {
//     try {
//       await api.delete(`/friends/decline/${requesterId}`);
//       setFriendRequests((prev) => prev.filter((r) => r.id !== requesterId));
//     } catch (err) {
//       console.error("Decline failed", err);
//     }
//   };

//   const [suggestions, setSuggestions] = useState([]);

//   useEffect(() => {
//     const loadSuggestions = async () => {
//       try {
//         const res = await api.get("/friends/suggestions");
//         setSuggestions(res.data.suggestions || []);
//       } catch (err) {
//         console.error("Failed to load suggestions", err);
//       }
//     };
//     loadSuggestions();
//   }, []);

//   const connect = async (id) => {
//     try {
//       await api.post(`/friends/connect/${id}`);
//       setSuggestions((prev) =>
//         prev.map((u) => (u.id === id ? { ...u, friendStatus: "pending" } : u))
//       );
//     } catch (err) {
//       console.error("Connect failed", err);
//     }
//   };

//   const handlePostDeleted = (postId) => {
//     setPosts((prev) => prev.filter((p) => p.id !== postId));
//     console.log(`Post ${postId} removed from feed state.`);
//   };

//   return (
//     <div
//       style={{
//         backgroundImage: 'url("/back.jpg")',
//         backgroundSize: "cover",
//         backgroundRepeat: "no-repeat",
//         backgroundPosition: "center",
//         backgroundAttachment: "fixed",
//         minHeight: "100vh",
//         paddingTop: "50px",
//         paddingBottom: "50px",
//       }}
//     >
//       <div className="container mt-4">
//         <div className="row">
//           {/* Left Sidebar */}
//           <div className="col-md-3">
//             <div className="mb-4">
//               <h5 className="mb-3">People You May Know</h5>
//               <div className="card p-2">
//                 {suggestions.length === 0 ? (
//                   <p className="text-muted">No suggestions right now</p>
//                 ) : (
//                   suggestions.map((u) => (
//                     <div
//                       key={u.id}
//                       className="d-flex justify-content-between align-items-center mb-2"
//                     >
//                       <div className="d-flex align-items-center">
//                         <img
//                           src={u.profilePic || "/default-avatar.png"}
//                           alt={u.username}
//                           style={{
//                             width: 40,
//                             height: 40,
//                             borderRadius: "50%",
//                             marginRight: 8,
//                           }}
//                         />
//                         <Link
//                           to={`/profile/${u.id}`}
//                           className="fw-bold text-decoration-none text-dark"
//                         >
//                           {u.firstName} {u.lastName}
//                         </Link>
//                       </div>
//                       {u.friendStatus === "pending" ? (
//                         <button className="btn btn-sm btn-secondary" disabled>
//                           Pending
//                         </button>
//                       ) : (
//                         <button
//                           className="btn btn-sm btn-outline-success"
//                           onClick={() => connect(u.id)}
//                         >
//                           Connect
//                         </button>
//                       )}
//                     </div>
//                   ))
//                 )}
//               </div>
//             </div>

//             <div className="mb-4">
//               <h5 className="mb-3">Trending Topics</h5>
//               <div className="card p-2">
//                 {trending.length === 0 ? (
//                   <p className="text-muted">No trending topics yet</p>
//                 ) : (
//                   trending.map((topic, i) => (
//                     <div
//                       key={i}
//                       className="d-flex justify-content-between align-items-center border-bottom py-2"
//                       style={{ cursor: "pointer" }}
//                       onClick={() => handleTrendingClick(topic.tag)}
//                     >
//                       <span className="fw-bold text-primary">#{topic.tag}</span>
//                       <span className="text-muted small">
//                         {topic.count} posts
//                       </span>
//                     </div>
//                   ))
//                 )}
//               </div>
//             </div>
//           </div>

//           <div className="col-md-6">
//             <div className="mb-4">
//               <CreatePost onCreated={addPostToTop} />
//             </div>

//             {posts.length === 0 && loading ? (
//               renderLoader
//             ) : (
//               <InfiniteScroll
//                 dataLength={posts.length}
//                 next={fetchMore}
//                 hasMore={hasMore}
//                 loader={hasMore && loading ? renderLoader : null}
//                 endMessage={
//                   <p className="text-center text-muted py-3">
//                     <b>You've reached the end of the feed!</b>
//                   </p>
//                 }
//                 style={{ overflow: "visible" }}
//               >
//                 {posts.map((p) => (
//                   <div className="mb-4" key={p.id}>
//                     <Post
//                       post={p}
//                       onLikeUpdate={updatePostLike}
//                       onDeleted={handlePostDeleted}
//                     />
//                   </div>
//                 ))}
//               </InfiniteScroll>
//             )}

//             {posts.length === 0 && !loading && !hasMore && (
//               <p className="text-center text-muted py-5">
//                 No posts found. Be the first to post!
//               </p>
//             )}
//           </div>

//           {/* Right Sidebar */}
//           <div className="col-md-3">
//             <div className="mb-4">
//               <h5 className="mb-3">Friend Requests</h5>
//               <div className="card p-2">
//                 {friendRequests.length === 0 ? (
//                   <p className="text-muted">No pending requests</p>
//                 ) : (
//                   friendRequests.map((req) => (
//                     <div
//                       key={req.id}
//                       className="d-flex justify-content-between align-items-center mb-2"
//                     >
//                       <div className="d-flex align-items-center">
//                         <img
//                           src={req.profilePic || "/default-avatar.png"}
//                           alt={req.username}
//                           style={{
//                             width: 40,
//                             height: 40,
//                             borderRadius: "50%",
//                             marginRight: 8,
//                           }}
//                         />
//                         {/* <span className="fw-bold">
//                           {req.firstName} {req.lastName}
//                         </span> */}
//                         <Link
//                           to={`/profile/${req.id}`}
//                           className="fw-bold text-decoration-none text-dark"
//                         >
//                           {req.firstName} {req.lastName}
//                         </Link>
//                       </div>
//                       <div className="btn-group">
//                         <button
//                           className="btn btn-sm btn-success"
//                           onClick={() => acceptRequest(req.id)}
//                         >
//                           Accept
//                         </button>
//                         <button
//                           className="btn btn-sm btn-outline-danger"
//                           onClick={() => declineRequest(req.id)}
//                         >
//                           Delete
//                         </button>
//                       </div>
//                     </div>
//                   ))
//                 )}
//               </div>
//             </div>

//             {/* AI Assistant */}
//             <div className="mb-4">
//               <h5 className="mb-3">AI Assistant</h5>
//               <div className="card p-3">
//                 <p className="mb-2">Ask me Anything</p>
//                 <input
//                   type="text"
//                   className="form-control mb-2"
//                   placeholder="Type your question"
//                   value={question}
//                   onChange={(e) => setQuestion(e.target.value)}
//                 />
//                 <button
//                   className="btn btn-primary w-100"
//                   onClick={askAi}
//                   disabled={aiLoading}
//                 >
//                   {aiLoading ? "Thinking..." : "Ask"}
//                 </button>

//                  {/* SHOW AI ANSWER */}
//                 {answer && (
//                   <div className="alert alert-info mt-3">
//                     <strong>AI Answer:</strong> {answer}
//                   </div>
//                 )} 
//                 {/* Show history */}
//                 {history.length > 0 && (
//                   <div className="mt-3">
//                     <h6>Conversation History (last 5)</h6>
//                     <ul className="list-group">
//                       {[...history].reverse().map((item, idx) => (
//                         <li key={idx} className="list-group-item">
//                           <p>
//                             <strong>You:</strong> {item.question}
//                           </p>
//                           <p>
//                             <strong>AI:</strong> {item.answer}
//                           </p>
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
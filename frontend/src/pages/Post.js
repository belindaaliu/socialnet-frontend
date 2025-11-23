// import React, { useState, useEffect } from "react";
// import { Link } from "react-router-dom"; 
// import axios from "axios";
// import LikeButton from "../components/LikeButton";

// export default function Post({ post, onLikeUpdate, showActions = true }) {
//   const [liked, setLiked] = useState(false);

//   useEffect(() => {
//     setLiked(post.liked || false);
//   }, [post]);

//   const handleLike = async (e) => {
//     e.stopPropagation();
//     try {
//       const token = localStorage.getItem("token");
//       const res = await axios.post(`/api/posts/${post.id}/like`, null, {
//         headers: { Authorization: token ? `Bearer ${token}` : "" },
//       });
//       const newLikeCount = await axios
//         .get(`/api/posts/${post.id}`)
//         .then((r) => r.data.like_count);
//       setLiked(res.data.liked);
//       onLikeUpdate(post.id, newLikeCount, res.data.liked);
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   return (
//     <Link to={`/posts/${post.id}`} className="text-decoration-none text-dark">
//       <div className="post-card">
//         <div className="meta">
//           <div>
//             <img
//               src={post.author?.profilePic || "/default-avatar.png"}
//               alt="avatar"
//               width="40"
//               className="rounded-circle"
//             />
//             <strong>{post.author?.username || "Unknown"}</strong>
//           </div>
//           <small>
//             {post.createdAt
//               ? new Date(post.createdAt).toLocaleString()
//               : "Invalid date"}
//           </small>
//           <br />
//           <br />
//         </div>
//         <div className="content">{post.content}</div>
//         {post.image_url && (
//           <img src={post.image_url} alt="post" className="post-image" />
//         )}
//         {showActions && (
//           <div className="actions">
//             <LikeButton
//               liked={liked}
//               onClick={handleLike}
//               likeCount={post.like_count}
//             />
//             <span>{post.comment_count || 0} comments</span>
//           </div>
//         )}
//         <br />
//       </div>
//     </Link>
//   );
// }

// import React, { useState, useEffect } from "react";
// import { Link } from "react-router-dom"; 
// import axios from "axios";
// import LikeButton from "../components/LikeButton";

// const PostWrapper = ({ post, children }) => {

//     const isTopLevelPost = !post.parent_id;

//     if (isTopLevelPost) {
//         return (
//             <Link to={`/posts/${post.id}`} className="text-decoration-none text-dark">
//                 {children}
//             </Link>
//         );
//     }
//     return <div className="text-decoration-none text-dark">{children}</div>;
// };


// export default function Post({ post, onLikeUpdate, showActions = true }) {
//   const [liked, setLiked] = useState(false);

//   useEffect(() => {
//     setLiked(post.liked || false);
//   }, [post]);

//   const handleLike = async (e) => {
//     e.stopPropagation();
//     try {
//       const token = localStorage.getItem("token");
//       const res = await axios.post(`/api/posts/${post.id}/like`, null, {
//         headers: { Authorization: token ? `Bearer ${token}` : "" },
//       });
      
//       const newLikeCount = await axios
//         .get(`/api/posts/${post.id}`)
//         .then((r) => r.data.like_count);
//       setLiked(res.data.liked);
//       onLikeUpdate(post.id, newLikeCount, res.data.liked);
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   return (
//     <PostWrapper post={post}> 
//       <div className="post-card">
//         <div className="meta">
//           <div>
//             <img
//               src={post.author?.profilePic || "/default-avatar.png"}
//               alt="avatar"
//               width="40"
//               className="rounded-circle"
//             />
//             <strong>{post.author?.username || "Unknown"}</strong>
//           </div>
//           <small>
//             {post.createdAt
//               ? new Date(post.createdAt).toLocaleString()
//               : "Invalid date"}
//           </small>
//           <br />
//           <br />
//         </div>
//         <div className="content">{post.content}</div>
//         {post.image_url && (
//           <img src={post.image_url} alt="post" className="post-image" />
//         )}
//         {showActions && (
//           <div className="actions">
//             <LikeButton
//               liked={liked}
//               onClick={handleLike}
//               likeCount={post.like_count}
//             />
//             {!post.parent_id && ( 
//               <span>{post.comment_count || 0} comments</span>
//             )}
//           </div>
//         )}
//         <br />
//       </div>
//     </PostWrapper>
//   );
// }
import React, { useState, useEffect } from "react";
import axios from "axios";
// import "../App.css";


import LikeButton from "../components/LikeButton";

export default function Post({ post, onLikeUpdate }) {
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    setLiked(post.liked || false);
  }, [post]);

  const handleLike = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`/api/posts/${post.id}/like`, null, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      });
      const newLikeCount = await axios
        .get(`/api/posts/${post.id}`)
        .then((r) => r.data.like_count);
      setLiked(res.data.liked);
      onLikeUpdate(post.id, newLikeCount, res.data.liked);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="post-card">
      <div className="meta">
        <div>
          <img
          src={post.author?.profilePic || "/default-avatar.png"}
          alt="avatar"
          width="40" className="rounded-circle"
        />
        <strong>{post.author?.username || "Unknown"}</strong>
        </div>
        <small>
          {post.createdAt
            ? new Date(post.createdAt).toLocaleString()
            : "Invalid date"}
        </small><br></br><br></br>
      </div>
      <div className="content">{post.content}</div>
      {post.image_url && (
        <img src={post.image_url} alt="post" className="post-image" />

      )}
      <div className="actions">
        <LikeButton
          liked={liked}
          onClick={handleLike}
          likeCount={post.like_count}
        />
        <span>{post.comment_count || 0} comments</span>
      </div>
      <br></br>
    </div>
  );
}
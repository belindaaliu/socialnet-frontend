// import React, { useEffect, useState, useCallback } from "react";
// import { useParams } from "react-router-dom";
// import api from "../services/api";
// // Correct default import for Post, matching the 'export default' in Post.js
// import Post from "./Post";
// import CommentItem from "../components/CommentItem";

// export default function PostView() {
//   const { id } = useParams();
//   const [post, setPost] = useState(null);
//   const [comments, setComments] = useState([]);
//   const [commentText, setCommentText] = useState("");
//   const [isLoading, setIsLoading] = useState(true);
//   const [submitError, setSubmitError] = useState(null);

//   const fetchPost = useCallback(async () => {
//     try {
//       const res = await api.get(`/posts/${id}`);
//       setPost(res.data);
//     } catch (e) {
//       console.error("Failed to fetch post:", e);
//     }
//   }, [id]);

//   const fetchComments = useCallback(async () => {
//     try {
//       // Fetches comments already nested into a tree structure
//       const res = await api.get(`/posts/${id}/comments`);
//       setComments(res.data);
//     } catch (e) {
//       console.error("Failed to fetch comments:", e);
//     }
//   }, [id]);

//   useEffect(() => {
//     const loadData = async () => {
//       setIsLoading(true);
//       await fetchPost();
//       await fetchComments();
//       setIsLoading(false);
//     };
//     loadData();
//   }, [id, fetchPost, fetchComments]);

//   /**
//    * Handles submission for both top-level comments and nested replies.
//    */
//   const submitComment = async (e, text, replyToCommentId = null) => {
//     if (e) e.preventDefault();
//     setSubmitError(null); // Clear previous errors
//     if (!text.trim()) return;

//     try {
//       await api.post(`/posts/${id}/comments`, {
//         content: text,
//         parent_id: id, // The ID of the original post
//         reply_to_comment_id: replyToCommentId, // ID of the specific comment being replied to (for nesting)
//       });

//       // After successful submission, re-fetch all data to update the UI
//       await fetchComments();
//       await fetchPost(); // Updates the comment_count in the main post card

//       // Clear the input only if it was a top-level comment submission
//       if (!replyToCommentId) {
//         setCommentText("");
//       }
//     } catch (err) {
//       console.error("Comment submission failed:", err);

//       // Handle the 403 depth limit error from the backend service
//       if (err.response && err.response.status === 403) {
//         setSubmitError(err.response.data.message || "The reply depth limit has been reached for this thread.");
//       } else {
//         setSubmitError("Failed to post comment/reply. Please check your network or try again.");
//       }
//     }
//   };

//   /**
//    * Wrapper function specifically for replies coming from CommentItem (recursive calls)
//    */
//   const onSubmitReply = (text, parentCommentId) => {
//     submitComment(null, text, parentCommentId);
//   };

//   if (isLoading || !post) return <div className="text-center mt-5">Loading...</div>;

//   return (
//     <div className="container mt-4">
//       {/* Main Post Card */}
//       <div className="card p-3 shadow-sm mb-4">
//         <Post post={post} showActions={true} />
//       </div>

//       {/* Comment Section Card */}
//       <div className="card p-3 shadow-sm">
//         <h5 className="mb-3 border-bottom pb-2">Comments ({post.comment_count})</h5>

//         {/* Error Feedback */}
//         {submitError && (
//           <div className="alert alert-danger" role="alert">
//             {submitError}
//           </div>
//         )}

//         {/* Comment List */}
//         {comments.length === 0 ? (
//           <p className="text-muted">No comments yet. Be the first to comment!</p>
//         ) : (
//           <div className="comment-list">
//             {comments.map((c) => (
//               <CommentItem
//                 key={c.id}
//                 comment={c}
//                 postId={id}
//                 onSubmitReply={onSubmitReply}
//               />
//             ))}
//           </div>
//         )}

//         {/* Top-Level Comment Form */}
//         <form onSubmit={(e) => submitComment(e, commentText)} className="mt-4 pt-3 border-top">
//           <div className="d-flex">
//             <input
//               type="text"
//               className="form-control me-2"
//               placeholder="Write a top-level comment..."
//               value={commentText}
//               onChange={(e) => setCommentText(e.target.value)}
//             />
//             <button type="submit" className="btn btn-primary">Post Comment</button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import Post from "./Post";
import CommentItem from "../components/CommentItem";

const INITIAL_VISIBLE_COMMENTS = 3;

// *** UTILITY FUNCTION TO NEST FLAT COMMENTS ***
const nestComments = (flatComments) => {
  const commentMap = {};
  const topLevelComments = [];

  // Sort all comments by creation date (oldest first) before processing
  // This ensures replies are displayed in order under their parents
  flatComments.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  // 1. Create a map, initialize 'replies' array, and ensure IDs are treated as strings
  flatComments.forEach((comment) => {
    comment.replies = [];
    // Map the comment object using its ID (converted to string)
    commentMap[String(comment.id)] = comment;
  });

  // 2. Populate the tree
  flatComments.forEach((comment) => {
    // Use reply_to_comment_id as the link to the parent comment.
    // Convert to string for reliable lookup.
    const parentCommentId = String(comment.reply_to_comment_id);

    // Check if the parent comment exists in our map
    if (parentCommentId && commentMap[parentCommentId]) {
      // This is a reply, so push it into its parent's replies array
      commentMap[parentCommentId].replies.push(comment);
    } else {
      // Top-level comment (reply_to_comment_id is null/undefined,
      // or parent is not a comment in this list, meaning it's a post)
      topLevelComments.push(comment);
    }
  });

  return topLevelComments;
};
// **********************************************

export default function PostView() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [visibleCommentsCount, setVisibleCommentsCount] = useState(
    INITIAL_VISIBLE_COMMENTS
  );
  const [commentText, setCommentText] = useState(""); // Fetch post (Keeping previous debug logic)

  const fetchPost = useCallback(async () => {
    try {
      const res = await api.get(`/posts/${id}`);
      console.log("--- POST API RESPONSE DATA (Raw) ---");
      console.log(res.data);
      console.log("----------------------------");

      let fetchedPost = res.data.post || res.data; // FIX: Handle array response for single post if backend is misconfigured
      if (Array.isArray(fetchedPost) && fetchedPost.length > 0) {
        console.warn(
          "API returned an array instead of a single post. Taking the first element."
        );
        fetchedPost = fetchedPost[0];
      }

      setPost(fetchedPost);

      console.log("Post object set to state (Processed):", fetchedPost);
      if (!fetchedPost || !fetchedPost.author || !fetchedPost.author.username) {
        console.error("FATAL ERROR: Post object is missing 'author' data.");
      }
      if (!fetchedPost || !fetchedPost.createdAt) {
        console.error("FATAL ERROR: Post object is missing 'createdAt' date.");
      }
    } catch (err) {
      console.error("Error fetching post:", err);
    }
  }, [id]); // Fetch comments (Now uses the nesting utility)

  const fetchComments = useCallback(async () => {
    try {
      const res = await api.get(`/posts/${id}/comments`);
      const flatComments = res.data || []; // 1. Nest the flat comments
      const nestedCommentTree = nestComments(flatComments); // 2. Set the nested tree to state
      setComments(nestedCommentTree);
    } catch (err) {
      console.error("Error fetching comments:", err);
    }
  }, [id]);

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [fetchPost, fetchComments]); // Submit comment or reply (no change)

  const submitComment = async (e, text, replyToCommentId = null) => {
    if (e) e.preventDefault();
    if (!text.trim()) return;

    try {
      // Backend receives replyToCommentId to identify it as a reply
      await api.post(`/posts/${id}/comments`, {
        content: text,
        //         parent_id: id,
        parent_id: replyToCommentId ? replyToCommentId : id,
        reply_to_comment_id: replyToCommentId,
      }); // Refresh comments to re-fetch the flat list and re-nest

      fetchComments();
      setPost((prev) => ({
        // Optimistically update comment count
        ...prev,
        comment_count: (prev.comment_count || 0) + 1,
      }));

      if (!replyToCommentId) setCommentText("");
    } catch (err) {
      console.error(err);
    }
  };

  const onSubmitReply = (text, parentCommentId) => {
    submitComment(null, text, parentCommentId);
  }; // Slice first 3 comments

  const visibleComments = comments.slice(0, visibleCommentsCount);
  const hasMoreComments = comments.length > visibleCommentsCount;

  return (
    <div className="container mt-4">
            {/* Post Section */}     {" "}
      {post ? (
        <div className="card p-3 shadow-sm mb-4">
                    <Post post={post} showActions={true} />       {" "}
        </div>
      ) : (
        <div className="text-center mt-5">Loading post...</div>
      )}
            {/* Comments Section */}     {" "}
      <div className="card p-3 shadow-sm">
                <h5 className="mb-3">Comments</h5>       {" "}
        {comments.length === 0 ? (
          <p className="text-muted">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          <>
                       {" "}
            {visibleComments.map((c) => (
              <CommentItem
                key={c.id}
                comment={c}
                postId={id}
                onSubmitReply={onSubmitReply}
                depth={1}
              />
            ))}
                       {" "}
            {hasMoreComments && (
              <div
                className="text-primary mb-2"
                style={{ cursor: "pointer", fontSize: "0.9rem" }}
                onClick={() =>
                  setVisibleCommentsCount(
                    (prev) => prev + INITIAL_VISIBLE_COMMENTS
                  )
                }
              >
                                Show {comments.length - visibleCommentsCount}{" "}
                more comment                {" "}
                {comments.length - visibleCommentsCount > 1 ? "s" : ""}         
                   {" "}
              </div>
            )}
                     {" "}
          </>
        )}
                {/* Add new top-level comment */}       {" "}
        <form onSubmit={(e) => submitComment(e, commentText)} className="mt-3">
                   {" "}
          <div className="d-flex">
                       {" "}
            <input
              type="text"
              className="form-control me-2"
              placeholder="Write a top-level comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
                       {" "}
            <button className="btn btn-primary">Post Comment</button>         {" "}
          </div>
                 {" "}
        </form>
             {" "}
      </div>
         {" "}
    </div>
  );
}

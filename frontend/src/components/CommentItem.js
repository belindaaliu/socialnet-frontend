import React, { useState, useRef, useEffect } from "react";

const MAX_DEPTH_UI = 2;

export default function CommentItem({
  comment,
  postId,
  onSubmitReply,
  depth = 1,
}) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState("");
  const inputRef = useRef(null);

  const { author, content, createdAt, replies = [] } = comment;

  useEffect(() => {
    if (showReplyForm && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showReplyForm]);

  const handleReplySubmit = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onSubmitReply(replyText, comment.id);

    setReplyText("");
    setShowReplyForm(false);
  };

  const reachedMaxDepth = depth >= MAX_DEPTH_UI;

  const indentSize = Math.min(depth, 5) * 20;

  return (
    <div
      className={`comment-item mb-3`}
      style={{
        paddingLeft: `${depth > 1 ? indentSize : 0}px`,
      }}
    >
      <div
        className="p-2"
        style={{
          // Apply distinct background/border styles for replies
          background: depth > 1 ? "#f8f9fa" : "transparent",
          border: depth > 1 ? "1px solid #e9ecef" : "none",
          borderRadius: depth > 1 ? "6px" : "0",
        }}
      >
        <div className="d-flex align-items-start">
          <img
            src={author?.profilePic || "/default-avatar.png"}
            alt="avatar"
            className="rounded-circle me-2"
            style={{
              width: 38,
              height: 38,
              objectFit: "cover",
              border: "1px solid #eee",
            }}
          />
          <div className="flex-grow-1">
            <div className="fw-semibold">{author?.username || "Deleted User"}</div>
            <div className="text-muted small mb-1">
              {new Date(createdAt).toLocaleString()}
            </div>
            <div>{content}</div>

            {/* Reply Button and Max Depth Check */}
            <div className="mt-1">
              {!reachedMaxDepth ? (
                <button
                  type="button"
                  className="btn btn-link btn-sm text-primary ps-0"
                  style={{ fontSize: "0.95em" }}
                  onClick={() => setShowReplyForm((v) => !v)}
                >
                  {showReplyForm ? "Cancel Reply" : "Reply"}
                </button>
              ) : (
                <span className="text-secondary small">Max reply depth reached</span>
              )}
            </div>

            {/* Reply Form */}
            {showReplyForm && !reachedMaxDepth && (
              <form onSubmit={handleReplySubmit} className="mt-2">
                <div className="d-flex align-items-center">
                  <input
                    ref={inputRef}
                    type="text"
                    className="form-control form-control-sm me-2"
                    placeholder={`Replying to ${author?.username || "user"}...`}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    maxLength={250}
                    autoFocus
                  />
                  <button type="submit" className="btn btn-sm btn-outline-primary" disabled={!replyText.trim()}>
                    Post
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {replies.length > 0 && (
        <div className="replies-container pt-2">
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              postId={postId}
              onSubmitReply={onSubmitReply}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// CommentItem.js
// import React, { useState, useRef, useEffect } from "react";

// const MAX_DEPTH_UI = 2;

// export default function CommentItem({ comment, postId, depth = 1, onSubmitReply }) {
//   const [showReplyForm, setShowReplyForm] = useState(false);
//   const [replyText, setReplyText] = useState("");
//   const inputRef = useRef(null);

//   const reachedLimit = depth >= MAX_DEPTH_UI;

//   useEffect(() => {
//     if (showReplyForm && inputRef.current) {
//       inputRef.current.focus();
//     }
//   }, [showReplyForm]);

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (!replyText.trim()) return;

//     // Pass text and parent comment ID separately
//     onSubmitReply(replyText, comment.id);

//     setReplyText("");
//     setShowReplyForm(false);
//   };

//   const indent = Math.min(depth, 5) * 20;

//   return (
//     <div className="mb-3" style={{ paddingLeft: depth > 1 ? indent : 0 }}>
//       <div
//         className="p-2"
//         style={{
//           background: depth > 1 ? "#f8f9fa" : "transparent",
//           border: depth > 1 ? "1px solid #e9ecef" : "none",
//           borderRadius: depth > 1 ? "6px" : 0,
//         }}
//       >
//         <div className="d-flex">
//           <img
//             src={comment.author?.profilePic || "/default-avatar.png"}
//             className="rounded-circle me-2"
//             style={{ width: 38, height: 38 }}
//           />

//           <div className="flex-grow-1">
//             <div className="fw-semibold">
//               {comment.author?.username || "Deleted User"}
//             </div>

//             <div className="text-muted small mb-1">
//               {comment.createdAt
//                 ? new Date(comment.createdAt).toLocaleString()
//                 : ""}
//             </div>

//             <div>{comment.content}</div>

//             {!reachedLimit ? (
//               <button
//                 className="btn btn-link btn-sm text-primary ps-0"
//                 onClick={() => setShowReplyForm((v) => !v)}
//               >
//                 {showReplyForm ? "Cancel Reply" : "Reply"}
//               </button>
//             ) : (
//               <small className="text-secondary">Max depth reached</small>
//             )}

//             {showReplyForm && !reachedLimit && (
//               <form onSubmit={handleSubmit} className="mt-2">
//                 <div className="d-flex">
//                   <input
//                     ref={inputRef}
//                     type="text"
//                     className="form-control form-control-sm me-2"
//                     placeholder="Write a reply..."
//                     value={replyText}
//                     onChange={(e) => setReplyText(e.target.value)}
//                   />
//                   <button className="btn btn-sm btn-outline-primary">
//                     Post
//                   </button>
//                 </div>
//               </form>
//             )}
//           </div>
//         </div>
//       </div>

//       {comment.replies?.length > 0 && (
//         <div className="pt-2">
//           {comment.replies.map((r) => (
//             <CommentItem
//               key={r.id}
//               comment={r}
//               postId={postId}
//               depth={depth + 1}
//               onSubmitReply={onSubmitReply}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

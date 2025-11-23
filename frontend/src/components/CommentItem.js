import React, { useState, useRef, useEffect } from "react";

const MAX_DEPTH_UI = 2;

export default function CommentItem({
  comment,
  postId,
  onSubmitReply,
  depth = 1,        // Default to 1 if not provided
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

  return (
    <div
      className={`comment-item border-bottom mb-3`}
      style={{
        paddingLeft: `${Math.min(depth, 4) * 28}px`, // Dynamic indentation
        background: depth > 1 ? "#f8f9fa" : "transparent", // Light bg on replies
        borderLeft: depth > 1 ? "2px solid #dee2e6" : "none",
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
          <div className="text-muted small mb-1">{new Date(createdAt).toLocaleString()}</div>
          <div>{content}</div>
          <div>
            {!reachedMaxDepth ? (
              <button
                type="button"
                className="btn btn-link btn-sm text-primary ps-0"
                style={{ fontSize: "0.95em" }}
                onClick={() => setShowReplyForm((v) => !v)}
              >
                Reply
              </button>
            ) : (
              <span className="text-secondary small">Max depth reached</span>
            )}
          </div>
          {showReplyForm && !reachedMaxDepth && (
            <form onSubmit={handleReplySubmit} className="mt-2">
              <div className="d-flex">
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
                <button type="submit" className="btn btn-sm btn-outline-primary">
                  Post Reply
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-link text-secondary"
                  onClick={() => setShowReplyForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      {/* Recursively render replies, if any */}
      {replies.length > 0 &&
        replies.map((reply) => (
          <CommentItem
            key={reply.id}
            comment={reply}
            postId={postId}
            onSubmitReply={onSubmitReply}
            depth={depth + 1} // Pass increased depth for child comments
          />
        ))}
    </div>
  );
}

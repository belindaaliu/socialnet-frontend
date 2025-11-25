import React, { useState, useRef, useEffect } from "react";
import RenderContentWithTags from "./RenderContentWithTags";


const MAX_DEPTH_UI = 2;

export default function CommentItem({
  comment,
  postId,
  onSubmitReply,
  depth = 1,
}) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replies, setReplies] = useState(comment.replies || []);
  const inputRef = useRef(null);

  const { author, content, createdAt } = comment;

  useEffect(() => {
    if (showReplyForm && inputRef.current) inputRef.current.focus();
  }, [showReplyForm]);

  const handleReplySubmit = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    const newReply = {
      id: Date.now(),
      content: replyText,
      author: { username: "You", profilePic: "/default-avatar.png" },
      createdAt: new Date(),
      parent_id: comment.id,
      replies: [],
    };

    setReplies((prev) => [...prev, newReply]);

    onSubmitReply && onSubmitReply(replyText, comment.id);

    setReplyText("");
    setShowReplyForm(false);
  };

  const reachedMaxDepth = depth >= MAX_DEPTH_UI;
  const indentSize = Math.min(depth, 5) * 20;

  return (
    <div
      className="comment-item mb-3"
      style={{ paddingLeft: `${depth > 1 ? indentSize : 0}px` }}
    >
      <div
        className="p-2"
        style={{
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
            <div className="fw-semibold">
              {author?.username || "Deleted User"}
            </div>
            <div className="text-muted small mb-1">
              {new Date(createdAt).toLocaleString()}
            </div>
            <div>
              <div>
                <RenderContentWithTags text={content} />
              </div>
            </div>

            {!reachedMaxDepth ? (
              <button
                type="button"
                className="btn btn-link btn-sm text-primary ps-0"
                style={{ fontSize: "0.95em" }}
                onClick={() => {
                  setShowReplyForm((v) => !v);
                  if (!showReplyForm) {
                    setReplyText(`@${author?.username} `);
                  }
                }}
              >
                {showReplyForm ? "Cancel Reply" : "Reply"}
              </button>
            ) : (
              <span className="text-secondary small"></span>
            )}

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
                  />
                  <button
                    type="submit"
                    className="btn btn-sm btn-outline-primary"
                    disabled={!replyText.trim()}
                  >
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

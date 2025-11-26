import React, { useState, useRef, useEffect } from "react";
import RenderContentWithTags from "./RenderContentWithTags";

const MAX_DEPTH_UI = 2;

export default function CommentItem({
  comment,
  postId,
  onSubmitReply,
  depth = 1,
  onCommentEdited,
  onCommentDeleted,
  onEditClick,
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
              {createdAt ? timeAgo(createdAt) : "Invalid date"}
            </div>


            <div>
              <RenderContentWithTags text={content} editable={false} />
            </div>

            {!reachedMaxDepth && (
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
            )}

            {showReplyForm && !reachedMaxDepth && (
              <form onSubmit={handleReplySubmit} className="mt-2">
                <div className="d-flex align-items-center">
                  <RenderContentWithTags
                    ref={inputRef}
                    editable={true}
                    text={replyText}
                    onChange={setReplyText}
                  />
                  <button
                    type="submit"
                    className="btn btn-sm btn-outline-primary ms-2"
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

function timeAgo(date) {
  const now = new Date();
  const past = new Date(date);
  const diff = (now - past) / 1000;

  const seconds = diff;
  const minutes = diff / 60;
  const hours = diff / 3600;
  const days = diff / 86400;
  const weeks = diff / (86400 * 7);
  const months = diff / (86400 * 30);
  const years = diff / (86400 * 365);

  if (seconds < 60) return `${Math.floor(seconds)} seconds ago`;
  if (minutes < 60) return `${Math.floor(minutes)} minutes ago`;
  if (hours < 24) return `${Math.floor(hours)} hours ago`;
  if (days < 7) return `${Math.floor(days)} days ago`;
  if (weeks < 4) return `${Math.floor(weeks)} weeks ago`;
  if (months < 12) return `${Math.floor(months)} months ago`;
  return `${Math.floor(years)} years ago`;
}

import React, { useState, useRef, useEffect } from "react";
import RenderContentWithTags from "./RenderContentWithTags";
import ReusableConfirmationModal from "./ReusableConfirmationModal";
import api from "../services/api";

const MAX_DEPTH_UI = 3;

export default function CommentItem({
  comment,
  postId,
  onSubmitReply,
  onCommentEdited,
  onCommentDeleted,
  depth = 1,
}) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replies, setReplies] = useState(comment.replies || []);
  const inputRef = useRef(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const { author, content, createdAt } = comment;
  const isOwner = currentUser?.id === comment?.author?.id;

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await api.get("/users/me");
        setCurrentUser(res.data.user);
      } catch (err) {
        setCurrentUser(null);
      }
    };
    fetchCurrentUser();
  }, []);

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

  const handleEditClick = () => {
    setEditContent(comment.content);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditContent(comment.content);
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim() || editContent === comment.content) {
      setIsEditing(false);
      return;
    }
    const success = await onCommentEdited?.(comment.id, editContent);
    if (success) {
      setIsEditing(false);
    }
  };

  const handleDeleteConfirm = async () => {
    await onCommentDeleted?.(comment.id);
    setShowDeleteModal(false);
  };


  const reachedMaxDepth = depth >= MAX_DEPTH_UI;
  const indentSize = Math.min(depth, 5) * 20;

  return (
    <div
      className="comment-item mb-3"
      style={{ paddingLeft: `${depth > 1 ? indentSize : 0}px` }}
    >
      <ReusableConfirmationModal
        visible={showDeleteModal}
        title="Delete Comment"
        message="Are you sure you want to delete this comment? This action cannot be undone."
        confirmText="Delete"
        confirmButtonClass="btn-danger"
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
      />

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

            {isOwner && !isEditing && (
              <div className="d-flex gap-2 mb-2">
                <button
                  className="btn btn-sm btn-outline-primary"
                  onClick={handleEditClick}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => setShowDeleteModal(true)}
                >
                  Delete
                </button>
              </div>
            )}

            {isEditing ? (
              <>
                <RenderContentWithTags
                  text={editContent}
                  editable={true}
                  onChange={setEditContent}
                />
                <div className="d-flex justify-content-end gap-2 mt-2">
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={handleCancelEdit}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn btn-sm btn-success"
                    onClick={handleSaveEdit}
                    disabled={!editContent.trim()}
                  >
                    Save
                  </button>
                </div>
              </>
            ) : (
              <div>
                <RenderContentWithTags text={content} editable={false} />
              </div>
            )}

      {!isEditing && !reachedMaxDepth && (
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

            {!isEditing && showReplyForm && !reachedMaxDepth && (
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
              onCommentEdited={onCommentEdited}
              onCommentDeleted={onCommentDeleted}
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
  const diff = (now - past) / 1000; // seconds

  const seconds = Math.floor(diff);
  const minutes = Math.floor(diff / 60);
  const hours   = Math.floor(diff / 3600);
  const days    = Math.floor(diff / 86400);
  const weeks   = Math.floor(diff / (86400 * 7));
  const months  = Math.floor(diff / (86400 * 30));
  const years   = Math.floor(diff / (86400 * 365));

  const plural = (value, unit) => `${value} ${unit}${value === 1 ? "" : "s"} ago`;

  if (seconds < 60) return plural(seconds, "second");
  if (minutes < 60) return plural(minutes, "minute");
  if (hours < 24)   return plural(hours, "hour");
  if (days < 7)     return plural(days, "day");
  if (weeks < 4)    return plural(weeks, "week");
  if (months < 12)  return plural(months, "month");
  return plural(years, "year");
}


import React, { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SearchContext } from "../components/SearchContext";
import RenderContentWithTags from "../components/RenderContentWithTags";
import { toast } from "react-toastify";
import ReusableConfirmationModal from "../components/ReusableConfirmationModal";
import {
  FacebookShareButton,
  TwitterShareButton,
  WhatsappShareButton,
} from "react-share";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookmark as solidBookmark } from "@fortawesome/free-solid-svg-icons";
import {
  faBookmark as regularBookmark,
  faShareSquare,
} from "@fortawesome/free-regular-svg-icons";
import LikeButton from "../components/LikeButton";
import {
  faFacebookF,
  faTwitter,
  faWhatsapp,
} from "@fortawesome/free-brands-svg-icons";

import api from "../services/api";
import "../styles/Post.css";

const PostWrapper = ({ children }) => (
  <div className="post-card">{children}</div>
);

export default function Post({
  post,
  onLikeUpdate,
  showActions = true,
  onCommentUpdate,
  editable = false,
  onSave,
  onDeleted,
}) {
  const [liked, setLiked] = useState(post.liked || false);
  const [likeCount, setLikeCount] = useState(post.like_count || 0);
  const [commentCount, setCommentCount] = useState(post.comment_count || 0);
  const [bookmarked, setBookmarked] = useState(post.bookmarked || false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const { setSearchQuery, setFilter } = useContext(SearchContext);
  const [content, setContent] = useState(post.content || "");
  const [setComments] = useState([]);
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editContent, setEditContent] = useState(content);
  const [editFile, setEditFile] = useState(null);

  const isOwner = user?.id === post?.author?.id;

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await api.get("/users/me");
        setUser(res.data.user);
      } catch (err) {
        console.error("Failed to fetch current user", err);
      }
    };
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    setLiked(post.liked || false);
    setLikeCount(post.like_count || 0);
    setCommentCount(post.comment_count || 0);
    setBookmarked(post.bookmarked || false);
  }, [post]);

  useEffect(() => {
    if (post.comment_count !== commentCount) {
      setCommentCount(post.comment_count || 0);
    }
  }, [post.comment_count, commentCount]);

  useEffect(() => {
    if (onCommentUpdate) {
      onCommentUpdate.current = (newCount) => {
        setCommentCount(newCount);
      };
    }
  }, [onCommentUpdate]);

  useEffect(() => {
    async function loadComments() {
      try {
        const res = await api.get(`/posts/${post.id}/comments`);
        setComments(res.data);
      } catch (err) {
        console.error(err);
      }
    }
    loadComments();
  }, [post.id]);

  useEffect(() => {
    setLiked(post.liked || false);
    setLikeCount(post.like_count || 0);
    setCommentCount(post.comment_count || 0);
    setContent(post.content || "");
  }, [post]);

  const handleLike = async (e) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem("token");
      const res = await api.post(`/posts/${post.id}/like`, null, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      });
      setLiked(res.data.liked);
      setLikeCount(res.data.like_count);
      onLikeUpdate &&
        onLikeUpdate(post.id, res.data.like_count, res.data.liked);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) return;
    try {
      await api.put(`/posts/${post.id}`, { content });
      toast.success("Post updated successfully!");
    } catch (err) {
      console.error("Failed to save post:", err);
    }
  };

  const handleBookmark = async (e) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem("token");
      const res = await api.post(`/posts/${post.id}/bookmark`, null, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      });
      setBookmarked(res.data.bookmarked);
    } catch (err) {
      console.error("Failed to toggle bookmark:", err);
    }
  };

  const handleEdit = () => {
    navigate(`/posts/edit/${post.id}`);
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/posts/${post.id}`);
      toast.success("Post deleted successfully!");
      onDeleted && onDeleted(post.id);
      setShowDeleteModal(false);
    } catch (err) {
      console.error("Failed to delete post:", err);
    }
  };

  const postUrl = `${window.location.origin}/posts/${post.id}`;

  return (
    <PostWrapper>
      {isOwner && (
        <div className="d-flex justify-content-end gap-2 mt-2">
          <button
            className="btn btn-sm btn-outline-primary"
            onClick={handleEdit}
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

      <div className="post-meta">
        <Link to={`/profile/${post.author?.id}`} className="author-link">
          <img
            src={post.author?.profilePic || "/default-avatar.png"}
            alt="avatar"
            className="avatar"
          />
          <strong className="username">
            {post.author?.username || "Unknown"}
          </strong>
        </Link>
        <small className="timestamp">
          {post.createdAt ? timeAgo(post.createdAt) : "Invalid date"}
        </small>
      </div>

      <div
        className="post-content-link"
        onClick={() => {
          if (!editable) navigate(`/posts/${post.id}`);
        }}
        style={{ cursor: editable ? "text" : "pointer" }}
      >
        <div className="post-content">
          {editable ? (
            <>
              <RenderContentWithTags
                text={content}
                editable={true}
                onChange={setContent}
              />
              <button
                className="btn btn-sm btn-outline-primary mt-2"
                onClick={handleSave}
                disabled={!content.trim()}
              >
                Save Post
              </button>
            </>
          ) : (
            <RenderContentWithTags text={content} editable={false} />
          )}
        </div>
        {post.image_url && (
          <img src={post.image_url} alt="post" className="post-image" />
        )}
      </div>

      <ReusableConfirmationModal
        visible={showDeleteModal}
        title="Delete Post"
        message="Are you sure you want to delete this post? This action cannot be undone."
        confirmText="Delete"
        confirmButtonClass="btn-danger"
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
      />

      {showActions && !editable && (
        <div className="post-actions">
          <div className="left-actions">
            <LikeButton
              liked={liked}
              onClick={handleLike}
              likeCount={likeCount}
            />

            {!post.parent_id && (
              <span className="comment-count">{commentCount} comments</span>
            )}
          </div>

          <div className="right-actions" style={{ position: "relative" }}>
            <button
              className="action-btn"
              onClick={(e) => {
                e.stopPropagation();
                setShowShareMenu((sm) => !sm);
              }}
              title="Share"
            >
              <FontAwesomeIcon icon={faShareSquare} />
            </button>

            {showShareMenu && (
              <div
                className="share-menu-dialog"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => navigator.clipboard.writeText(postUrl)}
                  className="share-option"
                >
                  Copy link
                </button>
                <FacebookShareButton
                  url={postUrl}
                  className="share-option brand-share-btn"
                >
                  <FontAwesomeIcon icon={faFacebookF} className="brand-icon" />{" "}
                  Facebook
                </FacebookShareButton>
                <TwitterShareButton
                  url={postUrl}
                  className="share-option brand-share-btn"
                >
                  <FontAwesomeIcon icon={faTwitter} className="brand-icon" />{" "}
                  Twitter
                </TwitterShareButton>
                <WhatsappShareButton
                  url={postUrl}
                  className="share-option brand-share-btn"
                >
                  <FontAwesomeIcon icon={faWhatsapp} className="brand-icon" />{" "}
                  WhatsApp
                </WhatsappShareButton>
              </div>
            )}

            <button
              onClick={handleBookmark}
              className="action-btn"
              title="Bookmark"
            >
              <FontAwesomeIcon
                icon={bookmarked ? solidBookmark : regularBookmark}
              />
            </button>
          </div>
        </div>
      )}
    </PostWrapper>
  );
}

function timeAgo(date) {
  const now = new Date();
  const past = new Date(date);
  const diff = (now - past) / 1000; // seconds

  const seconds = Math.floor(diff);
  const minutes = Math.floor(diff / 60);
  const hours = Math.floor(diff / 3600);
  const days = Math.floor(diff / 86400);
  const weeks = Math.floor(diff / (86400 * 7));
  const months = Math.floor(diff / (86400 * 30));
  const years = Math.floor(diff / (86400 * 365));

  const plural = (value, unit) =>
    `${value} ${unit}${value === 1 ? "" : "s"} ago`;

  if (seconds < 60) return plural(seconds, "second");
  if (minutes < 60) return plural(minutes, "minute");
  if (hours < 24) return plural(hours, "hour");
  if (days < 7) return plural(days, "day");
  if (weeks < 4) return plural(weeks, "week");
  if (months < 12) return plural(months, "month");
  return plural(years, "year");
}

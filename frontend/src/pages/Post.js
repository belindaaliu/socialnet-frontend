import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { SearchContext } from "../components/SearchContext";
import CommentItem from "../components/CommentItem";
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
}) {
  const [liked, setLiked] = useState(post.liked || false);
  const [likeCount, setLikeCount] = useState(post.like_count || 0);
  const [commentCount, setCommentCount] = useState(post.comment_count || 0);
  const [bookmarked, setBookmarked] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const { setSearchQuery, setFilter } = useContext(SearchContext);

  const [comments, setComments] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    setLiked(post.liked || false);
    setLikeCount(post.like_count || 0);
    setCommentCount(post.comment_count || 0);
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

  const handleBookmark = (e) => {
    e.stopPropagation();
    setBookmarked((prev) => !prev);
  };

  const renderContentWithTags = (text) => {
    if (!text) return "";

    return text.split(/(#[a-zA-Z0-9_]+)/g).map((part, i) => {
      if (part.startsWith("#")) {
        const tag = part.substring(1);
        return (
          <span
            key={i}
            className="text-primary fw-bold"
            style={{ cursor: "pointer" }}
            onClick={(e) => {
              e.stopPropagation();
              setSearchQuery(tag);
              setFilter("posts");
              navigate("/search");
            }}
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  const handleAddReply = async (content, parentId) => {
    try {
      const res = await api.post(`/posts/${post.id}/comments`, {
        content,
        parent_id: parentId,
      });
      const newReply = res.data;

      const addReplyRecursively = (list) =>
        list.map((c) => {
          if (c.id === parentId) {
            return { ...c, replies: [...(c.replies || []), newReply] };
          } else if (c.replies?.length > 0) {
            return { ...c, replies: addReplyRecursively(c.replies) };
          } else {
            return c;
          }
        });

      setComments((prev) => addReplyRecursively(prev));
    } catch (err) {
      console.error(err);
    }
  };
  const postUrl = `${window.location.origin}/posts/${post.id}`;

  return (
    <PostWrapper>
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
          {post.createdAt
            ? new Date(post.createdAt).toLocaleString()
            : "Invalid date"}
        </small>
      </div>

      <div
        className="post-content-link"
        onClick={() => navigate(`/posts/${post.id}`)}
        style={{ cursor: "pointer" }}
      >
        <p className="post-content">{renderContentWithTags(post.content)}</p>
        {post.image_url && (
          <img src={post.image_url} alt="post" className="post-image" />
        )}
      </div>

      {showActions && (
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

          <div className="right-actions">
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
              <div className="share-menu-dialog">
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

      {/* Comments Section */}
      <div className="comments-section mt-3">
        {comments.map((c) => (
          <CommentItem
            key={c.id}
            comment={c}
            postId={post.id}
            onSubmitReply={handleAddReply}
          />
        ))}
      </div>
    </PostWrapper>
  );
}

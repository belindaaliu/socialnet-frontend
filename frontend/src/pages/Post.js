import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FacebookShareButton,
  TwitterShareButton,
  WhatsappShareButton,
} from "react-share";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookmark as solidBookmark } from "@fortawesome/free-solid-svg-icons";
import {  faBookmark as regularBookmark,  faShareSquare,} from "@fortawesome/free-regular-svg-icons";
import LikeButton from "../components/LikeButton";
import {
  faFacebookF,
  faTwitter,
  faWhatsapp,
} from "@fortawesome/free-brands-svg-icons";

import api from "../services/api";
import "../styles/Post.css";

const PostWrapper = ({ post, children }) => {
  return <div className="post-card">{children}</div>;
};

export default function Post({ post, onLikeUpdate, showActions = true }) {
  const [liked, setLiked] = useState(post.liked || false);
  const [likeCount, setLikeCount] = useState(post.like_count || 0);
  const [bookmarked, setBookmarked] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);

  useEffect(() => {
    setLiked(post.liked || false);
    setLikeCount(post.like_count || 0);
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

  const handleBookmark = (e) => {
    e.stopPropagation();
    setBookmarked((prev) => !prev);
  };

  const postUrl = `${window.location.origin}/posts/${post.id}`;

  return (
    <PostWrapper post={post}>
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

      <Link to={`/posts/${post.id}`} className="post-content-link">
        <p className="post-content">{post.content}</p>
        {post.image_url && (
          <img src={post.image_url} alt="post" className="post-image" />
        )}
      </Link>

      {showActions && (
        <div className="post-actions">
          <div className="left-actions">
            <LikeButton
              liked={liked}
              onClick={handleLike}
              likeCount={likeCount}
            />
            {!post.parent_id && (
              <span className="comment-count">
                {post.comment_count || 0} comments
              </span>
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
    </PostWrapper>
  );
}

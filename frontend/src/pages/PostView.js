import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import Post from "./Post";
import CommentItem from "../components/CommentItem";
import ErrorPage from "../pages/ErrorPage";
import NotFound from "../pages/NotFound";

const INITIAL_VISIBLE_COMMENTS = 3;

export default function PostView() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [submitError, setSubmitError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [visibleCommentsCount, setVisibleCommentsCount] = useState(
    INITIAL_VISIBLE_COMMENTS
  );

  const fetchPost = useCallback(async () => {
    try {
      const res = await api.get(`/posts/${id}`);
      setPost(res.data);
    } catch (e) {
      console.error("Failed to fetch post:", e);
      setPost(null);
    }
  }, [id]);

  const fetchComments = useCallback(async () => {
    try {
      const res = await api.get(`/posts/${id}/comments`);
      setComments(res.data);
    } catch (err) {
      console.error("Error fetching comments:", err);
      setComments([]);
    }
  }, [id]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await fetchPost();
      await fetchComments();
      setIsLoading(false);
    };
    loadData();
    setVisibleCommentsCount(INITIAL_VISIBLE_COMMENTS);
  }, [id, fetchPost, fetchComments]);

  const submitComment = async (e, text, replyToCommentId = null) => {
    if (e) e.preventDefault();
    setSubmitError(null);
    if (!text.trim()) return;

    try {
      await api.post(`/posts/${id}/comments`, {
        content: text,
        parent_id: id,
        reply_to_comment_id: replyToCommentId,
      });

      setPost((prev) =>
        prev ? { ...prev, comment_count: (prev.comment_count || 0) + 1 } : null
      );

      await fetchComments();

      if (!replyToCommentId) setCommentText("");
    } catch (err) {
      console.error("Comment submission failed:", err);
      if (err.response && err.response.status === 403) {
        setSubmitError(
          err.response.data.error ||
            "The reply depth limit has been reached for this thread."
        );
      } else {
        setSubmitError("Failed to post comment/reply. Please try again.");
      }
    }
  };

  const onSubmitReply = (text, parentCommentId) => {
    submitComment(null, text, parentCommentId);
  };

  const handleCommentEdited = async (commentId, newContent) => {
    try {
      await api.put(`/posts/comments/${commentId}`, { content: newContent });
      await fetchComments();
      return true;
    } catch (err) {
      console.error("Failed to edit comment:", err);
      return false;
    }
  };

  const handleCommentDeleted = async (commentId) => {
    try {
      await api.delete(`/posts/comments/${commentId}`);
      await fetchComments();
    } catch (err) {
      console.error("Failed to delete comment:", err);
    }
  };

  if (isLoading) return <div className="text-center mt-5">Loading...</div>;
  if (notFound) return <NotFound />;        
if (!post)   return <ErrorPage message="Failed to load this post." />;

  return (
    <div
      style={{
        backgroundImage: 'url("/back.jpg")',
        backgroundSize: "cover",
        minHeight: "100vh",
        paddingTop: "50px",
        paddingBottom: "50px",
      }}
    >
      <div className="container mt-4">
        <div className="row justify-content-center g-0 ">
          {/* Left column: Post */}
          <div className="col-md-6">
            <div
              className="card p-3 shadow-sm"
              style={{ maxWidth: "100%" }} // picture takes 90% of column
            >
              <Post post={post} showActions={true} />
            </div>
          </div>

          {/* Right column: Comments */}
          <div className="col-md-4">
            <div className="card p-3 shadow-sm h-100">
              <h5 className="mb-3 border-bottom pb-2">
                Comments ({post.comment_count})
              </h5>

              {submitError && (
                <div className="alert alert-danger" role="alert">
                  {submitError}
                </div>
              )}

              {comments.length === 0 ? (
                <p className="text-muted">
                  No comments yet. Be the first to comment!
                </p>
              ) : (
                <div className="comment-list">
                  {comments.slice(0, visibleCommentsCount).map((c) => (
                    <CommentItem
                      key={c.id}
                      comment={c}
                      postId={post.id}
                      onSubmitReply={onSubmitReply}
                      onCommentEdited={handleCommentEdited}
                      onCommentDeleted={handleCommentDeleted}
                      depth={1}
                    />
                  ))}

                  {comments.length > visibleCommentsCount && (
                    <div
                      className="text-primary mt-3"
                      style={{
                        cursor: "pointer",
                        fontSize: "0.9rem",
                        fontWeight: 500,
                      }}
                      onClick={() =>
                        setVisibleCommentsCount(
                          (prev) => prev + INITIAL_VISIBLE_COMMENTS
                        )
                      }
                    >
                      Show {comments.length - visibleCommentsCount} more comment
                      {comments.length - visibleCommentsCount > 1 ? "s" : ""}
                    </div>
                  )}
                </div>
              )}

              <form
                onSubmit={(e) => submitComment(e, commentText)}
                className="mt-4 pt-3 border-top"
              >
                <div className="d-flex">
                  <input
                    type="text"
                    className="form-control me-2"
                    placeholder="Write a top-level comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={!commentText.trim()}
                  >
                    Post Comment
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

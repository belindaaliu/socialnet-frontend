import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import Post from "./Post";
import CommentItem from "../components/CommentItem";

const INITIAL_VISIBLE_COMMENTS = 3;

const nestComments = (flatComments) => {
  const commentMap = {};
  const topLevelComments = [];

  flatComments.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  flatComments.forEach((comment) => {
    comment.replies = [];
    commentMap[String(comment.id)] = comment;
  });

  flatComments.forEach((comment) => {
    const parentCommentId = comment.reply_to_comment_id
    
      ? String(comment.reply_to_comment_id)
      : null;

    if (parentCommentId && commentMap[parentCommentId]) {
      commentMap[parentCommentId].replies.push(comment);
    } else {
      topLevelComments.push(comment);
    }
  });

  return topLevelComments;
};

export default function PostView() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [submitError, setSubmitError] = useState(null);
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
      const flatComments = res.data || [];
      const nestedCommentTree = nestComments(flatComments);
      setComments(nestedCommentTree);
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
        // route sets parent_id = :id (post id); only send reply_to_comment_id
        parent_id: replyToCommentId ? replyToCommentId : id,
        reply_to_comment_id: replyToCommentId,
      });

      setPost((prev) =>
        prev
          ? { ...prev, comment_count: (prev.comment_count || 0) + 1 }
          : null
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

  const visibleComments = comments.slice(0, visibleCommentsCount);
  const hasMoreComments = comments.length > visibleCommentsCount;

  if (isLoading) return <div className="text-center mt-5">Loading...</div>;
  if (!post) return <div className="text-center mt-5">Error: Post not found.</div>;

  // return (
  //   <div className="container mt-4">
  //     <div className="card p-3 shadow-sm mb-4">
  //       <Post post={post} showActions={true} />
  //     </div>

  //     <div className="card p-3 shadow-sm">
  //       <h5 className="mb-3 border-bottom pb-2">
  //         Comments ({post.comment_count})
  //       </h5>

  //       {submitError && (
  //         <div className="alert alert-danger" role="alert">
  //           {submitError}
  //         </div>
  //       )}

  //       {comments.length === 0 ? (
  //         <p className="text-muted">No comments yet. Be the first to comment!</p>
  //       ) : (
  //         <div className="comment-list">
  //           {visibleComments.map((c) => (
  //             <CommentItem
  //               key={c.id}
  //               comment={c}
  //               postId={id}
  //               onSubmitReply={onSubmitReply}
  //               depth={1}
  //             />
  //           ))}

  //           {hasMoreComments && (
  //             <div
  //               className="text-primary mt-3"
  //               style={{ cursor: "pointer", fontSize: "0.9rem", fontWeight: 500 }}
  //               onClick={() =>
  //                 setVisibleCommentsCount(
  //                   (prev) => prev + INITIAL_VISIBLE_COMMENTS
  //                 )
  //               }
  //             >
  //               Show {comments.length - visibleCommentsCount} more comment
  //               {comments.length - visibleCommentsCount > 1 ? "s" : ""}
  //             </div>
  //           )}
  //         </div>
  //       )}

  //       <form
  //         onSubmit={(e) => submitComment(e, commentText)}
  //         className="mt-4 pt-3 border-top"
  //       >
  //         <div className="d-flex">
  //           <input
  //             type="text"
  //             className="form-control me-2"
  //             placeholder="Write a top-level comment..."
  //             value={commentText}
  //             onChange={(e) => setCommentText(e.target.value)}
  //             disabled={!post}
  //           />
  //           <button
  //             type="submit"
  //             className="btn btn-primary"
  //             disabled={!commentText.trim() || !post}
  //           >
  //             Post Comment
  //           </button>
  //         </div>
  //       </form>
  //     </div>
  //   </div>
  // );

  return (
  <div className="container mt-4">
    <div className="row">

      {/* LEFT SIDEBAR (Empty to match feed width) */}
      <div className="col-md-3"></div>

      {/* CENTER AREA – same width as feed */}
      <div className="col-md-6">

        <div className="card p-3 shadow-sm mb-4">
          <Post post={post} showActions={true} />
        </div>

        <div className="card p-3 shadow-sm">
          <h5 className="mb-3 border-bottom pb-2">
            Comments ({post.comment_count})
          </h5>

          {submitError && (
            <div className="alert alert-danger" role="alert">
              {submitError}
            </div>
          )}

          {comments.length === 0 ? (
            <p className="text-muted">No comments yet. Be the first to comment!</p>
          ) : (
            <div className="comment-list">
              {visibleComments.map((c) => (
                <CommentItem
                  key={c.id}
                  comment={c}
                  postId={id}
                  onSubmitReply={onSubmitReply}
                  depth={1}
                />
              ))}

              {hasMoreComments && (
                <div
                  className="text-primary mt-3"
                  style={{ cursor: "pointer", fontSize: "0.9rem", fontWeight: 500 }}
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

      {/* RIGHT SIDEBAR (empty like feed) */}
      <div className="col-md-3"></div>

    </div>
  </div>
);

}

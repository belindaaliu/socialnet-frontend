import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import Post from "./Post";

export default function PostView() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [id]);

  async function fetchPost() {
    const res = await api.get(`/posts/${id}`);
    setPost(res.data);
  }

  async function fetchComments() {
    const res = await api.get(`/posts/${id}/comments`);
    setComments(res.data);
  }

  async function submitComment(e) {
  e.preventDefault();
  if (!commentText.trim()) return;

  try {
    const res = await api.post(`/posts/${id}/comments`, {
      content: commentText,
    });

    const { newComment, updatedParentPost } = res.data;

    setComments((prev) => [...prev, newComment]);

    setPost((prev) => ({
      ...prev,
      comment_count: updatedParentPost.comment_count,
    }));

    setCommentText("");
  } catch (err) {
    console.error(err);
  }
}


  if (!post) return <div className="text-center mt-5">Loading...</div>;

  return (
    <div className="container mt-4">
      {/* Post Card */}
      <div className="card p-3 shadow-sm mb-4">
        <Post post={post} showActions={true} />
      </div>

      {/* Comments Section */}
      <div className="card p-3 shadow-sm">
        <h5 className="mb-3">Comments</h5>

        {/* Comment List */}
        {comments.length === 0 ? (
          <p className="text-muted">No comments yet. Be the first to comment!</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="border-bottom pb-2 mb-3">
              <div className="d-flex align-items-start">
                <img
                  src={c.author?.profilePic || "/default-avatar.png"}
                  alt="avatar"
                  className="rounded-circle me-2"
                  style={{ width: 40, height: 40, objectFit: "cover" }}
                />

                <div>
                  <strong>{c.author?.username}</strong>
                  <p className="mb-1">{c.content}</p>
                  <small className="text-muted">{new Date(c.createdAt).toLocaleString()}</small>
                </div>
              </div>
            </div>
          ))
        )}

        {/* Comment Input */}
        <form onSubmit={submitComment} className="mt-3">
          <div className="d-flex">
            <input
              type="text"
              className="form-control me-2"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button className="btn btn-primary">Post</button>
          </div>
        </form>
      </div>
    </div>
  );
}

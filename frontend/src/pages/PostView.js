import React, { useEffect, useState } from "react";
import axios from "axios";
import Post from "./Post";

export default function PostView({ match }) {
  const postId = match.params.id;
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    fetch();
    fetchComments();
  }, [postId]);

  async function fetch() {
    const res = await axios.get(`/api/posts/${postId}`);
    setPost(res.data);
  }

  async function fetchComments() {
    const res = await axios.get(`/api/posts/${postId}/comments`);
    setComments(res.data);
  }

  async function submitComment(e) {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `/api/posts/${postId}/comments`,
        { content: commentText },
        {
          headers: { Authorization: token ? `Bearer ${token}` : "" },
        }
      );
      setComments((prev) => [...prev, res.data]);
      setCommentText("");
    } catch (err) {
      console.error(err);
    }
  }

  if (!post) return <div>Loading...</div>;

  return (
    <div>
      <PostCard post={post} />
      <div className="comments">
        <h4>Comments</h4>
        {comments.map((c) => (
          <Post key={c.id} post={c} />
        ))}
      </div>
      <form onSubmit={submitComment}>
        <textarea
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
        />
        <button>Comment</button>
      </form>
    </div>
  );
}

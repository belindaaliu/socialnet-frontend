import React, { useState, useRef } from "react";
import api from "../services/api";
import { FaImage } from "react-icons/fa";

export default function CreatePost({ onCreated }) {
  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const MAX_SIZE = 5 * 1024 * 1024;
  const allowed = ["image/jpeg", "image/png", "image/jpg", "image/webp"];

  function handleFile(e) {
    const f = e.target.files[0];
    if (!f) return setFile(null);
    if (!allowed.includes(f.type)) return setError("Only JPG/PNG/WEBP allowed");
    if (f.size > MAX_SIZE) return setError("File too large (max 5MB)");
    setError("");
    setFile(f);
  }
  
  async function submit(e) {
  e.preventDefault();

  if (!content.trim() && !file) {
    setError("Post must contain content or an image");
    return;
  }

  const trimmed = content.trim();
  if (trimmed && (trimmed.length < 1 || trimmed.length > 5000)) {
    setError("Content must be between 1 and 5000 characters");
    return;
  }

  try {
    const form = new FormData();
    form.append("content", content);
    if (file) form.append("image", file);

    const res = await api.post("/posts", form);

    onCreated(res.data);
    setContent("");
    setFile(null);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  } catch (err) {
    const raw = err.response?.data?.error || "Upload failed";

    if (raw.includes("Post must contain content or an image")) {
      setError("Post must contain content or an image");
    } else if (raw.includes("Content must be between 1 and 5000 characters")) {
      setError("Content must be between 1 and 5000 characters");
    } else {
      setError("Upload failed");
    }
  }
}
  return (
    <div className="create-post">
      <form onSubmit={submit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind?"
          className="create-post-content"
          rows="5"
        />

        <input
          id="fileUpload"
          type="file"
          accept="image/*"
          onChange={handleFile}
          ref={fileInputRef}
          className="hidden-file-input"
        />

        <div className="post-actions">
          <label htmlFor="fileUpload" className="upload-icon">
            <FaImage size={28} /> Photo
          </label>

          <button type="submit" className="post-btn">
            Post
          </button>
        </div>

        {file && <div>Preview: {file.name}</div>}
        {error && <div style={{ color: "red" }}>{error}</div>}
      </form>
    </div>
  );
}

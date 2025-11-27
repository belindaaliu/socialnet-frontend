import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { FaImage } from "react-icons/fa";
import { toast } from "react-toastify";


export default function EditPost() {
  const { id } = useParams();
  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [existingImage, setExistingImage] = useState(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const MAX_SIZE = 5 * 1024 * 1024;
  const allowed = ["image/jpeg", "image/png", "image/jpg", "image/webp"];

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await api.get(`/posts/${id}`);
        setContent(res.data.content);
        setExistingImage(res.data.image_url || null);
      } catch (err) {
        setError("Failed to load post");
      }
    };
    fetchPost();
  }, [id]);

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) {
      setFile(null);
      return;
    }
    if (!allowed.includes(f.type)) return setError("Only JPG/PNG/WEBP allowed");
    if (f.size > MAX_SIZE) return setError("File too large (max 5MB)");
    setError("");
    setFile(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();
      formData.append("content", content);
      if (file) formData.append("image", file);

      await api.put(`/posts/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Post updated successfully!");
      navigate("/posts/friends");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Update failed");
      toast.error("Failed to update post.");
    }
  };
  
  return (
    <div className="container py-5">
      <h2>Edit Post</h2>
      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
          className="form-control mb-2"
        />
        {existingImage && !file && (
          <div className="mb-2">
            <img
              src={existingImage}
              alt="current"
              style={{ maxWidth: "200px", display: "block", marginBottom: "10px" }}
            />
          </div>
        )}
        {file && (
          <div className="mb-2">
            <img
              src={URL.createObjectURL(file)}
              alt="preview"
              style={{ maxWidth: "200px", display: "block", marginBottom: "10px" }}
            />
          </div>
        )}

        <div className="mb-2">
          <label htmlFor="fileUpload" className="btn btn-secondary">
            <FaImage /> {file ? "Change Photo" : "Upload Photo"}
          </label>
          <input
            id="fileUpload"
            type="file"
            accept="image/*"
            onChange={handleFile}
            ref={fileInputRef}
            className="d-none"
          />
        </div>

        <button type="submit" className="btn btn-primary">
          Save Changes
        </button>

        {error && <div className="text-danger mt-2">{error}</div>}
      </form>
    </div>
  );
}

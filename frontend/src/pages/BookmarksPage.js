import { useState, useEffect } from "react";
import api from "../services/api";
import Post from "./Post";

export default function BookmarksPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/posts/bookmarks/me");
        setPosts(res.data || []);
      } catch (err) {
        console.error("Failed to load bookmarks", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <div className="text-center mt-5">Loading bookmarks...</div>;
  }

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
        <div className="row justify-content-center g-0">
          <div className="col-md-6">
            <h4 className="mb-3">Your Bookmarks</h4>

            {posts.length === 0 ? (
              <p className="text-muted">You have no bookmarked posts.</p>
            ) : (
              posts
                .filter((p) => p.status === "approved" && !p.parent_id)
                .map((p) => (
                  <div key={p.id} className="mb-3">
                    <div className="card p-3 shadow-sm" style={{ maxWidth: "100%" }}>
                      <Post post={p} showActions={true} />
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

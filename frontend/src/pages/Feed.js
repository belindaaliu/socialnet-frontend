import React, { useState, useCallback, useEffect } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Post from "./Post";
import CreatePost from "./CreatePost";

const PAGE_SIZE = 3;

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const [trending, setTrending] = useState([]);

  // AI Assistant state
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState([]);
  const [answer, setAnswer] = useState("");
  const navigate = useNavigate();

  const loadTrending = async () => {
    try {
      const res = await api.get("/trending");
      setTrending(res.data);
    } catch (err) {
      console.error("Trending load error:", err);
    }
  };

  const fetchMore = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);

    try {
      const res = await api.get("/posts/all", {
        params: {
          limit: PAGE_SIZE,
          offset: offset,
        },
      });

      const data = res.data;

      if (!data || data.length < PAGE_SIZE) {
        setHasMore(false);
      }

      setPosts((prev) => [...prev, ...data]);
      setOffset((prev) => prev + PAGE_SIZE);
    } catch (error) {
      console.error(
        "Error loading posts from API:",
        error.response ? error.response.data : error.message
      );
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [offset, hasMore, loading]);

  useEffect(() => {
    if (posts.length === 0 && offset === 0) {
      fetchMore();
    }

    loadTrending();
  }, []);

  const addPostToTop = (post) => {
    if (post.parent_id) {
      console.log("Comment/Reply created, not adding to main feed:", post.id);
      return;
    }
    if (post.status === "flagged") {
      alert(
        "Your post has been flagged for admin review and will not be visible until approved."
      );
      return;
    }
    setPosts((prev) => [post, ...prev]);
  };

  const updatePostLike = (postId, likeCount, liked) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, like_count: likeCount, liked } : p
      )
    );
  };

  const renderLoader = (
    <div className="text-center py-3">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );

  const askAi = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer("");
    try {
      const res = await api.post("/assistant/ask", { question });
      const newAnswer = res.data.answer;

      setAnswer(newAnswer);

      // Add to history
      setHistory((prev) => {
        const updated = [...prev, { question, answer: newAnswer }];
        return updated.slice(-5); // keep only last 5
      });

      setQuestion(""); // clear input
    } catch (err) {
      setAnswer("Sorry, I couldn't process that right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        backgroundImage: 'url("/back.jpg")',
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
        minHeight: "100vh",
        paddingTop: "50px",
        paddingBottom: "50px",
      }}
    >
      <div className="container mt-4">
        <div className="row">
          {/* Left Sidebar */}
          <div className="col-md-3">
            <div className="mb-4">
              <h5 className="mb-3">People You May Know</h5>
              <div className="card mb-2 p-2">
                <div className="d-flex align-items-center mb-2">
                  <div
                    className="rounded-circle bg-secondary me-2"
                    style={{ width: 40, height: 40 }}
                  ></div>
                  <span className="fw-bold">User 1</span>
                </div>
                <div className="d-flex align-items-center mb-2">
                  <div
                    className="rounded-circle bg-secondary me-2"
                    style={{ width: 40, height: 40 }}
                  ></div>
                  <span className="fw-bold">User 2</span>
                </div>
                <div className="d-flex align-items-center">
                  <div
                    className="rounded-circle bg-secondary me-2"
                    style={{ width: 40, height: 40 }}
                  ></div>
                  <span className="fw-bold">User 3</span>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <h5 className="mb-3">Trending Topics</h5>

              <div className="card p-2">
                {trending.length === 0 ? (
                  <p className="text-muted">No trending topics yet</p>
                ) : (
                  trending.map((topic, index) => (
                    <div
                      key={index}
                      className="d-flex justify-content-between align-items-center border-bottom py-2"
                      style={{ cursor: "pointer" }}
                      onClick={() =>
                        navigate(`/search?tag=${encodeURIComponent(topic.tag)}`)
                      }
                    >
                      <span className="fw-bold text-primary">#{topic.tag}</span>
                      <span className="text-muted small">
                        {topic.count} posts
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="mb-4">
              <input
                type="text"
                className="form-control"
                placeholder="Search #hashtags"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const value = e.target.value.replace("#", "").trim();
                    if (value.length > 0) navigate(`/search?tag=${value}`);
                  }
                }}
              />
            </div>
            <div className="mb-4">
              <CreatePost onCreated={addPostToTop} />
            </div>

            {posts.length === 0 && loading ? (
              renderLoader
            ) : (
              <InfiniteScroll
                dataLength={posts.length}
                next={fetchMore}
                hasMore={hasMore}
                loader={hasMore && loading ? renderLoader : null}
                endMessage={
                  <p className="text-center text-muted py-3">
                    <b>You've reached the end of the feed!</b>
                  </p>
                }
                style={{ overflow: "visible" }}
              >
                {posts.map((p) => (
                  <div className="mb-4" key={p.id}>
                    <Post post={p} onLikeUpdate={updatePostLike} />
                  </div>
                ))}
              </InfiniteScroll>
            )}

            {posts.length === 0 && !loading && !hasMore && (
              <p className="text-center text-muted py-5">
                No posts found. Be the first to post!
              </p>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="col-md-3">
            <div className="mb-4">
              <h5 className="mb-3">Friends Online</h5>
              <div className="card p-2">
                <div className="d-flex align-items-center mb-2">
                  <div
                    className="rounded-circle bg-success me-2"
                    style={{ width: 30, height: 30 }}
                  ></div>
                  <span>Friend 1</span>
                </div>
                <div className="d-flex align-items-center mb-2">
                  <div
                    className="rounded-circle bg-success me-2"
                    style={{ width: 30, height: 30 }}
                  ></div>
                  <span>Friend 2</span>
                </div>
                <div className="d-flex align-items-center">
                  <div
                    className="rounded-circle bg-success me-2"
                    style={{ width: 30, height: 30 }}
                  ></div>
                  <span>Friend 3</span>
                </div>
              </div>
            </div>
            {/* AI Assistant */}
            <div className="mb-4">
              <h5 className="mb-3">AI Assistant</h5>
              <div className="card p-3">
                <p className="mb-2">Ask me Anything</p>
                <input
                  type="text"
                  className="form-control mb-2"
                  placeholder="Type your question"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                />
                <button
                  className="btn btn-primary w-100"
                  onClick={askAi}
                  disabled={loading}
                >
                  {loading ? "Thinking..." : "Ask"}
                </button>

                {/* Show history */}
                {history.length > 0 && (
                  <div className="mt-3">
                    <h6>Conversation History (last 5)</h6>
                    <ul className="list-group">
                      {[...history].reverse().map((item, idx) => (
                        <li key={idx} className="list-group-item">
                          <p>
                            <strong>You:</strong> {item.question}
                          </p>
                          <p>
                            <strong>AI:</strong> {item.answer}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

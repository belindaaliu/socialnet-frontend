import React, { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import InfiniteScroll from "react-infinite-scroll-component";
import api from "../services/api";
import Post from "./Post";
import CreatePost from "./CreatePost";

const PAGE_SIZE = 3;

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const fetchMore = useCallback(async () => {
    try {
      const res = await api.get("/posts", {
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
      console.error("Error loading posts:", error);
      setHasMore(false);
    }
  }, [offset]);

  const addPostToTop = (post) => {
    setPosts((prev) => [post, ...prev]);
  };

  const updatePostLike = (postId, likeCount, liked) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, like_count: likeCount, liked } : p
      )
    );
  };

  return (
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
            <div className="list-group">
              <a href="#" className="list-group-item list-group-item-action">
                #Topic 1
              </a>
              <a href="#" className="list-group-item list-group-item-action">
                #Topic 2
              </a>
              <a href="#" className="list-group-item list-group-item-action">
                #Topic 3
              </a>
            </div>
          </div>
        </div>

        {/* Center Feed */}
        <div className="col-md-6">
          <div className="mb-4">
            <CreatePost onCreated={addPostToTop} />
          </div>
          <InfiniteScroll
            dataLength={posts.length}
            next={fetchMore}
            hasMore={hasMore}
            loader={
              <div className="text-center">
                <span className="spinner-border"></span>
              </div>
            }
            endMessage={<p className="text-center text-muted">No more posts</p>}
          >
            {posts.map((p) => (
              <div className="mb-4" key={p.id}>
                {/* <Post post={p} onLikeUpdate={updatePostLike} /> */}
                <Link
                  to={`/post/${p.id}`}
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <Post post={p} onLikeUpdate={updatePostLike} />
                </Link>
              </div>
            ))}
          </InfiniteScroll>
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
              />
              <button className="btn btn-primary w-100">Ask</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

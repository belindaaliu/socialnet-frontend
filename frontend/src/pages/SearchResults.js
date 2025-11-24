import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import InfiniteScroll from "react-infinite-scroll-component";
import api from "../services/api";
import Post from "./Post";

const PAGE_SIZE = 5;

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const tag = searchParams.get("tag");

  const [posts, setPosts] = useState([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  // Fetch posts by tag
  const fetchResults = useCallback(async () => {
    if (!tag || loading || !hasMore) return;

    setLoading(true);

    try {
      const res = await api.get("/posts/search", {
        params: {
          tag,
          limit: PAGE_SIZE,
          offset: offset,
        },
      });

      const data = res.data || [];

      if (data.length < PAGE_SIZE) {
        setHasMore(false);
      }

      setPosts((prev) => [...prev, ...data]);
      setOffset((prev) => prev + PAGE_SIZE);
    } catch (err) {
      console.error("Search error:", err);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [tag, offset, loading, hasMore]);

  useEffect(() => {
    setPosts([]);
    setOffset(0);
    setHasMore(true);

    if (tag) fetchResults();
  }, [tag]);

  return (
    <div className="container py-4" style={{ minHeight: "100vh" }}>
      <h3 className="mb-4">
        Search results for:{" "}
        <span className="text-primary">#{tag}</span>
      </h3>

      {posts.length === 0 && !loading && (
        <p className="text-muted">No posts found for this hashtag.</p>
      )}

      <InfiniteScroll
        dataLength={posts.length}
        next={fetchResults}
        hasMore={hasMore}
        loader={
          <div className="text-center py-3">
            <div className="spinner-border" role="status"></div>
          </div>
        }
        endMessage={
          posts.length > 0 && (
            <p className="text-center text-muted py-3">
              <b>No more posts</b>
            </p>
          )
        }
        style={{ overflow: "visible" }}
      >
        {posts.map((post) => (
          <div className="mb-4" key={post.id}>
            <Post post={post} />
          </div>
        ))}
      </InfiniteScroll>
    </div>
  );
}

import React, { useContext, useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Post from "./Post";
import { SearchContext } from "../components/SearchContext";

export default function SearchPage() {
  const { searchQuery, setSearchQuery, filter, setFilter } = useContext(SearchContext);


  const [activeTab, setActiveTab] = useState(filter || "posts");

  const [loading, setLoading] = useState(false);

  const [postResults, setPostResults] = useState([]);
  const [userResults, setUserResults] = useState([]);
  const [mediaResults, setMediaResults] = useState([]);
  const [tagResults, setTagResults] = useState([]);

  const fetchResults = useCallback(async () => {
    if (!searchQuery) return;

    setLoading(true);

    try {
      const res = await api.get("/search", {
        params: { q: searchQuery, type: activeTab },
      });

      switch (activeTab) {
        case "posts":
          setPostResults(res.data);
          break;
        case "people":
          setUserResults(res.data);
          break;
        case "media":
          setMediaResults(res.data);
          break;
        case "hashtags":
          setTagResults(res.data);
          break;
        default:
          break;
      }
    } catch (err) {
      console.log(err);
    }

    setLoading(false);
  }, [searchQuery, activeTab]);

  useEffect(() => {
    setFilter(activeTab);
    fetchResults();
  }, [activeTab, searchQuery, fetchResults, setFilter]);

  const handleTagClick = (tag) => {
    setSearchQuery(tag);
    setFilter("posts");
    setActiveTab("posts");
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-4">
        Search results for:{" "}
        <span className="text-primary">"{searchQuery}"</span>
      </h3>

      {/* TABS */}
      <ul className="nav nav-tabs mb-3">
        {["posts", "people", "media", "hashtags"].map((tab) => (
          <li className="nav-item" key={tab}>
            <button
              className={`nav-link ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          </li>
        ))}
      </ul>

      {/* LOADING */}
      {loading ? (
        <div className="text-center py-4">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : (
        <>
          {/* POSTS TAB */}
          {activeTab === "posts" &&
            (postResults.length === 0 ? (
              <p className="text-muted">No posts found.</p>
            ) : (
              postResults.map((p) => <Post key={p.id} post={p} />)
            ))}

          {/* PEOPLE TAB */}
          {activeTab === "people" &&
            (userResults.length === 0 ? (
              <p className="text-muted">No users found.</p>
            ) : (
              userResults.map((u) => (
                <Link
                  key={u.id}
                  to={`/profile/${u.id}`}
                  className="d-flex align-items-center mb-3 text-decoration-none"
                >
                  <img
                    src={u.profilePic || "/default-avatar.png"}
                    alt=""
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: "50%",
                      marginRight: 10,
                      objectFit: "cover",
                    }}
                  />
                  <strong>{u.username}</strong>
                </Link>
              ))
            ))}

          {/* MEDIA TAB */}
          {activeTab === "media" &&
            (mediaResults.length === 0 ? (
              <p className="text-muted">No images/videos found.</p>
            ) : (
              <div className="row">
                {mediaResults.map((m) => (
                  <div className="col-4 mb-3" key={m.id}>
                    <img
                      src={m.image_url}
                      alt=""
                      className="img-fluid rounded"
                      style={{ objectFit: "cover", height: 150, width: "100%" }}
                    />
                  </div>
                ))}
              </div>
            ))}

          {/* HASHTAGS TAB */}
          {activeTab === "hashtags" &&
            (tagResults.length === 0 ? (
              <p className="text-muted">No hashtags found.</p>
            ) : (
              tagResults.map((tag, i) => (
                <div
                  key={i}
                  className="d-flex justify-content-between py-2 border-bottom"
                  style={{ cursor: "pointer" }}
                  onClick={() => handleTagClick(tag.tag)}
                >
                  <span className="fw-bold text-primary">#{tag.tag}</span>
                  <span className="text-muted small">{tag.count} posts</span>
                </div>
              ))
            ))}
        </>
      )}
    </div>
  );
}



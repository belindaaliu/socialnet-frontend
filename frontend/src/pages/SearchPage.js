// import React, { useContext, useEffect, useState, useCallback } from "react";
// import { Link } from "react-router-dom";
// import api from "../services/api";
// import Post from "./Post";
// import { SearchContext } from "../components/SearchContext";

// export default function SearchPage() {
//   const { searchQuery, setSearchQuery, filter, setFilter } = useContext(SearchContext);


//   const [activeTab, setActiveTab] = useState(filter || "posts");

//   const [loading, setLoading] = useState(false);

//   const [postResults, setPostResults] = useState([]);
//   const [userResults, setUserResults] = useState([]);
//   const [mediaResults, setMediaResults] = useState([]);
//   const [tagResults, setTagResults] = useState([]);

//   const fetchResults = useCallback(async () => {
//     if (!searchQuery) return;

//     setLoading(true);

//     try {
//       const res = await api.get("/search", {
//         params: { q: searchQuery, type: activeTab },
//       });

//       switch (activeTab) {
//         case "posts":
//           setPostResults(res.data);
//           break;
//         case "people":
//           setUserResults(res.data);
//           break;
//         case "media":
//           setMediaResults(res.data);
//           break;
//         case "hashtags":
//           setTagResults(res.data);
//           break;
//         default:
//           break;
//       }
//     } catch (err) {
//       console.log(err);
//     }

//     setLoading(false);
//   }, [searchQuery, activeTab]);

//   useEffect(() => {
//     setFilter(activeTab);
//     fetchResults();
//   }, [activeTab, searchQuery, fetchResults, setFilter]);

//   const handleTagClick = (tag) => {
//     setSearchQuery(tag);
//     setFilter("posts");
//     setActiveTab("posts");
//   };

//   return (
//     <div className="container mt-4">
//       <h3 className="mb-4">
//         Search results for:{" "}
//         <span className="text-primary">"{searchQuery}"</span>
//       </h3>

//       {/* TABS */}
//       <ul className="nav nav-tabs mb-3">
//         {["posts", "people", "media", "hashtags"].map((tab) => (
//           <li className="nav-item" key={tab}>
//             <button
//               className={`nav-link ${activeTab === tab ? "active" : ""}`}
//               onClick={() => setActiveTab(tab)}
//             >
//               {tab.charAt(0).toUpperCase() + tab.slice(1)}
//             </button>
//           </li>
//         ))}
//       </ul>

//       {/* LOADING */}
//       {loading ? (
//         <div className="text-center py-4">
//           <div className="spinner-border text-primary"></div>
//         </div>
//       ) : (
//         <>
//           {/* POSTS TAB */}
//           {activeTab === "posts" &&
//             (postResults.length === 0 ? (
//               <p className="text-muted">No posts found.</p>
//             ) : (
//               postResults.map((p) => <Post key={p.id} post={p} />)
//             ))}

//           {/* PEOPLE TAB */}
//           {activeTab === "people" &&
//             (userResults.length === 0 ? (
//               <p className="text-muted">No users found.</p>
//             ) : (
//               userResults.map((u) => (
//                 <Link
//                   key={u.id}
//                   to={`/profile/${u.id}`}
//                   className="d-flex align-items-center mb-3 text-decoration-none"
//                 >
//                   <img
//                     src={u.profilePic || "/default-avatar.png"}
//                     alt=""
//                     style={{
//                       width: 50,
//                       height: 50,
//                       borderRadius: "50%",
//                       marginRight: 10,
//                       objectFit: "cover",
//                     }}
//                   />
//                   <strong>{u.username}</strong>
//                 </Link>
//               ))
//             ))}

//           {/* MEDIA TAB */}
//           {activeTab === "media" &&
//             (mediaResults.length === 0 ? (
//               <p className="text-muted">No images/videos found.</p>
//             ) : (
//               <div className="row">
//                 {mediaResults.map((m) => (
//                   <div className="col-4 mb-3" key={m.id}>
//                     <img
//                       src={m.image_url}
//                       alt=""
//                       className="img-fluid rounded"
//                       style={{ objectFit: "cover", height: 150, width: "100%" }}
//                     />
//                   </div>
//                 ))}
//               </div>
//             ))}

//           {/* HASHTAGS TAB */}
//           {activeTab === "hashtags" &&
//             (tagResults.length === 0 ? (
//               <p className="text-muted">No hashtags found.</p>
//             ) : (
//               tagResults.map((tag, i) => (
//                 <div
//                   key={i}
//                   className="d-flex justify-content-between py-2 border-bottom"
//                   style={{ cursor: "pointer" }}
//                   onClick={() => handleTagClick(tag.tag)}
//                 >
//                   <span className="fw-bold text-primary">#{tag.tag}</span>
//                   <span className="text-muted small">{tag.count} posts</span>
//                 </div>
//               ))
//             ))}
//         </>
//       )}
//     </div>
//   );
// }

import React, {
  useState,
  useEffect,
  useRef,
  useContext,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useNavigate } from "react-router-dom";
import { SearchContext } from "../components/SearchContext";
import axios from "axios";
import "../styles/RenderContentWithTags.css";

const RenderContentWithTags = forwardRef(
  ({ text = "", editable = false, onChange = null }, ref) => {
    const { setSearchQuery, setFilter } = useContext(SearchContext);
    const navigate = useNavigate();

    const [value, setValue] = useState(text);
    const [suggestions, setSuggestions] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [query, setQuery] = useState("");
    const [cursorPos, setCursorPos] = useState(0);

    const inputRef = useRef(null);
    const wrapperRef = useRef(null);

    useImperativeHandle(ref, () => inputRef.current);

    useEffect(() => {
      setValue(text);
    }, [text]);

    // Detect current @ or # word at cursor
    const detectCurrentWord = (val, pos) => {
      const left = val.slice(0, pos);
      const match = left.match(/([@#]\w*)$/);
      return match ? match[1] : "";
    };

    const fetchSuggestions = async (q) => {
      if (!q) {
        setSuggestions([]);
        setShowDropdown(false);
        return;
      }

      try {
        const res = await axios.get("/api/search/autocomplete", {
          params: { q },
        });
        setSuggestions(res.data || []);
        setShowDropdown((res.data || []).length > 0);
      } catch (err) {
        console.error("Autocomplete fetch error:", err);
        setSuggestions([]);
        setShowDropdown(false);
      }
    };

    const handleChange = (e) => {
      const newVal = e.target.value;
      const pos = e.target.selectionStart;

      setCursorPos(pos);
      setValue(newVal);
      onChange && onChange(newVal);

      const currentWord = detectCurrentWord(newVal, pos);
      setQuery(currentWord);

      if (currentWord.startsWith("@") || currentWord.startsWith("#")) {
        fetchSuggestions(currentWord);
      } else {
        setSuggestions([]);
        setShowDropdown(false);
      }
    };

    // Single source of tag insertion: this handleSelect
    const handleSelect = (item) => {
      if (!inputRef.current) return;

      const val = inputRef.current.value;
      const start = val.slice(0, cursorPos);
      const end = val.slice(cursorPos);

      const wordStart = cursorPos - query.length;

      const prefix = item.type === "user" ? "@" : "#";
      const clean = (item.value || item.display || "")
        .toString()
        .replace(/^[@#]/, "");

      const insertText = prefix + clean;
      const newText = start.slice(0, wordStart) + insertText + end;

      setValue(newText);
      onChange && onChange(newText);
      setShowDropdown(false);

      const newCursorPos = wordStart + insertText.length;
      setTimeout(() => {
        inputRef.current.setSelectionRange(newCursorPos, newCursorPos);
        inputRef.current.focus();
      }, 0);
    };

    const handleBlur = () => {
      setTimeout(() => setShowDropdown(false), 100);
    };

    const renderText = (txt) => {
      if (!txt) return null;

      const URL_REGEX =
        /(https?:\/\/[^\s]+|www\.[^\s]+)|(@[a-zA-Z0-9_]+)|#[a-zA-Z0-9_]+/g;
      const parts = txt.split(URL_REGEX);
      const matches = [...txt.matchAll(URL_REGEX)].map((m) => m[0]);
      let matchIndex = 0;

      return (
        <div style={{ whiteSpace: "pre-wrap" }}>
          {parts.map((part, i) => {
            if (part !== undefined && part !== "") {
              return <span key={`p${i}`}>{part}</span>;
            }

            const match = matches[matchIndex++];
            if (!match) return null;

            if (match.startsWith("http") || match.startsWith("www")) {
              const href = match.startsWith("www")
                ? `https://${match}`
                : match;
              return (
                <a
                  key={`url${i}`}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary fw-semibold"
                  style={{ textDecoration: "underline" }}
                >
                  {match}
                </a>
              );
            }

            if (match.startsWith("@")) {
              const username = match.slice(1);
              return (
                <span
                  key={`m${i}`}
                  className="text-info fw-bold"
                  style={{ cursor: "pointer" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/profile/${username}`);
                  }}
                  title={`View ${username}'s profile`}
                >
                  {match}
                </span>
              );
            }

            if (match.startsWith("#")) {
              const tag = match.slice(1);
              return (
                <span
                  key={`h${i}`}
                  className="text-primary fw-bold"
                  style={{ cursor: "pointer" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchQuery(tag);
                    setFilter("hashtags");
                    navigate(`/search`);
                  }}
                  title={`Search for #${tag}`}
                >
                  {match}
                </span>
              );
            }

            return <span key={`o${i}`}>{match}</span>;
          })}
        </div>
      );
    };

    return (
      <div ref={wrapperRef} style={{ position: "relative", width: "100%" }}>
        {editable ? (
          <>
            <textarea
              ref={inputRef}
              value={value}
              onChange={handleChange}
              onBlur={handleBlur}
              className="form-control"
              rows={3}
              placeholder="Type your message..."
            />
            {showDropdown && suggestions.length > 0 && (
              <ul className="autocomplete-dropdown list-group shadow-sm">
                {suggestions.map((s, i) => (
                  <li
                    key={i}
                    className="list-group-item list-group-item-action"
                    style={{ cursor: "pointer" }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(s);
                    }}
                  >
                    {s.type === "user" && "@"}
                    {s.type === "hashtag" && "#"}
                    {s.display || s.value}
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          renderText(value)
        )}
      </div>
    );
  }
);

export default RenderContentWithTags;


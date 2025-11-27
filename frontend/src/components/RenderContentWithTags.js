// import React, {
//   useState,
//   useEffect,
//   useRef,
//   useContext,
//   forwardRef,
//   useImperativeHandle,
// } from "react";
// import { useNavigate } from "react-router-dom";
// import { SearchContext } from "../components/SearchContext";
// import axios from "axios";
// import "../styles/RenderContentWithTags.css";

// const RenderContentWithTags = forwardRef(
//   ({ text = "", editable = false, onChange = null }, ref) => {
//     const { setSearchQuery, setFilter } = useContext(SearchContext);
//     const navigate = useNavigate();

//     const [value, setValue] = useState(text);
//     const [suggestions, setSuggestions] = useState([]);
//     const [showDropdown, setShowDropdown] = useState(false);
//     const [query, setQuery] = useState("");
//     const [cursorPos, setCursorPos] = useState(0);

//     const inputRef = useRef(null);
//     const wrapperRef = useRef(null);

//     useImperativeHandle(ref, () => inputRef.current);

//     useEffect(() => {
//       setValue(text);
//     }, [text]);

//     const detectCurrentWord = (val, pos) => {
//       const left = val.slice(0, pos);
//       const match = left.match(/([@#]\w*)$/);
//       if (!match) return "";
//       const raw = match[1];
//       const prefix = raw.startsWith("#") ? "#" : "@";
//       const clean = raw.replace(/^[@#]+/, "");
//       return clean ? prefix + clean : prefix;
//     };

//     const fetchSuggestions = async (q) => {
//       if (!q) {
//         setSuggestions([]);
//         setShowDropdown(false);
//         return;
//       }

//       try {
//         const res = await axios.get("/api/search/autocomplete", {
//           params: { q },
//         });
//         setSuggestions(res.data);
//         setShowDropdown(res.data.length > 0);
//       } catch (err) {
//         console.error("Autocomplete fetch error:", err);
//         setSuggestions([]);
//         setShowDropdown(false);
//       }
//     };

//     const handleChange = (e) => {
//       const newVal = e.target.value;
//       const pos = e.target.selectionStart;
//       setCursorPos(pos);
//       setValue(newVal);
//       onChange && onChange(newVal);

//       const currentWord = detectCurrentWord(newVal, pos);
//       setQuery(currentWord);
//       //   fetchSuggestions(currentWord);
//       if (currentWord.startsWith("@") || currentWord.startsWith("#")) {
//         fetchSuggestions(currentWord);
//       } else {
//         setSuggestions([]);
//         setShowDropdown(false);
//       }
//     };

//     const handleSelect = (item) => {
//       if (!inputRef.current) return;

//       const val = inputRef.current.value;
//       const start = val.slice(0, cursorPos);
//       const end = val.slice(cursorPos);

//       const wordStart = cursorPos - query.length;
//       const insertText =
//         (item.type === "user" ? "@" : "#") + item.value.replace(/^[@#]/, "");
//       const newText = start.slice(0, wordStart) + insertText + end;

//       setValue(newText);
//       onChange && onChange(newText);
//       setShowDropdown(false);

//       const newCursorPos = wordStart + insertText.length;
//       setTimeout(() => {
//         inputRef.current.setSelectionRange(newCursorPos, newCursorPos);
//         inputRef.current.focus();
//       }, 0);
//     };

//     const handleBlur = () => {
//       setTimeout(() => setShowDropdown(false), 100);
//     };

//     const renderText = (txt) => {
//       if (!txt) return null;

//       const URL_REGEX =
//         /(https?:\/\/[^\s]+|www\.[^\s]+)|(@[a-zA-Z0-9_]+)|#[a-zA-Z0-9_]+/g;
//       const parts = txt.split(URL_REGEX);
//       const matches = [...txt.matchAll(URL_REGEX)].map((m) => m[0]);
//       let matchIndex = 0;

//       return (
//         <div style={{ whiteSpace: "pre-wrap" }}>
//           {parts.map((part, i) => {
//             if (part !== undefined && part !== "")
//               return <span key={`p${i}`}>{part}</span>;

//             const match = matches[matchIndex++];
//             if (!match) return null;

//             if (match.startsWith("http") || match.startsWith("www")) {
//               const href = match.startsWith("www") ? `https://${match}` : match;
//               return (
//                 <a
//                   key={`url${i}`}
//                   href={href}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="text-primary fw-semibold"
//                   style={{ textDecoration: "underline" }}
//                 >
//                   {match}
//                 </a>
//               );
//             }

//             if (match.startsWith("@")) {
//               const username = match.slice(1);
//               return (
//                 <span
//                   key={`m${i}`}
//                   className="text-info fw-bold"
//                   style={{ cursor: "pointer" }}
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     navigate(`/profile/${username}`);
//                   }}
//                   title={`View ${username}'s profile`}
//                 >
//                   {match}
//                 </span>
//               );
//             }

//             if (match.startsWith("#")) {
//               const tag = match.slice(1);
//               return (
//                 <span
//                   key={`h${i}`}
//                   className="text-primary fw-bold"
//                   style={{ cursor: "pointer" }}
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     setSearchQuery(tag);
//                     setFilter("hashtags");
//                     navigate(`/search`);
//                   }}
//                   title={`Search for #${tag}`}
//                 >
//                   {match}
//                 </span>
//               );
//             }

//             return <span key={`o${i}`}>{match}</span>;
//           })}
//         </div>
//       );
//     };

//     return (
//       <div ref={wrapperRef} style={{ position: "relative", width: "100%" }}>
//         {editable ? (
//           <>
//             <textarea
//               ref={inputRef}
//               value={value}
//               onChange={handleChange}
//               onBlur={handleBlur}
//               className="form-control"
//               rows={3}
//               placeholder="Type your message..."
//             />
//             {showDropdown && suggestions.length > 0 && (
//               <ul className="autocomplete-dropdown list-group shadow-sm">
//                 {suggestions.map((s, i) => (
//                   <li
//                     key={i}
//                     className="list-group-item list-group-item-action"
//                     style={{ cursor: "pointer" }}
//                     onMouseDown={(e) => {
//                       e.preventDefault();
//                       handleSelect(s);
//                     }}
//                   >
//                     {s.type === "user" && "@"}
//                     {s.type === "hashtag" && "#"}
//                     {s.display}
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </>
//         ) : (
//           renderText(value)
//         )}
//       </div>
//     );
//   }
// );

// export default RenderContentWithTags;


import React,
  {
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

    // Detect current @ or # word at cursor and normalize to a single prefix
    const detectCurrentWord = (val, pos) => {
      const left = val.slice(0, pos);
      const match = left.match(/([@#]\w*)$/);
      if (!match) return "";
      const raw = match[1]; // e.g. "@Kas" or "@@Kas"
      const prefix = raw.startsWith("#") ? "#" : "@";
      const clean = raw.replace(/^[@#]+/, ""); // remove any extra prefixes
      return clean ? prefix + clean : prefix;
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

    const handleSelect = (item) => {
      if (!inputRef.current) return;

      const val = inputRef.current.value;

      // recompute cursor and normalized query to be safe
      const pos = inputRef.current.selectionStart ?? cursorPos;
      const normalizedQuery = detectCurrentWord(val, pos);
      const wordStart = pos - normalizedQuery.length;

      const start = val.slice(0, wordStart);
      const end = val.slice(pos);

      const rawValue = (item.value || item.display || "")
        .toString()
        .replace(/^[@#]/, ""); // strip any prefix from data

      const prefix = item.type === "user" ? "@" : "#";
      const insertText = prefix + rawValue;

      const newText = start + insertText + end;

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

// import React, { useState, useEffect, useRef } from "react";

// export default function TagAutocomplete({
//   inputValue,
//   setInputValue,
//   onSelectSuggestion,
//   fetchUsers,
//   fetchHashtags,
// }) {
//   const [suggestions, setSuggestions] = useState([]);
//   const [open, setOpen] = useState(false);
//   const boxRef = useRef(null);

//   useEffect(() => {
//     const lastWord = inputValue.split(/\s+/).pop();

//     if (!lastWord) {
//       setSuggestions([]);
//       setOpen(false);
//       return;
//     }

//     if (lastWord.startsWith("@")) {
//       const query = lastWord.slice(1);
//       if (query.length > 0) loadUserSuggestions(query);
//     } else if (lastWord.startsWith("#")) {
//       const query = lastWord.slice(1);
//       if (query.length > 0) loadHashtagSuggestions(query);
//     } else {
//       setOpen(false);
//     }
//   }, [inputValue]);

//   const loadUserSuggestions = async (username) => {
//     const res = await fetchUsers(username);
//     setSuggestions(res);
//     setOpen(true);
//   };

//   const loadHashtagSuggestions = async (tag) => {
//     const res = await fetchHashtags(tag);
//     setSuggestions(res);
//     setOpen(true);
//   };

//   useEffect(() => {
//     const handleClick = (e) => {
//       if (boxRef.current && !boxRef.current.contains(e.target)) {
//         setOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClick);
//     return () => document.removeEventListener("mousedown", handleClick);
//   }, []);

//   const handleSelect = (item) => {
//   const words = inputValue.split(/\s+/);
//   const lastWord = words.pop() || "";

//   const isUser = lastWord.startsWith("@");
//   const isTag = lastWord.startsWith("#");

//   const clean = item.replace(/^[@#]/, "");

//   const prefix = isUser ? "@" : isTag ? "#" : "";
//   const finalText =
//     words.join(" ") +
//     (words.length > 0 ? " " : "") +
//     prefix +
//     clean;

//   onSelectSuggestion(finalText);
//   setOpen(false);
// };

//   if (!open || suggestions.length === 0) return null;

//   return (
//     <div
//       ref={boxRef}
//       className="autocomplete-box shadow"
//       style={{
//         position: "absolute",
//         background: "white",
//         borderRadius: 4,
//         padding: "6px 0",
//         zIndex: 1000,
//         width: "250px",
//         maxHeight: "200px",
//         overflowY: "auto",
//       }}
//     >
//       {suggestions.map((s, index) => (
//         <div
//           key={index}
//           onClick={() => handleSelect(s)}
//           className="px-3 py-2 autocomplete-item"
//           style={{
//             cursor: "pointer",
//             transition: "0.15s",
//           }}
//         >
//           {s.startsWith("@") ? (
//             <strong className="text-primary">{s}</strong>
//           ) : (
//             <span className="text-success">#{s}</span>
//           )}
//         </div>
//       ))}
//     </div>
//   );
// }

import React, { useState, useEffect, useRef } from "react";

export default function TagAutocomplete({
  inputValue,
  setInputValue,
  onSelectSuggestion,
  fetchUsers,
  fetchHashtags,
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  // Detect when user types @ or #
  useEffect(() => {
    const lastWord = inputValue.split(/\s+/).pop();

    if (!lastWord) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    if (lastWord.startsWith("@")) {
      const query = lastWord.slice(1);
      if (query.length > 0) loadUserSuggestions(query);
    } else if (lastWord.startsWith("#")) {
      const query = lastWord.slice(1);
      if (query.length > 0) loadHashtagSuggestions(query);
    } else {
      setOpen(false);
    }
  }, [inputValue]);

  const loadUserSuggestions = async (username) => {
    const res = await fetchUsers(username);
    setSuggestions(res);
    setOpen(true);
  };

  const loadHashtagSuggestions = async (tag) => {
    const res = await fetchHashtags(tag);
    setSuggestions(res);
    setOpen(true);
  };

  useEffect(() => {
    const handleClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSelect = (item) => {
    const words = inputValue.split(/\s+/);
    words.pop();

    const cleanItem = item.replace(/^[@#]/, "");
    const prefix = item.startsWith("@") ? "@" : "#";

    const newText =
      [...words, prefix + cleanItem].join(" ") +
      (inputValue.endsWith(" ") ? " " : "");

    setInputValue(newText);
    onSelectSuggestion(newText);
    setOpen(false);
  };

  if (!open || suggestions.length === 0) return null;

  return (
    <div
      ref={boxRef}
      className="autocomplete-box shadow"
      style={{
        position: "absolute",
        background: "white",
        borderRadius: 4,
        padding: "6px 0",
        zIndex: 1000,
        width: "250px",
        maxHeight: "200px",
        overflowY: "auto",
      }}
    >
      {suggestions.map((s, index) => (
        <div
          key={index}
          onClick={() => handleSelect(s)}
          className="px-3 py-2 autocomplete-item"
          style={{ cursor: "pointer", transition: "0.15s" }}
        >
          {s.startsWith("@") ? (
            <strong className="text-primary">{s}</strong>
          ) : (
            <span className="text-success">#{s}</span>
          )}
        </div>
      ))}
    </div>
  );
}

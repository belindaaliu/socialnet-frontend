import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { SearchContext } from "../components/SearchContext";

export default function RenderContentWithTags({ text }) {
  const { setSearchQuery, setFilter } = useContext(SearchContext);
  const navigate = useNavigate();

  if (!text) return null;

  const URL_REGEX =
    /(https?:\/\/[^\s]+|www\.[^\s]+)|(@[a-zA-Z0-9_]+)|#[a-zA-Z0-9_]+/g;

  const parts = text.split(URL_REGEX);

  const matches = [...text.matchAll(URL_REGEX)].map((m) => m[0]);

  let matchIndex = 0;

  return (
    <div style={{ whiteSpace: "pre-wrap" }}>
      {parts.map((part, i) => {
        if (part !== undefined && part !== "")
          return <span key={`p${i}`}>{part}</span>;

        const match = matches[matchIndex++];
        if (!match) return null;

        if (match.startsWith("http") || match.startsWith("www")) {
          const href = match.startsWith("www") ? `https://${match}` : match;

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
}

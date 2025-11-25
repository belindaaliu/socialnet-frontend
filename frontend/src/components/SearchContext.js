import { createContext, useState } from "react";

export const SearchContext = createContext();

export function SearchProvider({ children }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("posts"); 

  return (
    <SearchContext.Provider value={{ searchQuery, setSearchQuery, filter, setFilter }}>
      {children}
    </SearchContext.Provider>
  );
}

import React from "react";
import { Search } from "lucide-react";

const SearchBar = ({ value, onChange }) => (
  <div style={{ padding: "0 1.25rem 0.875rem" }}>
    <div style={{ position: "relative" }}>
      <Search size={13} strokeWidth={2} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#8B8780" }} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="検索"
        style={{
          width: "100%", boxSizing: "border-box",
          padding: "8px 12px 8px 32px",
          borderRadius: 8, border: "0.5px solid rgba(0,0,0,0.1)",
          background: "#F7F4ED", fontSize: 13, color: "#2A2A28",
          outline: "none",
          fontFamily: "inherit",
        }}
      />
    </div>
  </div>
);

export default SearchBar;

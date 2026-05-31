import React from "react";
import { Lock } from "lucide-react";
import Avatar from "../Avatar";

const ConversationHeader = ({ otherUser }) => (
  <header style={{
    padding: "1rem 1.75rem",
    borderBottom: "0.5px solid rgba(0,0,0,0.08)",
    display: "flex", alignItems: "center", gap: 12,
    background: "#FFFEFA",
  }}>
    <Avatar user={otherUser} size={38} />
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 15, fontWeight: 500, color: "#1A1A1A" }}>
        {otherUser?.name}
      </div>
      <div style={{ fontSize: 12, color: "#8B8780" }}>
        @{otherUser?.handle}{otherUser?.bio ? ` · ${otherUser.bio}` : ""}
      </div>
    </div>
    <div style={{
      fontSize: 11, color: "#8B8780",
      display: "flex", alignItems: "center", gap: 4,
      padding: "4px 10px", borderRadius: 999,
      background: "#F1EEDF",
    }}>
      <Lock size={11} strokeWidth={2} /> 一対一
    </div>
  </header>
);

export default ConversationHeader;

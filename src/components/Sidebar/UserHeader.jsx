import React from "react";
import { LogOut } from "lucide-react";
import Avatar from "../Avatar";
import { iconBtn } from "../../constants/styles";

const UserHeader = ({ user, onLogout }) => (
  <div style={{
    padding: "1.25rem 1.25rem 1rem",
    borderBottom: "0.5px solid rgba(0,0,0,0.06)",
    display: "flex", alignItems: "center", gap: 12,
  }}>
    <Avatar user={user} size={38} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 14, fontWeight: 500, color: "#1A1A1A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {user.name}
      </div>
      <div style={{ fontSize: 12, color: "#8B8780" }}>@{user.handle}</div>
    </div>
    <button onClick={onLogout} title="ログアウト" style={iconBtn}>
      <LogOut size={15} strokeWidth={1.75} />
    </button>
  </div>
);

export default UserHeader;

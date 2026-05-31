import React, { useState } from "react";
import { Search } from "lucide-react";
import ModalShell from "./ModalShell";
import Avatar from "../Avatar";
import { inputStyle } from "../../constants/styles";

const NewDmModal = ({ user, directory, conversations, onClose, onStart }) => {
  const [q, setQ] = useState("");
  const candidates = directory
    .filter(u => u.id !== user.id)
    .filter(u => {
      if (!q) return true;
      const ql = q.toLowerCase();
      return u.name.toLowerCase().includes(ql) || u.handle.toLowerCase().includes(ql);
    });

  return (
    <ModalShell onClose={onClose} title="新しい会話を始める" subtitle="メンバーから一人を選んでください">
      <div style={{ position: "relative", marginBottom: "1rem" }}>
        <Search size={14} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#8B8780" }} />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="名前またはハンドルで検索"
          style={{ ...inputStyle, paddingLeft: 38, marginBottom: 0 }}
        />
      </div>
      <div style={{ maxHeight: 320, overflowY: "auto", margin: "0 -0.5rem" }}>
        {candidates.length === 0 && (
          <div style={{ padding: "2rem", textAlign: "center", color: "#8B8780", fontSize: 13, fontStyle: "italic", fontFamily: "'Cormorant Garamond', serif" }}>
            該当するメンバーがいません
          </div>
        )}
        {candidates.map(u => {
          const hasConv = conversations.some(c =>
            c.participants.includes(u.id) && c.participants.includes(user.id)
          );
          return (
            <button
              key={u.id}
              onClick={() => onStart(u.id)}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: 12,
                padding: "10px 12px", margin: "2px 0",
                background: "transparent", border: "none", borderRadius: 10,
                cursor: "pointer", textAlign: "left",
                fontFamily: "inherit",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(0,0,0,0.025)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <Avatar user={u} size={38} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: "#1A1A1A" }}>{u.name}</div>
                <div style={{ fontSize: 12, color: "#8B8780" }}>@{u.handle}{u.bio ? ` · ${u.bio}` : ""}</div>
              </div>
              {hasConv && (
                <span style={{
                  fontSize: 10, color: "#6B6760",
                  padding: "2px 8px", borderRadius: 999,
                  background: "#F1EEDF", letterSpacing: "0.04em",
                }}>会話済み</span>
              )}
            </button>
          );
        })}
      </div>
    </ModalShell>
  );
};

export default NewDmModal;

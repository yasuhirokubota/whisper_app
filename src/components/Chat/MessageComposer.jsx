import React from "react";
import { Send } from "lucide-react";

const MessageComposer = ({ draft, setDraft, onSend, otherUser, inputRef }) => (
  <div style={{
    padding: "1rem 1.75rem 1.25rem",
    borderTop: "0.5px solid rgba(0,0,0,0.08)",
    background: "#FFFEFA",
  }}>
    <div style={{
      display: "flex", alignItems: "flex-end", gap: 10,
      background: "#F7F4ED",
      border: "0.5px solid rgba(0,0,0,0.1)",
      borderRadius: 14,
      padding: "8px 8px 8px 14px",
    }}>
      <textarea
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSend();
          }
        }}
        placeholder={`${otherUser?.name} さんへメッセージ…`}
        rows={1}
        style={{
          flex: 1, resize: "none", border: "none", outline: "none",
          background: "transparent", fontSize: 14, lineHeight: 1.5,
          fontFamily: "inherit", color: "#2A2A28",
          padding: "6px 0", maxHeight: 140,
        }}
      />
      <button
        onClick={onSend}
        disabled={!draft.trim()}
        style={{
          width: 34, height: 34, borderRadius: 10,
          background: draft.trim() ? "#1A1A1A" : "#D8D4CC",
          color: "#F7F4ED", border: "none",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: draft.trim() ? "pointer" : "not-allowed",
          transition: "background 120ms",
          flexShrink: 0,
        }}
        title="送信 (Enter)"
      >
        <Send size={14} strokeWidth={2} />
      </button>
    </div>
    <div style={{ marginTop: 6, fontSize: 11, color: "#8B8780", paddingLeft: 4 }}>
      Enter で送信 · Shift+Enter で改行
    </div>
  </div>
);

export default MessageComposer;

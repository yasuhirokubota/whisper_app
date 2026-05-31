import React from "react";
import { fmtTime, fmtDateGroup } from "../../utils/formatting";

const MessageList = ({ messages, user, otherUser, messagesEndRef }) => {
  const grouped = [];
  let lastDate = null;
  messages.forEach(m => {
    const dKey = new Date(m.ts).toDateString();
    if (dKey !== lastDate) {
      grouped.push({ type: "date", label: fmtDateGroup(m.ts), key: dKey });
      lastDate = dKey;
    }
    grouped.push({ type: "msg", msg: m });
  });

  return (
    <div style={{
      flex: 1, overflowY: "auto",
      padding: "1.5rem 1.75rem",
      display: "flex", flexDirection: "column", gap: 4,
    }}>
      {grouped.length === 0 && (
        <div style={{
          margin: "auto", textAlign: "center",
          fontFamily: "'Cormorant Garamond', serif",
          fontStyle: "italic", color: "#8B8780", fontSize: 17,
          maxWidth: 320, lineHeight: 1.6,
        }}>
          最初のメッセージを送りましょう。<br/>
          ここから {otherUser?.name} さんとの会話が始まります。
        </div>
      )}
      {grouped.map((item, i) => {
        if (item.type === "date") {
          return (
            <div key={item.key} style={{
              textAlign: "center", margin: "1rem 0 0.5rem",
              fontSize: 11, color: "#8B8780",
              letterSpacing: "0.06em", textTransform: "uppercase",
            }}>{item.label}</div>
          );
        }
        const m = item.msg;
        const mine = m.from === user.id;
        const prev = grouped[i - 1];
        const groupedWithPrev = prev?.type === "msg" && prev.msg.from === m.from && (m.ts - prev.msg.ts) < 60000;
        return (
          <div key={m.id} style={{
            display: "flex",
            justifyContent: mine ? "flex-end" : "flex-start",
            marginTop: groupedWithPrev ? 2 : 8,
          }}>
            <div style={{
              maxWidth: "70%",
              padding: "9px 14px",
              borderRadius: 18,
              background: mine ? "#1A1A1A" : "#FFFEFA",
              color: mine ? "#F7F4ED" : "#2A2A28",
              border: mine ? "none" : "0.5px solid rgba(0,0,0,0.08)",
              fontSize: 14, lineHeight: 1.5,
              borderTopRightRadius: mine && groupedWithPrev ? 6 : 18,
              borderTopLeftRadius: !mine && groupedWithPrev ? 6 : 18,
              wordBreak: "break-word",
              whiteSpace: "pre-wrap",
            }}>
              {m.text}
              <div style={{
                fontSize: 10,
                color: mine ? "rgba(247,244,237,0.55)" : "#A8A49C",
                marginTop: 3, textAlign: "right",
              }}>{fmtTime(m.ts)}</div>
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;

import React from "react";
import { Mail } from "lucide-react";
import Avatar from "../Avatar";
import { fmtTime } from "../../utils/formatting";

const ConversationList = ({ filteredConvs, activeConvId, onSelectConv, messages, user, totalConvCount }) => (
  <div style={{ flex: 1, overflowY: "auto", padding: "0 0.5rem 1rem" }}>
    {filteredConvs.length === 0 && (
      <div style={{
        padding: "2.5rem 1.25rem", textAlign: "center",
        fontFamily: "'Cormorant Garamond', serif",
        fontStyle: "italic", color: "#8B8780", fontSize: 15,
        lineHeight: 1.6,
      }}>
        {totalConvCount === 0
          ? <>まだ会話はありません。<br/>右上の <Mail size={13} style={{display:"inline",verticalAlign:"-1px"}}/> から始めましょう。</>
          : "該当する会話がありません"
        }
      </div>
    )}
    {filteredConvs.map(({ conv, other }) => {
      const lastMsg = (messages[conv.id] || []).slice(-1)[0];
      const isActive = activeConvId === conv.id;
      return (
        <button
          key={conv.id}
          onClick={() => onSelectConv(conv.id)}
          style={{
            width: "100%", textAlign: "left",
            display: "flex", alignItems: "center", gap: 12,
            padding: "10px 12px",
            marginBottom: 2,
            background: isActive ? "#F1EEDF" : "transparent",
            border: "none", borderRadius: 10,
            cursor: "pointer",
            transition: "background 120ms",
            fontFamily: "inherit",
          }}
          onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "rgba(0,0,0,0.025)"; }}
          onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
        >
          <Avatar user={other} size={38} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
              <span style={{
                fontSize: 14, fontWeight: 500, color: "#1A1A1A",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>{other?.name}</span>
              <span style={{ fontSize: 11, color: "#8B8780", flexShrink: 0 }}>
                {lastMsg ? fmtTime(lastMsg.ts) : ""}
              </span>
            </div>
            <div style={{
              fontSize: 12.5, color: "#6B6760",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              marginTop: 1,
            }}>
              {lastMsg
                ? (lastMsg.from === user.id ? "あなた: " : "") + lastMsg.text
                : <em style={{fontFamily:"'Cormorant Garamond',serif"}}>新しい会話</em>}
            </div>
          </div>
        </button>
      );
    })}
  </div>
);

export default ConversationList;

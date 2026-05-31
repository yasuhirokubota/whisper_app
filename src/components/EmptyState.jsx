import React from "react";
import { Mail, UserPlus } from "lucide-react";
import { btnPrimary, btnGhost } from "../constants/styles";

const EmptyState = ({ onNewDm, onInvite }) => (
  <div style={{
    flex: 1, display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    padding: "3rem", textAlign: "center",
  }}>
    <div style={{
      width: 80, height: 80, borderRadius: 20,
      background: "#FFFEFA", border: "0.5px solid rgba(0,0,0,0.08)",
      display: "flex", alignItems: "center", justifyContent: "center",
      marginBottom: "1.5rem",
    }}>
      <Mail size={28} strokeWidth={1.25} color="#6B6760" />
    </div>
    <h2 style={{
      fontFamily: "'Cormorant Garamond', serif",
      fontSize: 28, fontWeight: 500, fontStyle: "italic",
      margin: "0 0 0.5rem", color: "#1A1A1A",
    }}>会話を始める</h2>
    <p style={{
      fontSize: 14, color: "#6B6760",
      maxWidth: 320, lineHeight: 1.6,
      margin: "0 0 2rem",
    }}>
      whisper は信頼する人とだけ言葉を交わすための場所です。<br/>
      新しいDMを始めるか、誰かを招待しましょう。
    </p>
    <div style={{ display: "flex", gap: 10 }}>
      <button onClick={onNewDm} style={{ ...btnPrimary, width: "auto", padding: "10px 20px" }}>
        <Mail size={14} strokeWidth={1.75} /> 新規DM
      </button>
      <button onClick={onInvite} style={{ ...btnGhost, width: "auto", padding: "10px 20px", marginTop: 0 }}>
        <UserPlus size={14} strokeWidth={1.75} /> 招待を発行
      </button>
    </div>
  </div>
);

export default EmptyState;

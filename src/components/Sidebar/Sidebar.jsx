import React from "react";
import { Mail, Lock, UserPlus } from "lucide-react";
import UserHeader from "./UserHeader";
import SearchBar from "./SearchBar";
import ConversationList from "./ConversationList";
import { iconBtn } from "../../constants/styles";

const Sidebar = ({ user, conversations, directory, activeConvId, onSelectConv, messages, searchQuery, setSearchQuery, onInvite, onNewDm, onLogout }) => {
  const filteredConvs = conversations
    .map(c => {
      const other = directory.find(u => u.id === c.participants.find(p => p !== user.id));
      return { conv: c, other };
    })
    .filter(({ other }) => {
      if (!other) return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return other.name.toLowerCase().includes(q) || other.handle.toLowerCase().includes(q);
    })
    .sort((a, b) => (b.conv.lastActivity || 0) - (a.conv.lastActivity || 0));

  return (
    <aside style={{
      borderRight: "0.5px solid rgba(0,0,0,0.08)",
      background: "#FFFEFA",
      display: "flex", flexDirection: "column",
      minHeight: 0,
    }}>
      <UserHeader user={user} onLogout={onLogout} />

      <div style={{
        padding: "0.875rem 1.25rem",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <h2 style={{
          margin: 0,
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: 22, fontWeight: 500, fontStyle: "italic",
          color: "#1A1A1A", letterSpacing: "-0.01em",
        }}>whisper</h2>
        <div style={{ display: "flex", gap: 4 }}>
          <button onClick={onInvite} title="招待を発行" style={iconBtn}>
            <UserPlus size={15} strokeWidth={1.75} />
          </button>
          <button onClick={onNewDm} title="新規DM" style={iconBtn}>
            <Mail size={15} strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <SearchBar value={searchQuery} onChange={setSearchQuery} />

      <ConversationList
        filteredConvs={filteredConvs}
        activeConvId={activeConvId}
        onSelectConv={onSelectConv}
        messages={messages}
        user={user}
        totalConvCount={conversations.length}
      />

      <div style={{
        padding: "0.75rem 1.25rem",
        borderTop: "0.5px solid rgba(0,0,0,0.06)",
        fontSize: 11, color: "#8B8780",
        display: "flex", alignItems: "center", gap: 6,
      }}>
        <Lock size={11} strokeWidth={2} /> 招待制 · 一対一のみ
      </div>
    </aside>
  );
};

export default Sidebar;

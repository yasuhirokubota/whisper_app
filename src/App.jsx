import React, { useState } from "react";
import { useAuth } from "./hooks/useAuth";
import { useConversations } from "./hooks/useConversations";
import AuthScreen from "./components/AuthScreen";
import Sidebar from "./components/Sidebar/Sidebar";
import ChatPane from "./components/Chat/ChatPane";
import EmptyState from "./components/EmptyState";
import InviteModal from "./components/modals/InviteModal";
import NewDmModal from "./components/modals/NewDmModal";

const App = () => {
  const { user, bootLoading, directory, handleAuth, handleLogout, generateInvite } = useAuth();
  const {
    conversations, activeConvId, setActiveConvId,
    messages, messagesEndRef, inputRef,
    startConversation, sendMessage,
  } = useConversations(user);

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showNewDmModal, setShowNewDmModal] = useState(false);
  const [draft, setDraft] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  if (bootLoading) {
    return (
      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: "#F7F4ED",
        fontFamily: "'Cormorant Garamond', serif",
        fontSize: 18, fontStyle: "italic", color: "#6B6760",
      }}>
        ひそひそ…
      </div>
    );
  }

  if (!user) return <AuthScreen onAuth={handleAuth} />;

  const activeConv = conversations.find(c => c.id === activeConvId);
  const otherUser = activeConv
    ? directory.find(u => u.id === activeConv.participants.find(p => p !== user.id))
    : null;

  const handleStartConversation = async (otherUserId) => {
    await startConversation(otherUserId);
    setShowNewDmModal(false);
  };

  return (
    <div style={{
      height: "100vh",
      display: "grid",
      gridTemplateColumns: "320px 1fr",
      background: "#F7F4ED",
      fontFamily: "'Inter', -apple-system, sans-serif",
      color: "#2A2A28",
      overflow: "hidden",
    }}>
      <Sidebar
        user={user}
        conversations={conversations}
        directory={directory}
        activeConvId={activeConvId}
        onSelectConv={setActiveConvId}
        messages={messages}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onInvite={() => setShowInviteModal(true)}
        onNewDm={() => setShowNewDmModal(true)}
        onLogout={handleLogout}
      />

      <main style={{ display: "flex", flexDirection: "column", minHeight: 0, minWidth: 0 }}>
        {!activeConv ? (
          <EmptyState
            onNewDm={() => setShowNewDmModal(true)}
            onInvite={() => setShowInviteModal(true)}
          />
        ) : (
          <ChatPane
            otherUser={otherUser}
            user={user}
            messages={messages}
            activeConvId={activeConvId}
            messagesEndRef={messagesEndRef}
            draft={draft}
            setDraft={setDraft}
            sendMessage={sendMessage}
            inputRef={inputRef}
          />
        )}
      </main>

      {showInviteModal && (
        <InviteModal
          user={user}
          onClose={() => setShowInviteModal(false)}
          onGenerate={generateInvite}
        />
      )}
      {showNewDmModal && (
        <NewDmModal
          user={user}
          directory={directory}
          conversations={conversations}
          onClose={() => setShowNewDmModal(false)}
          onStart={handleStartConversation}
        />
      )}
    </div>
  );
};

export default App;

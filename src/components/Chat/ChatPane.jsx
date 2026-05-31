import React from "react";
import ConversationHeader from "./ConversationHeader";
import MessageList from "./MessageList";
import MessageComposer from "./MessageComposer";

const ChatPane = ({ otherUser, user, messages, activeConvId, messagesEndRef, draft, setDraft, sendMessage, inputRef }) => {
  const activeMsgs = messages[activeConvId] || [];

  const handleSend = async () => {
    const text = draft.trim();
    if (!text) return;
    await sendMessage(text);
    setDraft("");
  };

  return (
    <>
      <ConversationHeader otherUser={otherUser} />
      <MessageList
        messages={activeMsgs}
        user={user}
        otherUser={otherUser}
        messagesEndRef={messagesEndRef}
      />
      <MessageComposer
        draft={draft}
        setDraft={setDraft}
        onSend={handleSend}
        otherUser={otherUser}
        inputRef={inputRef}
      />
    </>
  );
};

export default ChatPane;

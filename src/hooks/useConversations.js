import { useState, useEffect, useRef } from "react";
import { store } from "../api/kvStore";
import { genId } from "../utils/generators";

export function useConversations(user) {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState({});
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Reset when user logs out
  useEffect(() => {
    if (!user) {
      setConversations([]);
      setActiveConvId(null);
      setMessages({});
    }
  }, [user]);

  // Load conversations + messages when user logs in
  useEffect(() => {
    if (!user) return;
    (async () => {
      const allConvs = (await store.get("conversations")) || [];
      const mine = allConvs.filter(c => c.participants.includes(user.id));
      setConversations(mine);

      const msgMap = {};
      for (const c of mine) {
        msgMap[c.id] = (await store.get(`messages:${c.id}`)) || [];
      }
      setMessages(msgMap);

      if (mine.length && !activeConvId) setActiveConvId(mine[0].id);
    })();
  }, [user]);

  // Poll for new messages on active conversation
  useEffect(() => {
    if (!activeConvId) return;
    const tick = async () => {
      const msgs = (await store.get(`messages:${activeConvId}`)) || [];
      setMessages(prev => ({ ...prev, [activeConvId]: msgs }));
    };
    const t = setInterval(tick, 4000);
    return () => clearInterval(t);
  }, [activeConvId]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConvId, messages]);

  const startConversation = async (otherUserId) => {
    const existing = conversations.find(c =>
      c.participants.length === 2 &&
      c.participants.includes(user.id) &&
      c.participants.includes(otherUserId)
    );
    if (existing) {
      setActiveConvId(existing.id);
      return;
    }
    const conv = {
      id: genId("conv"),
      participants: [user.id, otherUserId],
      createdAt: Date.now(),
      lastActivity: Date.now(),
    };
    const allConvs = (await store.get("conversations")) || [];
    await store.set("conversations", [...allConvs, conv]);
    setConversations(prev => [...prev, conv]);
    setMessages(prev => ({ ...prev, [conv.id]: [] }));
    setActiveConvId(conv.id);
  };

  const sendMessage = async (text) => {
    if (!text || !activeConvId) return;
    const msg = {
      id: genId("msg"),
      from: user.id,
      text,
      ts: Date.now(),
    };
    const current = messages[activeConvId] || [];
    const updated = [...current, msg];
    setMessages(prev => ({ ...prev, [activeConvId]: updated }));
    await store.set(`messages:${activeConvId}`, updated);
    const allConvs = (await store.get("conversations")) || [];
    const updatedConvs = allConvs.map(c =>
      c.id === activeConvId ? { ...c, lastActivity: Date.now() } : c
    );
    await store.set("conversations", updatedConvs);
    setConversations(prev =>
      prev.map(c => c.id === activeConvId ? { ...c, lastActivity: Date.now() } : c)
    );
    inputRef.current?.focus();
  };

  return {
    conversations, setConversations,
    activeConvId, setActiveConvId,
    messages,
    messagesEndRef, inputRef,
    startConversation, sendMessage,
  };
}

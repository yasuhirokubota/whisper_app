import React, { useState, useEffect, useRef } from "react";
import { Send, UserPlus, Copy, Check, LogOut, Lock, Mail, Search, X, Settings } from "lucide-react";

// ===== Helpers =====
const genId = (prefix = "id") => `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
const fmtTime = (ts) => {
  const d = new Date(ts);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
};
const fmtDateGroup = (ts) => {
  const d = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return "今日";
  const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "昨日";
  return d.toLocaleDateString([], { year: "numeric", month: "long", day: "numeric" });
};

// ===== Storage — shared=true → Express API / shared=false → localStorage =====
const store = {
  async get(key, shared = true) {
    try {
      if (!shared) {
        const val = localStorage.getItem(`whisper:${key}`);
        return val ? JSON.parse(val) : null;
      }
      const r = await fetch(`/api/kv/${encodeURIComponent(key)}`);
      if (!r.ok) return null;
      const data = await r.json();
      return data.value ?? null;
    } catch { return null; }
  },
  async set(key, value, shared = true) {
    try {
      if (!shared) {
        if (value === null || value === undefined) {
          localStorage.removeItem(`whisper:${key}`);
        } else {
          localStorage.setItem(`whisper:${key}`, JSON.stringify(value));
        }
        return true;
      }
      await fetch(`/api/kv/${encodeURIComponent(key)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });
      return true;
    } catch { return false; }
  },
};

// ===== Demo seed users (for invitation acceptance flow demo) =====
const SEED_USERS = [
  { id: "u_aria", handle: "aria", name: "Aria Tanaka", color: "c-purple", initials: "AT", bio: "デザイナー・京都" },
  { id: "u_kai", handle: "kai", name: "Kai Morita", color: "c-teal", initials: "KM", bio: "写真と散歩" },
  { id: "u_yui", handle: "yui", name: "Yui Sato", color: "c-coral", initials: "YS", bio: "編集者・ロンドン" },
];

// ===== Avatar =====
const Avatar = ({ user, size = 40 }) => {
  if (!user) return null;
  const palette = {
    "c-purple": { bg: "#EEEDFE", fg: "#3C3489" },
    "c-teal":   { bg: "#E1F5EE", fg: "#085041" },
    "c-coral":  { bg: "#FAECE7", fg: "#712B13" },
    "c-pink":   { bg: "#FBEAF0", fg: "#72243E" },
    "c-blue":   { bg: "#E6F1FB", fg: "#0C447C" },
    "c-amber":  { bg: "#FAEEDA", fg: "#633806" },
    "c-green":  { bg: "#EAF3DE", fg: "#27500A" },
    "c-gray":   { bg: "#F1EFE8", fg: "#444441" },
  };
  const c = palette[user.color] || palette["c-gray"];
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: c.bg, color: c.fg,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.36, fontWeight: 500, flexShrink: 0,
      letterSpacing: "0.02em",
    }}>
      {user.initials}
    </div>
  );
};

// ===== Login / Onboarding screen =====
const AuthScreen = ({ onAuth }) => {
  const [mode, setMode] = useState("welcome"); // welcome | invite | signup
  const [inviteCode, setInviteCode] = useState("");
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingInvite, setPendingInvite] = useState(null);

  const checkInvite = async () => {
    setError(""); setLoading(true);
    const code = inviteCode.trim().toUpperCase();
    if (!code) { setError("招待コードを入力してください"); setLoading(false); return; }
    const invite = await store.get(`invite:${code}`);
    if (!invite) {
      // Demo: allow special demo codes
      if (code === "WELCOME" || code === "DEMO") {
        setPendingInvite({ code, from: "system", note: "ようこそ。招待を受け付けました。" });
        setMode("signup");
        setLoading(false);
        return;
      }
      setError("招待コードが無効です。発行者に確認してください。");
      setLoading(false);
      return;
    }
    if (invite.used) {
      setError("この招待コードはすでに使用されています。");
      setLoading(false);
      return;
    }
    setPendingInvite(invite);
    setMode("signup");
    setLoading(false);
  };

  const completeSignup = async () => {
    setError("");
    if (!name.trim()) return setError("お名前を入力してください");
    if (!handle.trim() || !/^[a-z0-9_]{3,16}$/.test(handle)) {
      return setError("ハンドルは3〜16文字の半角英数字とアンダースコアで設定してください");
    }
    const colors = ["c-purple","c-teal","c-coral","c-pink","c-blue","c-amber","c-green"];
    const initials = name.trim().split(/\s+/).map(s => s[0]?.toUpperCase()).join("").slice(0,2) || "U";
    const user = {
      id: genId("u"),
      handle: handle.trim(),
      name: name.trim(),
      color: colors[Math.floor(Math.random()*colors.length)],
      initials,
      bio: "",
      joinedAt: Date.now(),
      inviteCode: pendingInvite?.code || null,
    };
    // Mark invite as used (best-effort)
    if (pendingInvite?.code && pendingInvite.from !== "system") {
      await store.set(`invite:${pendingInvite.code}`, { ...pendingInvite, used: true, usedBy: user.id, usedAt: Date.now() });
    }
    // Save into directory
    const dir = (await store.get("directory")) || [];
    if (!dir.find(u => u.handle === user.handle)) {
      await store.set("directory", [...dir, user]);
    }
    onAuth(user);
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "2rem",
      background: "#F7F4ED",
      fontFamily: "'Inter', -apple-system, sans-serif",
    }}>
      <div style={{
        width: "100%", maxWidth: 440,
        background: "#FFFEFA",
        borderRadius: 18,
        padding: "3rem 2.5rem",
        border: "0.5px solid rgba(0,0,0,0.08)",
        boxShadow: "0 1px 0 rgba(0,0,0,0.02)",
      }}>
        {/* Logo mark */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "2.25rem" }}>
          <div style={{
            width: 56, height: 56, borderRadius: 14,
            background: "#1A1A1A", color: "#F7F4ED",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "'Cormorant Garamond', 'Times New Roman', serif",
            fontSize: 30, fontStyle: "italic", fontWeight: 500,
            marginBottom: "1rem",
          }}>w</div>
          <h1 style={{
            fontFamily: "'Cormorant Garamond', 'Times New Roman', serif",
            fontSize: 32, fontWeight: 500,
            margin: 0, letterSpacing: "-0.01em", color: "#1A1A1A",
          }}>whisper</h1>
          <p style={{
            margin: "6px 0 0", fontSize: 13, color: "#6B6760",
            letterSpacing: "0.06em", textTransform: "uppercase",
          }}>invite only · direct messages</p>
        </div>

        {mode === "welcome" && (
          <div>
            <p style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: 19, lineHeight: 1.5, color: "#2A2A28",
              textAlign: "center", margin: "0 0 2rem",
              fontStyle: "italic",
            }}>
              静かな場所での、<br/>一対一の会話のために。
            </p>
            <button onClick={() => setMode("invite")} style={btnPrimary}>
              <Mail size={15} strokeWidth={1.75} /> 招待コードを入力
            </button>
            <div style={{ textAlign: "center", marginTop: "1.25rem", fontSize: 12, color: "#8B8780" }}>
              アカウント作成は招待制です
            </div>
          </div>
        )}

        {mode === "invite" && (
          <div>
            <label style={lblStyle}>招待コード</label>
            <input
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              placeholder="例: WELCOME"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && checkInvite()}
              style={inputStyle}
            />
            <p style={{ fontSize: 12, color: "#8B8780", margin: "8px 0 1.5rem" }}>
              デモ用コード: <code style={codeChip}>WELCOME</code> または <code style={codeChip}>DEMO</code>
            </p>
            {error && <div style={errStyle}>{error}</div>}
            <button onClick={checkInvite} disabled={loading} style={btnPrimary}>
              {loading ? "確認中…" : "続ける"}
            </button>
            <button onClick={() => setMode("welcome")} style={btnGhost}>戻る</button>
          </div>
        )}

        {mode === "signup" && (
          <div>
            <div style={{
              padding: "12px 14px", marginBottom: "1.25rem",
              background: "#F1EEDF", borderRadius: 10,
              fontSize: 13, color: "#3C3829", lineHeight: 1.5,
              border: "0.5px solid rgba(0,0,0,0.06)",
            }}>
              <Check size={14} strokeWidth={2} style={{ display: "inline", marginRight: 6, verticalAlign: "-2px" }}/>
              招待コード <strong>{pendingInvite?.code}</strong> を確認しました。
            </div>
            <label style={lblStyle}>お名前</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="山田 太郎" style={inputStyle}/>
            <label style={{ ...lblStyle, marginTop: "1rem" }}>ハンドル</label>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#8B8780", fontSize: 14 }}>@</span>
              <input
                value={handle}
                onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                placeholder="your_handle"
                style={{ ...inputStyle, paddingLeft: 28 }}
              />
            </div>
            {error && <div style={errStyle}>{error}</div>}
            <button onClick={completeSignup} style={{ ...btnPrimary, marginTop: "1.5rem" }}>
              アカウントを作成
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ===== Main App =====
const App = () => {
  const [user, setUser] = useState(null);
  const [bootLoading, setBootLoading] = useState(true);
  const [directory, setDirectory] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState({}); // { convId: [msgs] }
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showNewDmModal, setShowNewDmModal] = useState(false);
  const [draft, setDraft] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Boot
  useEffect(() => {
    (async () => {
      // Seed directory if empty
      let dir = await store.get("directory");
      if (!dir || dir.length === 0) {
        dir = SEED_USERS;
        await store.set("directory", dir);
      }
      setDirectory(dir);

      // Restore session (personal scope)
      const session = await store.get("session", false);
      if (session?.userId) {
        const me = dir.find(u => u.id === session.userId) || session.userSnapshot;
        if (me) setUser(me);
      }
      setBootLoading(false);
    })();
  }, []);

  // Load conversations + messages when user present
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

  // Poll for new messages on active conversation (basic sync)
  useEffect(() => {
    if (!activeConvId) return;
    const tick = async () => {
      const msgs = (await store.get(`messages:${activeConvId}`)) || [];
      setMessages(prev => ({ ...prev, [activeConvId]: msgs }));
    };
    const t = setInterval(tick, 4000);
    return () => clearInterval(t);
  }, [activeConvId]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConvId, messages]);

  const handleAuth = async (u) => {
    setUser(u);
    await store.set("session", { userId: u.id, userSnapshot: u }, false);
  };

  const handleLogout = async () => {
    await store.set("session", null, false);
    setUser(null);
    setActiveConvId(null);
    setMessages({});
    setConversations([]);
  };

  const generateInvite = async () => {
    const code = Array.from({ length: 8 }, () =>
      "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 31)]
    ).join("");
    const invite = {
      code,
      from: user.id,
      fromName: user.name,
      createdAt: Date.now(),
      used: false,
      note: `${user.name} からの招待`,
    };
    await store.set(`invite:${code}`, invite);
    const myInvites = (await store.get(`user_invites:${user.id}`)) || [];
    await store.set(`user_invites:${user.id}`, [code, ...myInvites]);
    return code;
  };

  const startConversation = async (otherUserId) => {
    const existing = conversations.find(c =>
      c.participants.length === 2 &&
      c.participants.includes(user.id) &&
      c.participants.includes(otherUserId)
    );
    if (existing) {
      setActiveConvId(existing.id);
      setShowNewDmModal(false);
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
    setShowNewDmModal(false);
  };

  const sendMessage = async () => {
    const text = draft.trim();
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
    setDraft("");
    await store.set(`messages:${activeConvId}`, updated);
    // Update conversation lastActivity
    const allConvs = (await store.get("conversations")) || [];
    const updatedConvs = allConvs.map(c => c.id === activeConvId ? { ...c, lastActivity: Date.now() } : c);
    await store.set("conversations", updatedConvs);
    setConversations(prev => prev.map(c => c.id === activeConvId ? { ...c, lastActivity: Date.now() } : c));
    inputRef.current?.focus();
  };

  if (bootLoading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#F7F4ED", fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontStyle: "italic", color: "#6B6760" }}>
        ひそひそ…
      </div>
    );
  }

  if (!user) return <AuthScreen onAuth={handleAuth} />;

  const activeConv = conversations.find(c => c.id === activeConvId);
  const otherUser = activeConv ? directory.find(u => u.id === activeConv.participants.find(p => p !== user.id)) : null;
  const activeMsgs = activeConv ? (messages[activeConv.id] || []) : [];

  // Filter conversations by search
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

  // Group messages by date
  const grouped = [];
  let lastDate = null;
  activeMsgs.forEach(m => {
    const dKey = new Date(m.ts).toDateString();
    if (dKey !== lastDate) {
      grouped.push({ type: "date", label: fmtDateGroup(m.ts), key: dKey });
      lastDate = dKey;
    }
    grouped.push({ type: "msg", msg: m });
  });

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
      {/* ===== Sidebar ===== */}
      <aside style={{
        borderRight: "0.5px solid rgba(0,0,0,0.08)",
        background: "#FFFEFA",
        display: "flex", flexDirection: "column",
        minHeight: 0,
      }}>
        {/* User header */}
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
          <button onClick={handleLogout} title="ログアウト" style={iconBtn}>
            <LogOut size={15} strokeWidth={1.75} />
          </button>
        </div>

        {/* Whisper logo line */}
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
            <button onClick={() => setShowInviteModal(true)} title="招待を発行" style={iconBtn}>
              <UserPlus size={15} strokeWidth={1.75} />
            </button>
            <button onClick={() => setShowNewDmModal(true)} title="新規DM" style={iconBtn}>
              <Mail size={15} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div style={{ padding: "0 1.25rem 0.875rem" }}>
          <div style={{ position: "relative" }}>
            <Search size={13} strokeWidth={2} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#8B8780" }} />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="検索"
              style={{
                width: "100%", boxSizing: "border-box",
                padding: "8px 12px 8px 32px",
                borderRadius: 8, border: "0.5px solid rgba(0,0,0,0.1)",
                background: "#F7F4ED", fontSize: 13, color: "#2A2A28",
                outline: "none",
                fontFamily: "inherit",
              }}
            />
          </div>
        </div>

        {/* Conversation list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0 0.5rem 1rem" }}>
          {filteredConvs.length === 0 && (
            <div style={{
              padding: "2.5rem 1.25rem", textAlign: "center",
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: "italic", color: "#8B8780", fontSize: 15,
              lineHeight: 1.6,
            }}>
              {conversations.length === 0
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
                onClick={() => setActiveConvId(conv.id)}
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

        {/* Footer */}
        <div style={{
          padding: "0.75rem 1.25rem",
          borderTop: "0.5px solid rgba(0,0,0,0.06)",
          fontSize: 11, color: "#8B8780",
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <Lock size={11} strokeWidth={2} /> 招待制 · 一対一のみ
        </div>
      </aside>

      {/* ===== Main pane ===== */}
      <main style={{ display: "flex", flexDirection: "column", minHeight: 0, minWidth: 0 }}>
        {!activeConv ? (
          <EmptyState onNewDm={() => setShowNewDmModal(true)} onInvite={() => setShowInviteModal(true)} />
        ) : (
          <>
            {/* Conversation header */}
            <header style={{
              padding: "1rem 1.75rem",
              borderBottom: "0.5px solid rgba(0,0,0,0.08)",
              display: "flex", alignItems: "center", gap: 12,
              background: "#FFFEFA",
            }}>
              <Avatar user={otherUser} size={38} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 500, color: "#1A1A1A" }}>
                  {otherUser?.name}
                </div>
                <div style={{ fontSize: 12, color: "#8B8780" }}>
                  @{otherUser?.handle}{otherUser?.bio ? ` · ${otherUser.bio}` : ""}
                </div>
              </div>
              <div style={{
                fontSize: 11, color: "#8B8780",
                display: "flex", alignItems: "center", gap: 4,
                padding: "4px 10px", borderRadius: 999,
                background: "#F1EEDF",
              }}>
                <Lock size={11} strokeWidth={2} /> 一対一
              </div>
            </header>

            {/* Messages */}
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
                const prev = grouped[i-1];
                const grouped_with_prev = prev?.type === "msg" && prev.msg.from === m.from && (m.ts - prev.msg.ts) < 60000;
                return (
                  <div key={m.id} style={{
                    display: "flex",
                    justifyContent: mine ? "flex-end" : "flex-start",
                    marginTop: grouped_with_prev ? 2 : 8,
                  }}>
                    <div style={{
                      maxWidth: "70%",
                      padding: "9px 14px",
                      borderRadius: 18,
                      background: mine ? "#1A1A1A" : "#FFFEFA",
                      color: mine ? "#F7F4ED" : "#2A2A28",
                      border: mine ? "none" : "0.5px solid rgba(0,0,0,0.08)",
                      fontSize: 14, lineHeight: 1.5,
                      borderTopRightRadius: mine && grouped_with_prev ? 6 : 18,
                      borderTopLeftRadius: !mine && grouped_with_prev ? 6 : 18,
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

            {/* Composer */}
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
                      sendMessage();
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
                  onClick={sendMessage}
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
          </>
        )}
      </main>

      {/* ===== Invite Modal ===== */}
      {showInviteModal && (
        <InviteModal
          user={user}
          onClose={() => setShowInviteModal(false)}
          onGenerate={generateInvite}
        />
      )}
      {/* ===== New DM Modal ===== */}
      {showNewDmModal && (
        <NewDmModal
          user={user}
          directory={directory}
          conversations={conversations}
          onClose={() => setShowNewDmModal(false)}
          onStart={startConversation}
        />
      )}
    </div>
  );
};

// ===== Empty state =====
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

// ===== Invite Modal =====
const InviteModal = ({ user, onClose, onGenerate }) => {
  const [code, setCode] = useState(null);
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    setGenerating(true);
    const c = await onGenerate();
    setCode(c);
    setGenerating(false);
  };

  const handleCopy = () => {
    if (!code) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <ModalShell onClose={onClose} title="招待を発行" subtitle="信頼できる人だけを招きましょう">
      {!code ? (
        <>
          <p style={{ fontSize: 13, color: "#6B6760", lineHeight: 1.6, margin: "0 0 1.5rem" }}>
            一回限り使用できる招待コードを発行します。受け取った相手はこのコードを使って whisper に参加できます。
          </p>
          <button onClick={handleGenerate} disabled={generating} style={btnPrimary}>
            {generating ? "発行中…" : "招待コードを発行"}
          </button>
        </>
      ) : (
        <>
          <p style={{ fontSize: 13, color: "#6B6760", lineHeight: 1.6, margin: "0 0 1rem" }}>
            このコードを招待したい相手にだけ共有してください。
          </p>
          <div style={{
            padding: "1.25rem",
            background: "#F1EEDF",
            borderRadius: 12,
            border: "0.5px solid rgba(0,0,0,0.08)",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            gap: 12,
            marginBottom: "1rem",
          }}>
            <code style={{
              fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
              fontSize: 22, fontWeight: 500, letterSpacing: "0.12em",
              color: "#1A1A1A",
            }}>{code}</code>
            <button onClick={handleCopy} style={{
              ...iconBtn, padding: "8px 12px", fontSize: 12,
              display: "flex", alignItems: "center", gap: 6,
              background: copied ? "#1A1A1A" : "transparent",
              color: copied ? "#F7F4ED" : "#2A2A28",
            }}>
              {copied ? <Check size={13}/> : <Copy size={13}/>} {copied ? "コピーしました" : "コピー"}
            </button>
          </div>
          <p style={{ fontSize: 11, color: "#8B8780", margin: 0 }}>
            このコードは一度使用されると無効になります。
          </p>
          <button onClick={handleGenerate} style={{ ...btnGhost, marginTop: "1rem" }}>
            別のコードを発行
          </button>
        </>
      )}
    </ModalShell>
  );
};

// ===== New DM Modal =====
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

// ===== Modal shell =====
const ModalShell = ({ children, onClose, title, subtitle }) => (
  <div style={{
    position: "fixed", inset: 0, zIndex: 50,
    background: "rgba(26,26,26,0.4)",
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: "1rem",
  }} onClick={onClose}>
    <div onClick={e => e.stopPropagation()} style={{
      width: "100%", maxWidth: 440,
      background: "#FFFEFA", borderRadius: 16,
      padding: "2rem 1.75rem 1.75rem",
      border: "0.5px solid rgba(0,0,0,0.1)",
      maxHeight: "85vh", overflowY: "auto",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.25rem" }}>
        <div>
          <h3 style={{
            margin: 0,
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: 22, fontWeight: 500, fontStyle: "italic",
            color: "#1A1A1A",
          }}>{title}</h3>
          {subtitle && <p style={{ margin: "4px 0 0", fontSize: 12.5, color: "#8B8780" }}>{subtitle}</p>}
        </div>
        <button onClick={onClose} style={iconBtn}><X size={15} strokeWidth={1.75} /></button>
      </div>
      {children}
    </div>
  </div>
);

// ===== Shared styles =====
const inputStyle = {
  width: "100%", boxSizing: "border-box",
  padding: "11px 14px",
  borderRadius: 10,
  border: "0.5px solid rgba(0,0,0,0.15)",
  background: "#FFFEFA", fontSize: 14,
  fontFamily: "inherit", color: "#2A2A28",
  outline: "none",
  marginBottom: 4,
};
const lblStyle = {
  display: "block", fontSize: 11, color: "#6B6760",
  letterSpacing: "0.08em", textTransform: "uppercase",
  marginBottom: 6, fontWeight: 500,
};
const btnPrimary = {
  width: "100%", padding: "12px 16px",
  background: "#1A1A1A", color: "#F7F4ED",
  border: "none", borderRadius: 10,
  fontSize: 14, fontWeight: 500,
  cursor: "pointer", fontFamily: "inherit",
  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
  transition: "opacity 120ms",
};
const btnGhost = {
  width: "100%", padding: "11px 16px",
  background: "transparent", color: "#2A2A28",
  border: "0.5px solid rgba(0,0,0,0.15)", borderRadius: 10,
  fontSize: 14, fontWeight: 500,
  cursor: "pointer", fontFamily: "inherit",
  marginTop: 8,
  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
};
const iconBtn = {
  background: "transparent", border: "0.5px solid rgba(0,0,0,0.1)",
  borderRadius: 8, padding: 7,
  cursor: "pointer", color: "#2A2A28",
  display: "flex", alignItems: "center", justifyContent: "center",
  fontFamily: "inherit", transition: "all 120ms",
};
const errStyle = {
  padding: "10px 12px", marginTop: 12,
  background: "#FCEBEB", color: "#791F1F",
  borderRadius: 8, fontSize: 13,
  border: "0.5px solid rgba(159,40,40,0.15)",
};
const codeChip = {
  background: "#F1EEDF",
  padding: "1px 6px", borderRadius: 4,
  fontSize: 11, fontFamily: "'JetBrains Mono', monospace",
  color: "#3C3829",
};

export default App;

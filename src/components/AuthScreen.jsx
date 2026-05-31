import React, { useState } from "react";
import { Mail, Check } from "lucide-react";
import { store } from "../api/kvStore";
import { genId } from "../utils/generators";
import { inputStyle, lblStyle, btnPrimary, btnGhost, errStyle, codeChip } from "../constants/styles";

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
    if (pendingInvite?.code && pendingInvite.from !== "system") {
      await store.set(`invite:${pendingInvite.code}`, { ...pendingInvite, used: true, usedBy: user.id, usedAt: Date.now() });
    }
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

export default AuthScreen;

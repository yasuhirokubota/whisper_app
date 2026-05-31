import React, { useState } from "react";
import { Copy, Check } from "lucide-react";
import ModalShell from "./ModalShell";
import { btnPrimary, btnGhost, iconBtn } from "../../constants/styles";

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
    if (navigator.clipboard) navigator.clipboard.writeText(code);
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

export default InviteModal;

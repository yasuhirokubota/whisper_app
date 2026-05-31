import React from "react";
import { X } from "lucide-react";
import { iconBtn } from "../../constants/styles";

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

export default ModalShell;

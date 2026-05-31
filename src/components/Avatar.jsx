import React from "react";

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

const Avatar = ({ user, size = 40 }) => {
  if (!user) return null;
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

export default Avatar;

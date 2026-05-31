// API通信層: Express バックエンド (/api/kv/*) または localStorage への読み書き

export const store = {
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

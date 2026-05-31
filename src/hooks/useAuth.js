import { useState, useEffect } from "react";
import { store } from "../api/kvStore";
import { genId } from "../utils/generators";
import { SEED_USERS } from "../constants/seedUsers";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [bootLoading, setBootLoading] = useState(true);
  const [directory, setDirectory] = useState([]);

  useEffect(() => {
    (async () => {
      let dir = await store.get("directory");
      if (!dir || dir.length === 0) {
        dir = SEED_USERS;
        await store.set("directory", dir);
      }
      setDirectory(dir);

      const session = await store.get("session", false);
      if (session?.userId) {
        const me = dir.find(u => u.id === session.userId) || session.userSnapshot;
        if (me) setUser(me);
      }
      setBootLoading(false);
    })();
  }, []);

  const handleAuth = async (u) => {
    setUser(u);
    // Refresh directory to include newly registered user
    const dir = (await store.get("directory")) || [];
    setDirectory(dir);
    await store.set("session", { userId: u.id, userSnapshot: u }, false);
  };

  const handleLogout = async () => {
    await store.set("session", null, false);
    setUser(null);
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

  return { user, bootLoading, directory, handleAuth, handleLogout, generateInvite };
}

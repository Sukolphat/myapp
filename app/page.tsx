"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@supabase/supabase-js";

/** วางคีย์ (sb_publishable_... หรือ anon) ตรงนี้ได้เลย ไม่ต้องตั้ง .env */
const KEY_IN_CODE = "";
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://asiandoyoidcfnxkrvqi.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || KEY_IN_CODE || "placeholder-anon-key"
);
const KEY = "topup_user";

export default function LoginPage() {
  const [user, setUser] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setUser(localStorage.getItem(KEY));
  }, []);

  async function login(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    setBusy(true);
    const { data, error } = await supabase.rpc("login_user", { p_username: username.trim(), p_password: password });
    setBusy(false);
    if (error) return setMsg("เชื่อมต่อไม่ได้: " + error.message);
    if (!data?.ok) return setMsg("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
    localStorage.setItem(KEY, data.username);
    setUser(data.username);
  }

  if (user) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#0F0F11] p-6 text-white">
        <p>เข้าสู่ระบบแล้ว: <b className="text-[#E8C872]">{user}</b></p>
        <button
          className="h-11 rounded-xl border border-[#E8C872] px-6"
          onClick={() => { localStorage.removeItem(KEY); setUser(null); }}
        >
          ออกจากระบบ
        </button>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#0F0F11] p-6 text-white">
      <form onSubmit={login} className="flex w-full max-w-[340px] flex-col gap-3">
        <h1 className="mb-2 text-2xl font-bold text-[#E8C872]">เข้าสู่ระบบ</h1>
        <input
          className="h-12 rounded-xl border-2 border-[#3A3A41] bg-[#1A1A1E] px-3 text-base"
          placeholder="ชื่อผู้ใช้"
          aria-label="ชื่อผู้ใช้"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          className="h-12 rounded-xl border-2 border-[#3A3A41] bg-[#1A1A1E] px-3 text-base"
          type="password"
          placeholder="รหัสผ่าน"
          aria-label="รหัสผ่าน"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {msg && <p role="alert" className="text-sm text-[#F7E7A9]">{msg}</p>}
        <button disabled={busy} className="h-12 rounded-xl bg-[#E8C872] font-bold text-[#0F0F11] disabled:opacity-60">
          {busy ? "กำลังตรวจสอบ…" : "เข้าสู่ระบบ"}
        </button>
      </form>
    </main>
  );
}
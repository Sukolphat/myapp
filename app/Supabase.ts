import { createClient } from "@supabase/supabase-js";

// URL ของโปรเจกต์ Supabase (ไม่ใช่ความลับ) — เปลี่ยนผ่าน env ได้
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://asiandoyoidcfnxkrvqi.supabase.co";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** false = ยังไม่ได้ใส่ anon key ใน .env.local / Environment Variables บน Vercel */
export const supabaseReady = Boolean(url && key);

export const supabase = createClient(url, key || "placeholder-anon-key");
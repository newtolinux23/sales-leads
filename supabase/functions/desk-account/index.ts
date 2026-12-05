// Metals Sales Desk account management: first-time setup with a one-time code,
// and operations-only create / reset / remove. Uses the service role server-side only.
// Reference copy of the deployed Supabase edge function "desk-account" (version 1, Dec 2026).
import { createClient } from "jsr:@supabase/supabase-js@2";

const url = Deno.env.get("SUPABASE_URL")!;
const svc = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(url, svc, { auth: { persistSession: false, autoRefreshToken: false } });
const DOMAIN = "desk.example.com";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function sha(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function genCode() {
  const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const r = crypto.getRandomValues(new Uint8Array(10));
  return [...r].map((x) => A[x % A.length]).join("");
}
async function issueCode(id: string) {
  const code = genCode();
  const exp = new Date(Date.now() + 7 * 864e5).toISOString();
  const { error } = await admin.from("desk_people").update({ setup_hash: await sha(id + ":" + code), setup_expires: exp }).eq("id", id);
  if (error) throw error;
  return code;
}
const cleanUser = (u: unknown) => String(u ?? "").trim().toLowerCase();
const validUser = (u: string) => /^[a-z0-9._-]{2,30}$/.test(u);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const action = String(b.action || "");
  try {
    if (action === "setup") {
      const username = cleanUser(b.username);
      const code = String(b.code || "").trim().toUpperCase();
      const password = String(b.password || "");
      if (password.length < 8 || password.length > 72) return json({ error: "Password must be 8 to 72 characters." }, 400);
      const { data: p } = await admin.from("desk_people").select("id,user_id,active,setup_hash,setup_expires").eq("username", username).maybeSingle();
      const ok = p && p.active && p.setup_hash && p.setup_expires && new Date(p.setup_expires) > new Date() && (await sha(p.id + ":" + code)) === p.setup_hash;
      if (!ok) { await sleep(900); return json({ error: "That username and setup code don't match, or the code has expired. Ask operations for a new code." }, 400); }
      let uid = p.user_id as string | null;
      if (uid) {
        const { error } = await admin.auth.admin.updateUserById(uid, { password });
        if (error) throw error;
      } else {
        const { data, error } = await admin.auth.admin.createUser({ email: `${username}@${DOMAIN}`, password, email_confirm: true, user_metadata: { app: "desk" } });
        if (error) throw error;
        uid = data.user.id;
      }
      await admin.from("desk_people").update({ user_id: uid, setup_hash: null, setup_expires: null }).eq("id", p.id);
      return json({ ok: true, email: `${username}@${DOMAIN}` });
    }

    if (action === "bootstrap") {
      const { count } = await admin.from("desk_people").select("id", { count: "exact", head: true });
      if ((count ?? 0) > 0) return json({ error: "Already set up" }, 403);
      const username = cleanUser(b.username);
      if (!validUser(username)) return json({ error: "Bad username" }, 400);
      const { data, error } = await admin.from("desk_people").insert({ username, name: String(b.name || username).slice(0, 60), role: "ops" }).select("id").single();
      if (error) throw error;
      return json({ ok: true, code: await issueCode(data.id) });
    }

    // everything below: operations only
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await admin.auth.getUser(jwt);
    if (!u?.user) return json({ error: "Please sign in again." }, 401);
    const { data: me } = await admin.from("desk_people").select("id,role,active").eq("user_id", u.user.id).maybeSingle();
    if (!me || !me.active || me.role !== "ops") return json({ error: "Operations only." }, 403);

    if (action === "create") {
      const username = cleanUser(b.username);
      if (!validUser(username)) return json({ error: "Username: 2 to 30 letters, numbers, dots or dashes, no spaces." }, 400);
      const name = String(b.name || "").trim().slice(0, 60);
      if (!name) return json({ error: "Name is required." }, 400);
      const role = b.role === "ops" ? "ops" : "rep";
      const target = Math.min(500, Math.max(1, Math.round(Number(b.target) || 20)));
      const { data, error } = await admin.from("desk_people").insert({ username, name, role, target }).select("id").single();
      if (error) return json({ error: error.code === "23505" ? "That username is taken." : "Couldn't add that person." }, 400);
      return json({ ok: true, id: data.id, code: await issueCode(data.id) });
    }
    if (action === "reset") {
      const id = String(b.id || "");
      const { data: p } = await admin.from("desk_people").select("id").eq("id", id).maybeSingle();
      if (!p) return json({ error: "Not found" }, 404);
      return json({ ok: true, code: await issueCode(id) });
    }
    if (action === "remove") {
      const id = String(b.id || "");
      if (id === me.id) return json({ error: "You can't remove yourself." }, 400);
      const { data: p } = await admin.from("desk_people").select("id,user_id").eq("id", id).maybeSingle();
      if (!p) return json({ error: "Not found" }, 404);
      await admin.from("desk_people").update({ active: false, setup_hash: null, setup_expires: null }).eq("id", id);
      if (p.user_id) await admin.auth.admin.deleteUser(p.user_id);
      return json({ ok: true });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "Something went wrong. Try again." }, 500);
  }
});

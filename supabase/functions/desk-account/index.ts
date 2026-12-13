// Metals Sales Desk account management: first-time setup with a one-time code,
// and operations-only create / reset / remove. Uses the service role server-side only.
// Source of the deployed Supabase edge function "desk-account". The first operations account was created
// once by hand; there is no self-service "first admin" path.
import { createClient } from "jsr:@supabase/supabase-js@2";

const url = Deno.env.get("SUPABASE_URL")!;
const svc = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(url, svc, { auth: { persistSession: false, autoRefreshToken: false } });
const DOMAIN = "desk.example.com";
// Only the desk itself may call this from a browser. Extra origins (e.g. http://localhost:8787 for wrangler dev)
// can be added with the DESK_EXTRA_ORIGINS secret, comma separated.
const ORIGINS = new Set(["https://desk.fewerscreen.com", ...(Deno.env.get("DESK_EXTRA_ORIGINS") || "").split(",").map((o) => o.trim()).filter(Boolean)]);
const corsFor = (req: Request) => {
  const o = req.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.has(o) ? o : "https://desk.fewerscreen.com",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
};
const replier = (cors: Record<string, string>) => (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

// Setup-code guessing: 5 wrong tries locks that username for 15 minutes (stored on desk_people, so it holds
// across function instances), plus a per-instance limit of 20 setup tries per IP per 10 minutes.
const MAX_FAILS = 5, LOCK_MS = 15 * 60e3, IP_MAX = 20, IP_WINDOW = 10 * 60e3;
const ipHits = new Map<string, number[]>();
function ipLimited(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const hits = (ipHits.get(ip) || []).filter((t) => now - t < IP_WINDOW);
  hits.push(now);
  ipHits.set(ip, hits);
  if (ipHits.size > 5000) ipHits.clear();
  return hits.length > IP_MAX;
}
// constant-time compare of two hex digests
function sameHash(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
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
  const exp = new Date(Date.now() + 3 * 864e5).toISOString(); // 72 hours
  const { error } = await admin.from("desk_people").update({ setup_hash: await sha(id + ":" + code), setup_expires: exp, setup_fails: 0, setup_locked_until: null }).eq("id", id);
  if (error) throw error;
  return code;
}
const cleanUser = (u: unknown) => String(u ?? "").trim().toLowerCase();
const validUser = (u: string) => /^[a-z0-9._-]{2,30}$/.test(u);

Deno.serve(async (req) => {
  const cors = corsFor(req);
  const json = replier(cors);
  const origin = req.headers.get("Origin");
  if (origin && !ORIGINS.has(origin)) return json({ error: "Not allowed" }, 403);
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
      const tooMany = { error: "Too many tries. Wait 15 minutes, or ask operations for a new code." };
      if (ipLimited(req)) { await sleep(900); return json(tooMany, 429); }
      const { data: p } = await admin.from("desk_people").select("id,user_id,active,setup_hash,setup_expires,setup_fails,setup_locked_until").eq("username", username).maybeSingle();
      if (p?.setup_locked_until && new Date(p.setup_locked_until) > new Date()) { await sleep(900); return json(tooMany, 429); }
      const ok = p && p.active && p.setup_hash && p.setup_expires && new Date(p.setup_expires) > new Date() && sameHash(await sha(p.id + ":" + code), p.setup_hash);
      if (!ok) {
        if (p) {
          const fails = (p.setup_fails || 0) + 1;
          await admin.from("desk_people").update(fails >= MAX_FAILS ? { setup_fails: 0, setup_locked_until: new Date(Date.now() + LOCK_MS).toISOString() } : { setup_fails: fails }).eq("id", p.id);
        }
        await sleep(900);
        return json({ error: "That username and setup code don't match, or the code has expired. Ask operations for a new code." }, 400);
      }
      let uid = p.user_id as string | null;
      let created = false;
      if (uid) {
        const { error } = await admin.auth.admin.updateUserById(uid, { password });
        if (error) throw error;
      } else {
        const { data, error } = await admin.auth.admin.createUser({ email: `${username}@${DOMAIN}`, password, email_confirm: true, user_metadata: { app: "desk" } });
        if (error) throw error;
        uid = data.user.id;
        created = true;
      }
      const { error: e2 } = await admin.from("desk_people").update({ user_id: uid, setup_hash: null, setup_expires: null, setup_fails: 0, setup_locked_until: null }).eq("id", p.id);
      if (e2) {
        // Undo a brand-new sign-in so the same code can be used again cleanly; for an existing
        // sign-in the code stays valid only until it expires, and only for this same person.
        if (created && uid) await admin.auth.admin.deleteUser(uid);
        throw e2;
      }
      return json({ ok: true, email: `${username}@${DOMAIN}` });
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
      const { error: e1 } = await admin.from("desk_people").update({ active: false, setup_hash: null, setup_expires: null }).eq("id", id);
      if (e1) throw e1;
      if (p.user_id) {
        const { error: e3 } = await admin.auth.admin.deleteUser(p.user_id);
        if (e3 && !/not found/i.test(e3.message)) throw e3;
      }
      return json({ ok: true });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "Something went wrong. Try again." }, 500);
  }
});

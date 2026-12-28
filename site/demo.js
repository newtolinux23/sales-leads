/* Metals Sales Desk: zero-login portfolio demo.
   "Launch live demo" on the sign-in screen sets sessionStorage msd.demo = 1 and reloads. index.html then uses
   DeskDemo.client() instead of the real Supabase client, so every page works on an in-memory copy of a
   fictional brokerage. Nothing is sent to Supabase and nothing is saved: reload = the same fresh demo.
   All companies, people, phone numbers (555-01xx) and emails (example.com) are invented. */
(function () {
  const KEY = "msd.demo";
  const q = new URLSearchParams(location.search);
  // /?demo signs in as operations, /?demo=rep as a sales rep
  if (q.has("demo")) { try { sessionStorage.setItem(KEY, q.get("demo") === "rep" ? "rep" : "1"); } catch (e) { /* private mode */ } }
  let on = false, asRep = q.get("demo") === "rep";
  try { const v = sessionStorage.getItem(KEY); on = v === "1" || v === "rep"; asRep = v === "rep"; } catch (e) { on = q.has("demo"); }

  // ---------- deterministic fictional data ----------
  let seed = 20261213;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const between = (lo, hi) => lo + rnd() * (hi - lo);
  const DAY = 864e5, now = Date.now();
  const iso = (t) => new Date(t).toISOString();
  const dkey = (t) => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  let n = 0; const uid = (p) => p + "-" + (++n).toString(36).padStart(4, "0");

  const OPS = { id: "p-ops", user_id: "demo-ops", username: "jordan.avery", name: "Jordan Avery", role: "ops", target: 20, phone: "(214) 555-0100", active: true };
  const REPS = [
    { id: "p-r1", user_id: "demo-r1", username: "priya.raman", name: "Priya Raman", role: "rep", target: 25, phone: "(214) 555-0111", active: true },
    { id: "p-r2", user_id: "demo-r2", username: "marcus.bell", name: "Marcus Bell", role: "rep", target: 25, phone: "(214) 555-0112", active: true },
    { id: "p-r3", user_id: "demo-r3", username: "elena.sousa", name: "Elena Sousa", role: "rep", target: 20, phone: "(214) 555-0113", active: true },
    { id: "p-r4", user_id: "demo-r4", username: "caleb.ortiz", name: "Caleb Ortiz", role: "rep", target: 20, phone: "(214) 555-0114", active: true },
  ];
  const ME = asRep ? REPS[0] : OPS;
  const SKILL = { "p-r1": 1.25, "p-r2": 1.0, "p-r3": 0.85, "p-r4": 0.6 };

  const PRE = ["Red River", "Bluebonnet", "Ironwood", "Trinity Bend", "Brazos Valley", "Pecos", "Caddo Lake", "Cypress Creek", "Lone Pine", "Granite Ridge", "Sabine", "Cross Timbers", "Llano", "Palo Duro", "Big Thicket", "Prairie Forge"];
  const SUF = [["Coil Processing", "Steel service center"], ["Steel Service", "Steel service center"], ["Structural Supply", "Fabricator"], ["Pipe & Tube", "Pipe and tube"], ["Plate & Bar", "Steel service center"], ["Rebar Fabricators", "Fabricator"], ["Aluminum Extrusions", "Aluminum extruder"], ["Metal Recycling", "Scrap processor"], ["Wire & Rod", "Mill"]];
  const CITIES = [["Houston", "TX"], ["Dallas", "TX"], ["Fort Worth", "TX"], ["San Antonio", "TX"], ["Beaumont", "TX"], ["Longview", "TX"], ["Lubbock", "TX"], ["Tulsa", "OK"], ["Oklahoma City", "OK"], ["Shreveport", "LA"], ["Baton Rouge", "LA"], ["Little Rock", "AR"], ["Fort Smith", "AR"], ["Wichita", "KS"], ["Albuquerque", "NM"]];
  const FIRST = ["Dale", "Renee", "Victor", "Tamsin", "Hollis", "Wendell", "Lorna", "Grady", "Celeste", "Boyd", "Inez", "Merritt", "Odessa", "Royce", "Darla", "Emmett"];
  const LAST = ["Whitlock", "Garroway", "Pruett", "Calloway", "Ashby", "Fenwick", "Holloway", "Mercer", "Kinsey", "Lattimore", "Dunmore", "Prescott", "Rowley", "Stanfield"];
  const TITLES = ["Shipping manager", "Logistics coordinator", "Plant manager", "Traffic manager", "Purchasing manager"];

  const leads = [];
  for (let i = 0; i < 42; i++) {
    const [suf, type] = SUF[i % SUF.length];
    const name = `${PRE[i % PRE.length]} ${suf}`;
    const [c, s] = CITIES[(i * 7) % CITIES.length];
    const slug = name.toLowerCase().replace(/[^a-z]+/g, "");
    const ct = `${pick(FIRST)} ${pick(LAST)}`;
    leads.push({ id: "D" + String(i + 1).padStart(3, "0"), data: { n: name, t: type, c, s, p: `(${pick(["214", "713", "918", "318", "501"])}) 555-01${String(20 + i).padStart(2, "0")}`, e: `shipping@${slug}.example.com`, ct, ti: pick(TITLES), w: `https://${slug}.example.com`, src: "Demo list" } });
  }

  // Lanes from the shipper's city; flatbed metals freight, carrier cost 2.40–3.40 per mile, margin mostly 12–22%,
  // with a few thin or underwater loads so the warning colours show.
  const DEST = ["Houston, TX", "Dallas, TX", "Memphis, TN", "Kansas City, MO", "Birmingham, AL", "Denver, CO", "Phoenix, AZ", "Jackson, MS", "St. Louis, MO", "Laredo, TX"];
  const EQUIP = ["48' Flatbed", "48' Flatbed", "53' Flatbed", "Step deck", "Conestoga"];
  const COMM = ["Hot-rolled steel coils", "Structural steel beams", "Rebar", "Steel plate", "Pipe", "Aluminum extrusions", "Scrap metal"];
  const loads = [], logs = [], accounts = [], tasks = [], contacts = [], msgs = [], reviews = [];
  const carriers = [
    { id: "cr-1", name: "Ironhorse Flatbed LLC", mc: "842190", dot: "3104821", contact: "Ray Kowalski", phone: "(214) 555-0181", email: "dispatch@ironhorseflatbed.example.com", notes: "Strong on TX-AL and TX-TN coil lanes, carries coil racks.", dnu: false, created_by: OPS.id, created_at: iso(now - 85 * DAY), updated_at: iso(now - 5 * DAY) },
    { id: "cr-2", name: "Red Mesa Open Deck", mc: "915402", dot: "3481920", contact: "Tessa Morales", phone: "(713) 555-0182", email: "ops@redmesa.example.com", notes: "Reliable step-deck and Conestoga fleet.", dnu: false, created_by: OPS.id, created_at: iso(now - 70 * DAY), updated_at: iso(now - 8 * DAY) },
    { id: "cr-3", name: "Sunbelt Heavy Haul", mc: "774128", dot: "2910445", contact: "Garrett Vance", phone: "(918) 555-0183", email: "dispatch@sunbelthaul.example.com", notes: "Good equipment, occasional check-call delays.", dnu: false, created_by: "p-r1", created_at: iso(now - 60 * DAY), updated_at: iso(now - 12 * DAY) },
    { id: "cr-4", name: "Cimarron Freight Lines", mc: "663901", dot: "2754109", contact: "Nadia Brooks", phone: "(405) 555-0184", email: "loads@cimarronfreight.example.com", notes: "Late twice last quarter; watch rate confirmations.", dnu: false, created_by: "p-r2", created_at: iso(now - 50 * DAY), updated_at: iso(now - 4 * DAY) },
    { id: "cr-5", name: "Piney Woods Transport", mc: "590314", dot: "2499812", contact: "Walt Henderson", phone: "(318) 555-0185", email: "dispatch@pineywoods.example.com", notes: "Fell off two coil loads after dispatch.", dnu: true, created_by: OPS.id, created_at: iso(now - 45 * DAY), updated_at: iso(now - 2 * DAY) },
    { id: "cr-6", name: "Brazos Steel Carriers", mc: "981204", dot: "3912044", contact: "Elena Park", phone: "(214) 555-0186", email: "dispatch@brazoscarriers.example.com", notes: "New carrier onboarding.", dnu: false, created_by: "p-r3", created_at: iso(now - 10 * DAY), updated_at: iso(now - 2 * DAY) },
  ];
  const DRIVERS = ["Carlos Vega", "Boone Mitchell", "Derrick Hayes", "Tomasz Nowak", "Andre Scott", "Luke Pittman"];
  let qn = 1040;

  // companies nobody has worked lately, so the going-cold flags have something to show
  const QUIET = { 3: 34, 8: 16, 13: 9, 15: 12, 20: 24, 23: 18 };
  const stageFor = (i) => (i < 6 ? "active" : i < 11 ? "trial" : i < 18 ? "quoting" : i < 27 ? "contacted" : i < 30 ? "lost" : "new");
  leads.forEach((l, i) => {
    const st = stageFor(i);
    if (st !== "new") accounts.push({ lead: l.id, stage: st, tag: st === "active" ? "hot" : st === "quoting" ? (i % 2 ? "hot" : "warm") : st === "lost" ? "cold" : i % 3 ? "warm" : null, lanes: st === "active" || st === "trial" ? `Weekly ${pick(COMM).toLowerCase()} out of ${l.data.c}; ${pick(["tarps required", "coil racks", "appointment delivery", "no weekend pickups"])}.` : "", updated_at: iso(now - between(1, 20) * DAY), updated_by: pick(REPS).id, owner: i % 5 === 4 ? null : REPS[i % REPS.length].id });
    if (i < 18 && rnd() < 0.6) contacts.push({ id: uid("c"), lead: l.id, name: `${pick(FIRST)} ${pick(LAST)}`, title: pick(TITLES), phone: `(214) 555-01${String(60 + i).padStart(2, "0")}`, email: `ops${i}@${l.data.w.replace("https://", "")}`, created_by: pick(REPS).id, created_at: iso(now - between(5, 50) * DAY) });
    const nLoads = st === "active" ? 4 + Math.floor(rnd() * 4) : st === "trial" ? 1 + Math.floor(rnd() * 2) : st === "quoting" ? 1 + Math.floor(rnd() * 2) : st === "lost" ? 1 : 0;
    const rep = REPS[i % REPS.length].id;
    for (let k = 0; k < nLoads; k++) {
      const age0 = between(0.2, 58), age = QUIET[i] ? QUIET[i] + age0 * (58 - QUIET[i]) / 58 : age0;
      const miles = Math.round(between(180, 1100));
      const rpm = +between(2.4, 3.4).toFixed(2);
      const extras = {}; let exT = 0;
      if (rnd() < 0.45) { extras.tarp = 125; exT += 125; }
      if (rnd() < 0.2) { extras.permit = 180; exT += 180; }
      const cost = Math.round(miles * rpm + exT);
      const mp = rnd() < 0.08 ? -3 : rnd() < 0.15 ? Math.round(between(5, 11)) : Math.round(between(12, 22));
      const rate = Math.round(cost / (1 - mp / 100) / 5) * 5;
      let status = st === "active" ? (age > 6 ? "delivered" : pick(["booked", "booked", "delivered"])) : st === "trial" ? pick(["booked", "delivered"]) : st === "quoting" ? "quoted" : "lost";
      if (st === "active" && rnd() < 0.12) status = pick(["quoted", "cancelled"]);
      const at = now - age * DAY;
      if (status === "lost") { extras.lost_reason = "Our price was too high"; extras.comp_rate = Math.round(rate * 0.93 / 25) * 25; }
      const hauler = (status === "booked" || status === "delivered") ? carriers[loads.length % 5] : null;
      const drv = hauler ? pick(DRIVERS) : null;
      const loadObj = { id: uid("l"), lead: l.id, rep, status, origin: `${l.data.c}, ${l.data.s}`, dest: pick(DEST), equip: pick(EQUIP), commodity: pick(COMM), pickup: status === "quoted" && loads.length % 6 ? dkey(now + (3 + (loads.length * 11) % 70) * DAY) : dkey(at + between(1, 4) * DAY), rate, cost, note: null, created_at: iso(at), updated_at: iso(at + DAY), quote_no: "Q-" + (++qn), contact: l.data.ct, miles, weight: Math.round(between(32, 47)) * 1000, length_ft: pick([40, 45, 48]), width_ft: 8.5, rpm, margin_pct: mp, extras, carrier_id: hauler ? hauler.id : null, driver: drv, driver_phone: hauler ? "(214) 555-019" + (loads.length % 10) : null };
      loads.push(loadObj);
      if (hauler && status === "delivered") {
        const good = hauler.id === "cr-1" || hauler.id === "cr-2";
        const watch = hauler.id === "cr-3";
        const bad = hauler.id === "cr-4" || hauler.id === "cr-5";
        reviews.push({ id: uid("rv"), carrier: hauler.id, load: loadObj.id, driver: drv, pu_on_time: good ? true : watch ? rnd() < 0.85 : rnd() < 0.5, del_on_time: good ? true : watch ? rnd() < 0.85 : rnd() < 0.5, calls_kept: good ? true : watch ? rnd() < 0.7 : rnd() < 0.45, fell_off: hauler.id === "cr-5" ? true : bad && rnd() < 0.35, rate_hike: watch ? rnd() < 0.25 : bad && rnd() < 0.5, damage: hauler.id === "cr-5" && rnd() < 0.4, note: good ? "Smooth pickup and clean tarping." : bad ? "Late arrival and poor dispatch updates." : "", rep, at: iso(at + 2 * DAY) });
      }
      if (status !== "quoted" && status !== "lost") logs.push({ id: uid("g"), lead: l.id, rep, ch: "call", out: "won", note: "Booked the load", fu: null, val: rate, at: iso(at), done: false, done_at: null });
      if (status === "quoted") logs.push({ id: uid("g"), lead: l.id, rep, ch: "email", out: "quote", note: "Sent the all-in rate", fu: dkey(at + 3 * DAY), val: 0, at: iso(at), done: false, done_at: null });
    }
  });

  // Daily activity (calls, emails, texts) for the last 60 days, weekdays only.
  for (let d = 60; d >= 0; d--) {
    const day = new Date(now - d * DAY); day.setHours(0, 0, 0, 0);
    if (day.getDay() === 0 || day.getDay() === 6) continue;
    for (const r of REPS) {
      const count = Math.round((8 + rnd() * 14) * SKILL[r.id] * (d === 0 ? 0.5 : 1));
      for (let i = 0; i < count; i++) {
        const at = day.getTime() + (8.5 + rnd() * 8) * 36e5; if (at > now) continue;
        const x = rnd() * SKILL[r.id];
        const out = x > 0.95 ? "meet" : x > 0.7 ? pick(["cb", "int", "ni"]) : pick(["na", "na", "vm", "vm", "bad"]);
        const fuDays = { cb: 2, meet: 3, int: 5, vm: 2, na: 1 }[out];
        const fu = fuDays ? dkey(at + fuDays * DAY) : null;
        let li = leads.indexOf(pick(leads)); while (QUIET[li] > d) li++;
        logs.push({ id: uid("g"), lead: leads[li].id, rep: r.id, ch: rnd() < 0.2 ? "email" : rnd() < 0.15 ? "text" : "call", out, note: ["na", "vm", "bad"].includes(out) ? "" : "Spoke with shipping", fu, val: 0, at: iso(at), done: !!fu && fu < dkey(now) && rnd() < 0.85, done_at: fu ? iso(Date.parse(fu + "T12:00")) : null });
      }
    }
  }

  const today = dkey(now);
  [["Send lane rates for Q1 contract", -2], ["Confirm tarps for Monday coil load", 0], ["Call back about Memphis lane", 1], ["Check carrier insurance certificate", 3], ["Follow up on lost bid: ask for feedback", -5]].forEach(([title, off], i) => {
    tasks.push({ id: uid("t"), lead: leads[i * 3].id, owner: REPS[i % REPS.length].id, title, due: dkey(now + off * DAY), done: false, done_at: null, created_by: OPS.id, created_at: iso(now - 6 * DAY) });
  });
  [["all", OPS.id, "Welcome to the demo desk. Everything here is fictional: try booking a load or editing a carrier cost on the Loads page."], ["sales", "p-r1", "Red River wants two more coil loads next week, quoting now."], ["approvals", "p-r3", "Need approval: 9% margin on the Memphis lane to win the account."], ["ops", OPS.id, "Margin goal stays at 15% this month."]].forEach(([to, from, body], i) => {
    msgs.push({ id: uid("m"), from_id: from, to_key: to, lead: null, body, at: iso(now - (4 - i) * 36e5), parent: null, kind: to === "approvals" ? "approval" : "msg", status: to === "approvals" ? "pending" : null, mentions: [], pinned: i === 0 });
  });

  // a follow-up plan part way through, and two companies entered twice
  [["call", "t3", -4, true], ["email", "t4", 0, false], ["call", "t3", 3, false], ["email", "t8", 10, false]].forEach(([ch, tpl, off, done], i) => {
    tasks.push({ id: uid("t"), lead: leads[25].id, owner: REPS[25 % REPS.length].id, title: `${ch === "call" ? "Call" : "Email"}: New shipper, step ${i + 1} of 4`, due: dkey(now + off * DAY), done, done_at: done ? iso(now + off * DAY) : null, created_by: OPS.id, created_at: iso(now - 4 * DAY), plan_run: "demo-run-1", plan_name: "New shipper", ch, tpl, skipped: false });
  });
  leads.push({ id: "D043", data: { ...leads[4].data, n: leads[4].data.n + ", Inc.", p: leads[4].data.p.replace(/\D/g, "").replace(/(...)(...)/, "$1.$2."), e: "", ct: "Paula Reyes", ti: "Shipping manager", w: "", src: "Demo list" } });
  leads.push({ id: "D044", data: { ...leads[20].data, n: leads[20].data.n.replace("ctur", "ctr"), p: "(214) 555-0199", e: "", ct: "", ti: "" } });

  const tvScreens = [{ id: "tv-1", name: "Sales floor TV (demo)", created_at: iso(now - 14 * DAY), last_seen: iso(now - 60e3) }];
  const DB = {
    desk_people: [OPS, ...REPS].map((p, i) => ({ ...p, created_at: iso(now - (90 - i) * DAY) })),
    desk_kv: [{ key: "settings", value: { idle: 1, target: 20, views: 80, company: "Lone Star Metals Logistics (demo)", revGoal: 40000, marginGoal: 15, connGoal: 30, fuGoal: 90, winGoal: 40, quote: { mc: "000000 (demo)", email: "quotes@example.com", valid: 24, detFree: 2, detRate: 75, tonu: 250 } } }],
    desk_leads: leads, desk_logs: logs, desk_msgs: msgs, desk_reacts: [],
    desk_presence: REPS.map((r, i) => ({ person: r.id, at: iso(now - [20, 95, 300, 2900][i] * 6e4), view_day: today, views: 10 + i * 4 })),
    desk_accounts: accounts, desk_contacts: contacts, desk_loads: loads, desk_tasks: tasks,
    desk_carriers: carriers, desk_carrier_reviews: reviews, desk_merges: [],
  };
  const PK = { desk_accounts: "lead", desk_kv: "key", desk_presence: "person", desk_leads: "id" };

  // ---------- a small stand-in for the parts of supabase-js the desk uses ----------
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const likeRe = (p) => new RegExp("^" + String(p).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".") + "$");
  const DEFAULTS = {
    desk_loads: () => ({ id: uid("l"), status: "quoted", created_at: iso(Date.now()), updated_at: iso(Date.now()), quote_no: "Q-" + (++qn), extras: {}, rate: 0, cost: 0 }),
    desk_logs: () => ({ id: uid("g"), at: iso(Date.now()), done: false, val: 0, note: "" }),
    desk_tasks: () => ({ id: uid("t"), created_at: iso(Date.now()), done: false, skipped: false }),
    desk_contacts: () => ({ id: uid("c"), created_at: iso(Date.now()) }),
    desk_msgs: () => ({ id: uid("m"), at: iso(Date.now()), kind: "msg", mentions: [] }),
    desk_carriers: () => ({ id: uid("cr"), dnu: false, created_at: iso(Date.now()), updated_at: iso(Date.now()) }),
    desk_carrier_reviews: () => ({ id: uid("rv"), at: iso(Date.now()) }),
  };
  function query(table) {
    const st = { op: "select", filters: [], order: null, range: null, limit: null, one: null, payload: null, conflict: null, returning: false };
    const rows = () => (DB[table] ||= []);
    const match = (r) => st.filters.every((f) => f(r));
    const run = () => {
      try {
        let out;
        if (st.op === "select") {
          out = rows().filter(match);
          if (st.order) { const [c, asc] = st.order; out = out.slice().sort((a, b) => ((a[c] ?? "") < (b[c] ?? "") ? -1 : (a[c] ?? "") > (b[c] ?? "") ? 1 : 0) * (asc ? 1 : -1)); }
          if (st.range) out = out.slice(st.range[0], st.range[1] + 1);
          if (st.limit != null) out = out.slice(0, st.limit);
        } else if (st.op === "insert" || st.op === "upsert") {
          const cols = st.conflict ? st.conflict.split(",").map((c) => c.trim()) : [PK[table] || "id"];
          out = [].concat(st.payload).map((r0) => {
            const r = { ...(DEFAULTS[table]?.() || {}), ...clone(r0) };
            const i = rows().findIndex((x) => cols.every((c) => r[c] != null && x[c] === r[c]));
            if (i >= 0) { if (st.op === "insert") throw new Error("duplicate key"); rows()[i] = { ...rows()[i], ...r }; return rows()[i]; }
            rows().push(r); return r;
          });
        } else if (st.op === "update") {
          out = rows().filter(match); out.forEach((r) => Object.assign(r, clone(st.payload)));
        } else {
          out = rows().filter(match); DB[table] = rows().filter((r) => !match(r));
        }
        out = clone(out);
        if (st.one) { if (!out.length && st.one === "single") return { data: null, error: { message: "no rows" } }; return { data: out[0] ?? null, error: null }; }
        return { data: st.op === "select" || st.returning ? out : null, error: null };
      } catch (e) { return { data: null, error: { message: e.message } }; }
    };
    const b = {
      select() { if (st.op !== "select") st.returning = true; return b; },
      insert(p) { st.op = "insert"; st.payload = p; return b; },
      upsert(p, o) { st.op = "upsert"; st.payload = p; st.conflict = o?.onConflict || null; return b; },
      update(p) { st.op = "update"; st.payload = p; return b; },
      delete() { st.op = "delete"; return b; },
      eq(c, v) { st.filters.push((r) => r[c] === v); return b; },
      in(c, vs) { st.filters.push((r) => vs.includes(r[c])); return b; },
      like(c, p) { const re = likeRe(p); st.filters.push((r) => re.test(String(r[c] ?? ""))); return b; },
      match(o) { st.filters.push((r) => Object.entries(o).every(([k, v]) => r[k] === v)); return b; },
      order(c, o) { st.order = [c, !(o && o.ascending === false)]; return b; },
      range(a, z) { st.range = [a, z]; return b; },
      limit(k) { st.limit = k; return b; },
      single() { st.one = "single"; return b; },
      maybeSingle() { st.one = "maybe"; return b; },
      then(ok, bad) { return Promise.resolve(run()).then(ok, bad); },
    };
    return b;
  }
  let signedIn = true;
  const user = { id: ME.user_id, email: ME.username + "@demo" };
  const off = (what) => ({ data: null, error: { message: what + " is turned off in the demo" } });
  const msg = (id) => DB.desk_msgs.find((m) => m.id === id);
  const RPC = {
    desk_touch: ({ add_views }) => { const p = DB.desk_presence.find((x) => x.person === ME.id); if (p) { p.at = iso(Date.now()); p.views += add_views || 0; } else DB.desk_presence.push({ person: ME.id, at: iso(Date.now()), view_day: dkey(Date.now()), views: add_views || 0 }); },
    desk_set_phone: ({ p }) => { DB.desk_people.find((x) => x.id === ME.id).phone = String(p).slice(0, 30); },
    desk_msg_edit: ({ p_id, p_body }) => { const m = msg(p_id); if (m) { m.body = p_body; m.edited_at = iso(Date.now()); } },
    desk_msg_delete: ({ p_id }) => { const m = msg(p_id); if (m) m.deleted = true; },
    desk_msg_pin: ({ p_id, p_on }) => { const m = msg(p_id); if (m) m.pinned = p_on ?? !m.pinned; },
    desk_msg_decide: ({ p_id, p_status, p_note }) => { const m = msg(p_id); if (m) Object.assign(m, { status: p_status, decided_by: OPS.id, decided_at: iso(Date.now()), decide_note: p_note || null }); },
    desk_msg_ask_info: ({ p_id, p_note }) => { const m = msg(p_id); if (m) Object.assign(m, { info_by: OPS.id, info_at: iso(Date.now()), decide_note: p_note || null }); },
    desk_merge_leads: ({ p_keep, p_drop }) => {
      for (const t of ["desk_logs", "desk_loads", "desk_contacts", "desk_tasks", "desk_msgs"]) DB[t].forEach((r) => { if (r.lead === p_drop) r.lead = p_keep; });
      const k = DB.desk_leads.find((l) => l.id === p_keep).data, d = DB.desk_leads.find((l) => l.id === p_drop).data;
      if (d.ct && k.ct && d.ct !== k.ct) DB.desk_contacts.push({ id: uid("c"), lead: p_keep, name: d.ct, title: d.ti || null, phone: d.p || null, email: d.e || null, created_by: ME.id, created_at: iso(Date.now()) });
      for (const f in d) if (!k[f]) k[f] = d[f];
      const ka = DB.desk_accounts.find((a) => a.lead === p_keep), da = DB.desk_accounts.find((a) => a.lead === p_drop);
      if (da && !ka) DB.desk_accounts.push({ ...da, lead: p_keep }); else if (da) ka.owner = ka.owner || da.owner;
      DB.desk_merges.push({ keep_id: p_keep, drop_id: p_drop }); return clone(k);
    },
    desk_tv_list: () => clone(tvScreens),
    desk_tv_add: ({ p_name }) => { tvScreens.push({ id: uid("tv"), name: String(p_name || "Office TV").slice(0, 40), created_at: iso(Date.now()), last_seen: null }); return "DEMO72CODE"; },
    desk_tv_remove: ({ p_id }) => { const i = tvScreens.findIndex((t) => t.id === p_id); if (i >= 0) tvScreens.splice(i, 1); },
  };
  const client = {
    from: (t) => query(t),
    rpc: async (name, args = {}) => { const f = RPC[name]; const data = f ? f(args) : null; return { data: data ?? null, error: null }; },
    auth: {
      getSession: async () => ({ data: { session: signedIn ? { access_token: "demo", user } : null } }),
      getUser: async () => ({ data: { user: signedIn ? user : null } }),
      signInWithPassword: async () => off("Signing in"),
      signOut: async () => { signedIn = false; return { error: null }; },
      updateUser: async () => off("Changing the password"),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    channel: () => { const ch = { on: () => ch, subscribe: () => ch }; return ch; },
    removeChannel: () => {},
    storage: { from: () => ({ upload: async () => off("Uploading files"), createSignedUrl: async () => off("Opening files") }) },
  };

  window.DeskDemo = {
    on,
    client: () => client,
    start(role) { try { sessionStorage.setItem(KEY, role === "rep" ? "rep" : "1"); } catch (e) { /* ignore */ } if (location.search) location.replace(location.pathname); else { location.hash = ""; location.reload(); } },
    exit() { try { sessionStorage.removeItem(KEY); } catch (e) { /* ignore */ } location.replace(location.pathname); },
  };
})();

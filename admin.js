/* Owner page: approve, deny or revoke people, and remove leaderboard rows. */
(function () {
  "use strict";
  const CSQ = window.CSQ; if (!CSQ) return;
  const $ = (s) => document.querySelector(s), esc = CSQ.esc;
  const qs = new URLSearchParams(location.search);
  const focusId = /^[0-9a-f-]{36}$/i.test(qs.get("id") || "") ? qs.get("id") : "";
  const focusTok = /^[0-9a-f]{48}$/.test(qs.get("t") || "") ? qs.get("t") : "";
  // drop the token from the address bar once read
  try { if (location.search) history.replaceState(null, "", location.pathname + (focusId ? "#" + focusId : "")); } catch (e) {}
  const main = $("#admin");
  const when = (s) => s ? new Date(s).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";
  const daysLeft = (s) => Math.max(0, Math.ceil((Date.parse(s) - Date.now()) / 864e5));
  const live = (r) => r.status === "approved" && r.expires_at && Date.parse(r.expires_at) > Date.now();
  const recent = (r) => Math.max(Date.parse(r.decided_at) || 0, Date.parse(r.requested_at) || 0);

  function label(r) {
    if (r.status === "approved" && r.expires_at && Date.parse(r.expires_at) > Date.now()) return '<span class="tag ok">Allowed · ' + daysLeft(r.expires_at) + " days left</span>";
    if (r.status === "approved") return '<span class="tag">Expired</span>';
    if (r.status === "pending") return '<span class="tag warn">Waiting for you</span>';
    return '<span class="tag bad">Denied</span>';
  }

  /* ---------- panels: tabs, deep links (#overview #requests #people #boards #suggestions #stats), remembered panel ---------- */
  const KEYS = ["overview", "requests", "people", "boards", "suggestions", "stats"];
  const MEM = "sq_admin_panel";
  let cur = "";
  const fromHash = () => { const h = location.hash.slice(1); return KEYS.includes(h) ? h : ""; };
  function show(k) {
    if (!KEYS.includes(k)) k = "overview";
    cur = k;
    KEYS.forEach((n) => { const on = n === k, t = $("#t-" + n); t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; $("#" + t.getAttribute("aria-controls")).hidden = !on; });
    try { localStorage.setItem(MEM, k); } catch (e) {}
    try { $("#t-" + k).scrollIntoView({ inline: "nearest", block: "nearest" }); } catch (e) {}
    window.scrollTo(0, 0);
  }
  function go(k) { show(k); try { history.replaceState(null, "", "#" + k); } catch (e) {} }
  const refocus = (sel) => { const el = sel && document.querySelector(sel); if (el) el.focus(); };

  let acc = [], sc = [], accOk = false;
  let last = ""; // signature of the data last rendered; an unchanged refresh leaves the DOM alone
  async function decide(id, action, t) {
    try { await CSQ.call("/functions/v1/" + (CSQ.cfg.fnDecide || "rapid-processor"), { method: "POST", body: { id, action, t: t || undefined } }); toast(action === "allow" ? "Allowed for 30 days" : action === "deny" ? "Denied" : "Access removed"); }
    catch (e) { toast(e.message || "That did not work"); }
    last = ""; load();
  }
  const GID = /^[a-z0-9-]{2,32}$/;
  let guideNames = {};
  let guidesP = null;
  const loadGuides = () => guidesP || (guidesP = (async () => {
    try {
      const r = await fetch(CSQ.root + "guides.json", { cache: "no-store" });
      const list = r.ok ? await r.json() : [];
      if (Array.isArray(list)) list.forEach((g) => { if (g && typeof g.id === "string" && typeof g.name === "string") guideNames[g.id] = g.name; });
    } catch (e) {}
    if (!Object.keys(guideNames).length) guidesP = null; // nothing loaded: try again next time
  })());
  async function removeScore(id, guide, n) {
    try { await CSQ.call("/rest/v1/scores?user_id=eq." + encodeURIComponent(id) + "&guide=eq." + encodeURIComponent(guide), { method: "DELETE" }); toast(n + " removed from the leaderboard"); }
    catch (e) { toast("Could not remove that row"); }
    last = ""; load();
  }
  function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 2600); }

  // one request row. withId: the Requests panel owns the #r-<id> anchor (the email link highlights it); oa: Overview uses data-oa so each button exists once per action name
  function row(r, withId, oa) {
    const k = oa ? "data-oa" : "data-a", i = esc(r.user_id);
    return '<div class="req' + (withId && r.user_id === focusId ? " focus" : "") + '"' + (withId ? ' id="r-' + i + '"' : "") + '><div class="who"><b>' + esc(r.email) + "</b> " + label(r)
      + '<div class="mut small">Asked ' + esc(when(r.requested_at)) + (r.expires_at && r.status === "approved" ? " · ends " + esc(when(r.expires_at)) : "") + '</div></div><div class="acts">' + acts(r, k) + "</div></div>";
  }
  function acts(r, k) {
    const i = esc(r.user_id), l = live(r);
    return (!l ? '<button class="btn s" ' + k + '="allow" data-id="' + i + '">Allow 30 days</button>' : "")
      + (r.status === "pending" ? '<button class="btn s g" ' + k + '="deny" data-id="' + i + '">Deny</button>' : "")
      + (l ? '<button class="btn s g" ' + k + '="revoke" data-id="' + i + '">Remove access</button>' : "");
  }

  function badges() {
    const p = acc.filter((r) => r.status === "pending").length, c = $("#pcnt");
    c.textContent = p; c.hidden = !p;
  }

  function renderOverview() {
    const ov = $("#ov"), tot = $("#totals");
    if (!accOk) { ov.innerHTML = '<p class="mut">Loading…</p>'; return; }
    const pend = acc.filter((r) => r.status === "pending");
    tot.innerHTML = [["PENDING", pend.length, pend.length ? "hot" : ""], ["ACTIVE", acc.filter(live).length, "act"], ["DENIED", acc.filter((r) => r.status === "denied").length, "den"], ["PEOPLE", acc.length, ""], ["SCORE ROWS", sc.length, ""]]
      .map((x) => '<div class="st ' + x[2] + '"><span>' + x[0] + "</span><b>" + (x[1] | 0) + "</b></div>").join("");
    const unread = sg.filter((x) => !x.read).slice(0, 3), nun = sg.filter((x) => !x.read).length;
    ov.innerHTML = '<div class="card"><span class="kick">Queue</span><h2>Waiting for you (' + pend.length + ")</h2>"
      + (pend.length ? pend.slice(0, 8).map((r) => row(r, false, true)).join("") + (pend.length > 8 ? '<p class="small"><a href="#requests">See all ' + pend.length + " in Requests</a></p>" : "") : '<p class="mut">No one is waiting.</p>') + "</div>"
      + '<div class="card"><span class="kick">Inbox</span><h2>Newest suggestions' + (nun ? '<span class="cnt">' + nun + " new</span>" : "") + "</h2>"
      + (sgErr ? '<p class="mut">The suggestion box is not available yet.</p>' : unread.length ? unread.map((x) => '<div class="sgmini"><div class="meta">' + esc(longWhen(x.at)) + " · <b>" + esc(x.email || "unknown sender") + "</b> · " + esc(whereLabel(x.guide)) + "</div><p>" + esc(x.body.length > 140 ? x.body.slice(0, 140) + "…" : x.body) + "</p></div>").join("") + '<p class="small"><a href="#suggestions">Open all suggestions</a></p>' : '<p class="mut">Nothing new.</p>') + "</div>"
      + '<div class="card"><span class="kick">Jump to</span><div class="lnks"><a class="btn s g" href="#requests">Requests</a><a class="btn s g" href="#people">People</a><a class="btn s g" href="#boards">Leaderboards</a><a class="btn s g" href="#suggestions">Suggestions</a><a class="btn s g" href="#stats">Quiz stats</a></div></div>';
  }

  function renderRequests() {
    const rq = $("#rq");
    if (!accOk) { rq.innerHTML = '<div class="card"><p class="mut">Loading…</p></div>'; return; }
    const pend = acc.filter((r) => r.status === "pending"), rest = acc.filter((r) => r.status !== "pending").sort((a, b) => recent(b) - recent(a));
    const rec = rest.slice(0, 10), f = focusId && rest.find((r) => r.user_id === focusId);
    if (f && !rec.includes(f)) rec.unshift(f);
    rq.innerHTML = '<div class="card"><span class="kick">Queue</span><h2>Waiting for you (' + pend.length + ")</h2>" + (pend.length ? pend.map((r) => row(r, true)).join("") : '<p class="mut">No one is waiting.</p>') + "</div>"
      + '<div class="card"><span class="kick">Latest</span><h2>Recently decided</h2>' + (rec.length ? rec.map((r) => row(r, true)).join("") : '<p class="mut">No one yet.</p>')
      + (rest.length > rec.length ? '<p class="small"><a href="#people">See everyone in People</a></p>' : "") + "</div>";
  }

  /* ---------- people ---------- */
  const PAGE = 25;
  let peF = "all", peQ = "", pePage = 0; const peOpen = new Set();
  const PF = { all: ["All", () => true], approved: ["Approved", live], expired: ["Expired", (r) => r.status === "approved" && !live(r)], denied: ["Denied", (r) => r.status === "denied"],
    soon: ["Expiring soon", (r) => live(r) && Date.parse(r.expires_at) - Date.now() <= 7 * 864e5] };
  const peRows = () => acc.filter((r) => PF[peF][1](r) && (!peQ || String(r.email).toLowerCase().includes(peQ))).sort((a, b) => recent(b) - recent(a));
  function renderPeople(chips) {
    if (chips !== false) $("#pe-f").innerHTML = Object.keys(PF).map((k) => '<button type="button" class="btn s g" data-pf="' + k + '" aria-pressed="' + (peF === k) + '">' + PF[k][0] + " (" + acc.filter((r) => PF[k][1](r) && (!peQ || String(r.email).toLowerCase().includes(peQ))).length + ")</button>").join("");
    const rows = peRows(), pages = Math.max(1, Math.ceil(rows.length / PAGE));
    pePage = Math.min(pePage, pages - 1);
    const part = rows.slice(pePage * PAGE, pePage * PAGE + PAGE);
    $("#pe-list").innerHTML = !accOk ? '<p class="mut">Loading…</p>' : part.length ? part.map((r) => {
      const o = peOpen.has(r.user_id), i = esc(r.user_id);
      return '<div class="prow"><div class="ptop"><div class="who"><b>' + esc(r.email) + "</b> " + label(r) + '</div><button type="button" class="btn s g" data-tg="' + i + '" aria-expanded="' + o + '" aria-controls="pd-' + i + '">' + (o ? "Hide" : "Details") + "</button></div>"
        + (o ? '<div class="pdet" id="pd-' + i + '"><div class="mut small">Asked ' + esc(when(r.requested_at)) + (r.decided_at ? " · decided " + esc(when(r.decided_at)) : "") + (r.expires_at && r.status === "approved" ? " · ends " + esc(when(r.expires_at)) : "") + '</div><div class="acts">' + (acts(r, "data-a") || '<span class="mut small">No actions for this person.</span>') + "</div></div>" : "") + "</div>";
    }).join("") : '<p class="mut">No one matches.</p>';
    $("#pe-pg").innerHTML = rows.length > PAGE ? '<button type="button" class="btn s g" data-pp="-1"' + (pePage ? "" : " disabled") + '>Prev</button><span class="mut small">Page ' + (pePage + 1) + " of " + pages + " · " + rows.length + ' people</span><button type="button" class="btn s g" data-pp="1"' + (pePage < pages - 1 ? "" : " disabled") + ">Next</button>"
      : '<span class="mut small">' + rows.length + (rows.length === 1 ? " person" : " people") + "</span>";
  }

  /* ---------- leaderboards ---------- */
  let bdG = "", bdQ = "", bdLim = 50;
  const gid = (s) => GID.test(String(s.guide)) ? String(s.guide) : "unknown";
  function renderBoards() {
    const ids = Object.keys(guideNames); sc.forEach((s) => { const g = gid(s); if (!ids.includes(g)) ids.push(g); });
    const cnt = {}; sc.forEach((s) => { cnt[gid(s)] = (cnt[gid(s)] || 0) + 1; });
    if (!ids.includes(bdG)) bdG = ids.find((g) => cnt[g]) || ids[0] || "";
    $("#bd-chips").innerHTML = ids.map((g) => '<button type="button" class="btn s g" data-bg="' + esc(g) + '" aria-pressed="' + (g === bdG) + '">' + esc(guideNames[g] || g) + " (" + (cnt[g] || 0) + ")</button>").join("");
    const all = sc.filter((s) => gid(s) === bdG), rows = all.filter((s) => !bdQ || String(s.n).toLowerCase().includes(bdQ));
    $("#bd-list").innerHTML = !accOk ? '<p class="mut">Loading…</p>' : '<h3 class="gh">' + esc(guideNames[bdG] || bdG || "No guides") + ' <span class="mut small">(' + all.length + ")</span></h3>"
      + (rows.length ? rows.slice(0, bdLim).map((s) => '<div class="req"><div class="who"><b class="cs">' + esc(s.n) + '</b> <span class="mut small">' + (s.best | 0) + "% best · " + (s.xp | 0) + ' XP</span></div><div class="acts"><button class="btn s g" data-del="' + esc(s.user_id) + '" data-guide="' + esc(bdG) + '" data-n="' + esc(s.n) + '">Remove</button></div></div>').join("")
        + (rows.length > bdLim ? '<button type="button" class="btn s g" data-bmore="1">Show more (' + (rows.length - bdLim) + " left)</button>" : "") : '<p class="mut">' + (all.length ? "No callsign matches." : "No scores yet.") + "</p>");
  }

  function renderAll() { badges(); renderOverview(); renderRequests(); renderPeople(); renderBoards(); }

  async function load() {
    const msg = $("#msg");
    try {
      if (!Object.keys(guideNames).length) await loadGuides();
      [acc, sc] = await Promise.all([
        CSQ.call("/rest/v1/access?select=user_id,email,status,requested_at,decided_at,expires_at&order=requested_at.desc"),
        CSQ.call("/rest/v1/scores?select=user_id,n,xp,best,guide&order=guide.asc,best.desc,xp.desc")
      ]);
    } catch (e) { last = ""; msg.innerHTML = '<div class="card"><p class="err">Could not load: ' + esc(e.message) + "</p></div>"; return; }
    msg.innerHTML = "";
    if (!Array.isArray(acc)) acc = []; if (!Array.isArray(sc)) sc = [];
    const sig = JSON.stringify([acc, sc, acc.map(label)]); // labels carry the time-based parts ("days left", expired)
    if (sig === last) return;
    last = sig; accOk = true;
    renderAll();
    if (!load.done) { load.done = 1; const f = focusId && document.getElementById("r-" + focusId); if (f) f.scrollIntoView({ block: "center" }); }
  }

  main.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button"); if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.a || d.oa) { b.disabled = true; decide(d.id, d.a || d.oa, d.id === focusId ? focusTok : ""); }
    else if (d.del) {
      if (d.sure) { b.disabled = true; removeScore(d.del, d.guide, d.n); }
      else { d.sure = "1"; b.textContent = "Tap again to remove"; setTimeout(() => { if (b.isConnected) { delete d.sure; b.textContent = "Remove"; } }, 4000); }
    }
    else if (d.pf) { peF = d.pf; pePage = 0; renderPeople(); refocus('[data-pf="' + d.pf + '"]'); }
    else if (d.pp) { pePage = Math.max(0, pePage + (+d.pp)); renderPeople(); window.scrollTo(0, 0); }
    else if (d.tg) { peOpen.has(d.tg) ? peOpen.delete(d.tg) : peOpen.add(d.tg); renderPeople(false); refocus('[data-tg="' + d.tg + '"]'); }
    else if (d.bg) { bdG = d.bg; bdLim = 50; renderBoards(); refocus('[data-bg="' + d.bg + '"]'); }
    else if (d.bmore) { bdLim += 50; renderBoards(); }
  });
  $("#pe-q").addEventListener("input", (e) => { peQ = e.target.value.trim().toLowerCase(); pePage = 0; renderPeople(); });
  $("#bd-q").addEventListener("input", (e) => { bdQ = e.target.value.trim().toLowerCase(); bdLim = 50; renderBoards(); });
  $("#tabs").addEventListener("click", (e) => { const t = e.target.closest && e.target.closest("[data-k]"); if (t) go(t.dataset.k); });
  $("#tabs").addEventListener("keydown", (e) => {
    const i = KEYS.indexOf(document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : cur), n = KEYS.length;
    const j = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i + n - 1) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (j < 0) return; e.preventDefault(); go(KEYS[j]); $("#t-" + KEYS[j]).focus();
  });
  window.addEventListener("hashchange", () => { const k = fromHash(); if (k && k !== cur) show(k); });
  const top = $("#totop");
  window.addEventListener("scroll", () => { top.hidden = window.scrollY < 500; }, { passive: true });
  top.onclick = () => { window.scrollTo(0, 0); const t = $("#t-" + cur); if (t) t.focus({ preventScroll: true }); };

  /* ---------- suggestions inbox (public.suggestions via the owner-only suggestions_inbox() RPC) ---------- */
  const QID = /^(s|ga|gd)\d{1,5}$/;
  const sgBox = $("#sugg");
  let sg = [], sgFilter = "all", sgGuide = "", sgSel = new Set(), sgAsk = "", sgSig = "", sgErr = "", sgBusy = false, sgNote = "", sgFall = "";
  const longWhen = (s) => { const d = new Date(s); return isNaN(d) ? "—" : d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" }); };
  const whereLabel = (g) => g === "hub" ? "Hub" : (guideNames[g] || (GID.test(g) ? g : "unknown"));
  const sgClean = (r) => r && typeof r === "object" && Number.isSafeInteger(r.id) ? {
    id: r.id, at: String(r.created_at || ""), email: String(r.email || ""), guide: String(r.guide || ""), kind: r.kind === "problem" ? "problem" : "idea",
    body: String(r.body || "").slice(0, 1000), qid: QID.test(String(r.qid)) ? String(r.qid) : "", qtext: String(r.qtext || "").slice(0, 500), page: String(r.page || "").slice(0, 40), read: r.read === true } : null;
  const sgIds = (ids) => ids.filter((n) => Number.isSafeInteger(n));
  const sgBase = () => sg.filter((x) => !sgGuide || x.guide === sgGuide);
  const sgVisible = () => sgBase().filter((x) => sgFilter === "all" || (sgFilter === "reports" ? x.kind === "problem" : (sgFilter === "unread") === !x.read));
  const missingHint = (e, what) => e && (e.status === 404 || e.code === "PGRST202" || e.code === "PGRST205" || e.code === "42P01")
    ? what + " is not set up in the database yet. Run supabase/migrations/2026-11-18-features.sql in the Supabase SQL Editor, then reload." : "Could not load " + what + ": " + (e && e.message || "error");

  // plain-text digest for pasting into a chat with Claude: no names, emails or user ids
  function sgDigest(rows) {
    const day = (s) => { const d = new Date(s); return isNaN(d) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric" }); };
    const out = ["Study Quest feedback (" + rows.length + " item" + (rows.length === 1 ? "" : "s") + ", copied " + new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) + ")",
      "Please fix what each item asks. Question ids: s<n> = STATIC row n of content/<guide>.json; ga<n>/gd<n> = glossary row n (n counts from 0).", ""];
    rows.forEach((x, i) => {
      out.push((i + 1) + ". [" + (x.guide || "unknown") + "] " + (x.kind === "problem" ? "problem" : "idea") + (x.qid ? " · question " + x.qid : "") + (x.page ? ' · page "' + x.page + '"' : "") + (day(x.at) ? " · " + day(x.at) : ""));
      if (x.qtext) out.push("   Q: " + x.qtext.replace(/\s+/g, " "));
      out.push("   Feedback: " + x.body.replace(/\s*\n\s*/g, " "));
    });
    return out.join("\n");
  }
  async function sgCopy() {
    const rows = (sgSel.size ? sgVisible().filter((x) => sgSel.has(x.id)) : sgVisible());
    if (!rows.length) return;
    const text = sgDigest(rows); sgFall = "";
    try { await navigator.clipboard.writeText(text); sgNote = "Copied " + rows.length + (rows.length === 1 ? " item" : " items"); }
    catch (e) { sgFall = text; sgNote = "Could not copy automatically. Select the text below and copy it."; }
    sgRender(sgFall ? "#sg-fall" : '[data-copy]');
    if (sgFall) { const t = sgBox.querySelector("#sg-fall"); if (t) t.select(); }
  }

  function sgItem(x) {
    const asking = sgAsk === "one:" + x.id;
    return '<article class="sg' + (x.read ? "" : " unread") + '"><label class="chk"><input type="checkbox" data-sel="' + x.id + '"' + (sgSel.has(x.id) ? " checked" : "") + ' aria-label="Select suggestion from ' + esc(x.email || "unknown sender") + '"></label><div class="main">'
      + '<div class="meta"><time datetime="' + esc(x.at) + '">' + esc(longWhen(x.at)) + "</time> · <b>" + esc(x.email || "unknown sender") + "</b> · " + esc(whereLabel(x.guide)) + (x.page ? " · " + esc(x.page) : "") + "</div>"
      + '<div style="margin-top:6px">' + (x.kind === "problem" ? '<span class="tag bad">Problem</span>' : '<span class="tag">Suggestion</span>') + (x.read ? '<span class="tag ok">Read</span>' : '<span class="tag warn">New</span>') + "</div>"
      + '<p class="txt">' + esc(x.body) + "</p>"
      + (x.qid || x.qtext ? '<blockquote><span class="kick">About question' + (x.qid ? " " + esc(x.qid) : "") + "</span>" + esc(x.qtext) + "</blockquote>" : "")
      + '<div class="sgacts"><button type="button" class="btn s g" data-read="' + x.id + '" data-to="' + (x.read ? 0 : 1) + '">Mark ' + (x.read ? "unread" : "read") + "</button>"
      + (asking ? '<span class="ask" role="alert">Delete this suggestion?</span><button type="button" class="btn s" data-yes="one">Yes, delete</button><button type="button" class="btn s g" data-no="1">Cancel</button>'
                : '<button type="button" class="btn s g" data-del1="' + x.id + '">Delete</button>')
      + "</div></div></article>";
  }

  function sgRender(focus) {
    const unread = sg.filter((x) => !x.read).length, base = sgBase(), vis = sgVisible();
    if (sgGuide && !sg.some((x) => x.guide === sgGuide)) sgGuide = "";
    sgSel = new Set([...sgSel].filter((id) => vis.some((x) => x.id === id)));
    const n = sgSel.size, asking = sgAsk === "bulk" && n > 0;
    if (sgAsk === "bulk" && !n) sgAsk = "";
    if (sgAsk.startsWith("one:") && !vis.some((x) => "one:" + x.id === sgAsk)) sgAsk = "";
    const fb = (k, label, c) => '<button type="button" class="btn s g" data-f="' + k + '" aria-pressed="' + (sgFilter === k) + '">' + label + " (" + c + ")</button>";
    const gs = [...new Set(sg.map((x) => x.guide))].sort();
    sgBox.innerHTML = '<div class="card"><span class="kick">Inbox</span><h2 id="sg-h" tabindex="-1">Suggestions<span class="cnt" id="sg-badge"' + (unread ? "" : " hidden") + ">" + unread + " new</span></h2>"
      + '<p class="mut small">Ideas and problem reports sent from the hub and the guides.</p>'
      + (sgErr ? '<p class="err" role="alert">' + esc(sgErr) + '</p><button type="button" class="btn s g" data-retry="1">Try again</button>'
        : '<div class="filters" role="group" aria-label="Show">' + fb("unread", "Unread", base.filter((x) => !x.read).length) + fb("all", "All", base.length) + fb("reports", "Reports", base.filter((x) => x.kind === "problem").length) + fb("read", "Read", base.filter((x) => x.read).length) + "</div>"
          + (gs.length > 1 ? '<label class="lab" for="sg-guide">Where from</label><select class="ain" id="sg-guide"><option value="">Everywhere</option>' + gs.map((g) => '<option value="' + esc(g) + '"' + (g === sgGuide ? " selected" : "") + ">" + esc(whereLabel(g)) + "</option>").join("") + "</select>" : "")
          + (vis.length ? '<div class="acts"><button type="button" class="btn s g" data-copy="1">&#128203; Copy for Claude</button></div>'
            + '<p class="mut small" id="sg-note" role="status" aria-live="polite">' + esc(sgNote) + "</p>"
            + (sgFall ? '<textarea id="sg-fall" class="ain" readonly rows="8" aria-label="Feedback text to copy">' + esc(sgFall) + "</textarea>" : "")
            + '<div class="bulk"><label class="chk"><input type="checkbox" id="sg-all"' + (n && n === vis.length ? " checked" : "") + "> <span>Select all visible</span></label>"
            + '<div class="acts"><button type="button" class="btn s g" data-bulk="read"' + (n ? "" : " disabled") + ">Mark read" + (n ? " (" + n + ")" : "") + '</button><button type="button" class="btn s g" data-bulk="unread"' + (n ? "" : " disabled") + ">Mark unread" + (n ? " (" + n + ")" : "") + "</button>"
            + (asking ? '<span class="ask" role="alert">Delete ' + n + (n === 1 ? " suggestion?" : " suggestions?") + '</span><button type="button" class="btn s" data-yes="bulk">Yes, delete ' + n + '</button><button type="button" class="btn s g" data-no="1">Cancel</button>'
                      : '<button type="button" class="btn s g" id="sg-bdel"' + (n ? "" : " disabled") + ">Delete selected" + (n ? " (" + n + ")" : "") + "</button>") + "</div></div>"
            + vis.map(sgItem).join("")
            : '<p class="mut">' + (sg.length ? "Nothing in this view." : "No suggestions yet.") + "</p>")) + "</div>";
    const all = sgBox.querySelector("#sg-all"); if (all) all.indeterminate = n > 0 && n < vis.length;
    const badge = $("#navcnt"); badge.textContent = unread; badge.hidden = !unread;
    renderOverview();
    if (focus !== undefined) { const el = (focus && sgBox.querySelector(focus)) || sgBox.querySelector("#sg-h"); if (el) el.focus(); }
  }

  async function sgLoad() {
    let rows;
    await loadGuides();
    try { rows = await CSQ.call("/rest/v1/rpc/suggestions_inbox", { method: "POST", body: { p_limit: 500 } }); }
    catch (e) { sgErr = missingHint(e, "the suggestion box"); sgSig = ""; sgRender(); return; }
    sgErr = "";
    const list = (Array.isArray(rows) ? rows : []).map(sgClean).filter(Boolean);
    const sig = JSON.stringify(list);
    if (sig === sgSig) return;
    sgSig = sig; sg = list; sgRender();
  }

  // PATCH/DELETE by id list (validated integers only); answers with the ids that really changed (RLS can hide rows without an error)
  async function sgChange(ids, method, body) {
    ids = sgIds(ids); let done = 0;
    for (let i = 0; i < ids.length; i += 100) {
      const part = ids.slice(i, i + 100);
      const r = await CSQ.call("/rest/v1/suggestions?id=in.(" + part.join(",") + ")&select=id", { method, headers: { Prefer: "return=representation" }, body });
      done += Array.isArray(r) ? r.length : 0;
    }
    return done;
  }
  async function sgAct(kind, ids, focus) {
    if (sgBusy || !ids.length) return; sgBusy = true;
    try {
      const done = kind === "delete" ? await sgChange(ids, "DELETE") : await sgChange(ids, "PATCH", { read: kind === "read" });
      if (done !== ids.length) toast(done ? "Only " + done + " of " + ids.length + " changed" : "Nothing changed. Are you signed in as the owner?");
      else toast(kind === "delete" ? (done === 1 ? "Suggestion deleted" : done + " suggestions deleted") : (done === 1 ? "Marked " + kind : done + " marked " + kind));
    } catch (e) { toast("That did not work: " + (e.message || "error")); }
    sgBusy = false; sgAsk = ""; sgSel = new Set(); sgSig = "";
    await sgLoad(); sgRender(focus);
  }

  sgBox.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "sg-guide") { sgGuide = t.value; sgSel = new Set(); sgAsk = ""; sgRender("#sg-guide"); }
    else if (t.id === "sg-all") { sgSel = t.checked ? new Set(sgVisible().map((x) => x.id)) : new Set(); sgAsk = ""; sgRender("#sg-all"); }
    else if (t.dataset && t.dataset.sel) { const id = +t.dataset.sel; t.checked ? sgSel.add(id) : sgSel.delete(id); if (sgAsk === "bulk") sgAsk = ""; sgRender('[data-sel="' + id + '"]'); }
  });
  sgBox.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button"); if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.f) { sgFilter = d.f; sgSel = new Set(); sgAsk = ""; sgRender('[data-f="' + d.f + '"]'); }
    else if (d.retry) { sgLoad(); }
    else if (d.copy) sgCopy();
    else if (d.read) sgAct(d.to === "1" ? "read" : "unread", [+d.read], '[data-read="' + (+d.read) + '"]');
    else if (d.bulk) sgAct(d.bulk, [...sgSel], '[data-bulk="' + d.bulk + '"]');
    else if (d.del1) { sgAsk = "one:" + (+d.del1); sgRender("[data-no]"); }
    else if (b.id === "sg-bdel") { sgAsk = "bulk"; sgRender("[data-no]"); }
    else if (d.no) { const was = sgAsk; sgAsk = ""; sgRender(was === "bulk" ? "#sg-bdel" : '[data-del1="' + was.slice(4) + '"]'); }
    else if (d.yes === "one") sgAct("delete", [+sgAsk.slice(4)], "");
    else if (d.yes === "bulk") sgAct("delete", [...sgSel], "");
  });

  /* ---------- quiz stats (public.qstats, owner-only; question text rebuilt from the guide's content file) ---------- */
  const qsBox = $("#qst");
  const contentCache = {};
  let qsToken = 0, qsShowAll = false, qsRows = [], qsMeta = null, qsNote = "";
  const CONTENT_BASE = "/storage/v1/object/authenticated/content/";
  async function guideContent(id) {
    if (contentCache[id]) return contentCache[id];
    let d;
    try { d = await CSQ.call(CONTENT_BASE + id + ".json"); }
    catch (e) { if (id === "cs379") d = await CSQ.call(CONTENT_BASE + "content.json"); else throw e; } // the live CS 379 site once stored content.json
    if (!d || typeof d !== "object" || !Array.isArray(d.STATIC) || !Array.isArray(d.G)) throw new Error("content file has an unexpected shape");
    return (contentCache[id] = d);
  }
  // keys follow shared/app.js: s<i> = STATIC[i] (chapter "12" rows are skipped there), ga<i>/gd<i> = glossary row i
  function describeQ(qid, data) {
    if (!data) return { text: "", sub: "" };
    const m = /^(s|ga|gd)(\d+)$/.exec(qid); if (!m) return { text: "", sub: "" };
    const i = +m[2];
    if (m[1] === "s") {
      const r = data.STATIC[i];
      if (!Array.isArray(r) || String(r[0]) === "12") return { text: "", sub: "" };
      const opts = Array.isArray(r[3]) ? r[3] : [];
      return { text: String(r[2] == null ? "" : r[2]), sub: opts[r[4]] != null ? "Answer: " + String(opts[r[4]]) : "" };
    }
    const g = data.G[i];
    return Array.isArray(g) ? { text: "Glossary: " + String(g[1] == null ? "" : g[1]), sub: "" } : { text: "", sub: "" };
  }
  const num = (v) => { v = Math.floor(+v); return Number.isFinite(v) && v >= 0 ? Math.min(v, 1e9) : 0; };

  function qsOptions() {
    const ids = Object.keys(guideNames); if (!ids.length) ids.push("cs379");
    return '<option value="">Choose a guide…</option>' + ids.map((g) => '<option value="' + esc(g) + '">' + esc(guideNames[g] || g) + "</option>").join("");
  }
  function qsShell() {
    qsBox.innerHTML = '<div class="card"><span class="kick">Statistics</span><h2 id="qs-h">Quiz stats</h2><p class="mut small">Anonymous right and wrong counts from finished quizzes and tests. Shows questions answered at least 3 times, most missed first.</p>'
      + '<label class="lab" for="qs-guide">Guide</label><select class="ain" id="qs-guide">' + qsOptions() + '</select><div id="qs-out" aria-live="polite"></div></div>';
    $("#qs-guide").onchange = (e) => { qsShowAll = false; qsLoad(e.target.value); };
  }
  function qsPaint(data) {
    const out = $("#qs-out"); if (!out) return;
    const shown = qsShowAll ? qsRows : qsRows.slice(0, 50);
    out.innerHTML = '<p class="small mut" style="margin-top:12px">' + qsMeta.total + " answers recorded over " + qsMeta.questions + " questions · " + qsRows.length + " answered at least 3 times." + (qsNote ? " " + esc(qsNote) : "") + ' <button type="button" class="lnk" id="qs-refresh" style="margin:0 0 0 6px;min-height:40px">Refresh</button></p>'
      + (qsRows.length ? '<ol class="qlist">' + shown.map((r) => {
        const q = describeQ(r.qid, data), pct = Math.round(100 * r.wrong / (r.right + r.wrong));
        return '<li class="qrow"><div class="qtop"><b class="pct">' + pct + '%</b><span class="mut small">missed · ' + r.wrong + " wrong of " + (r.right + r.wrong) + ' answers</span></div><div class="mbar" role="img" aria-label="' + pct + '% missed"><i style="width:' + pct + '%"></i></div>'
          + "<p>" + (q.text ? esc(q.text) : '<span class="mut">(question no longer in this guide)</span>') + '</p><p class="mut small">' + (q.sub ? esc(q.sub) + " · " : "") + '<span class="mono">' + esc(r.qid) + "</span></p></li>";
      }).join("") + "</ol>" + (qsRows.length > 50 && !qsShowAll ? '<button type="button" class="btn s g" id="qs-more" style="margin-top:10px">Show all ' + qsRows.length + "</button>" : "")
        : '<p class="mut">No question has been answered 3 times yet.</p>');
    $("#qs-refresh").onclick = () => { delete contentCache[$("#qs-guide").value]; qsLoad($("#qs-guide").value); };
    const more = $("#qs-more"); if (more) more.onclick = () => { qsShowAll = true; qsPaint(data); };
  }
  async function qsLoad(g) {
    const out = $("#qs-out"); if (!out) return;
    if (!GID.test(g)) { out.innerHTML = ""; return; }
    const mine = ++qsToken; out.innerHTML = '<p class="mut small" style="margin-top:12px">Loading…</p>';
    const [st, ct] = await Promise.allSettled([
      CSQ.call("/rest/v1/qstats?select=qid,right,wrong&guide=eq." + encodeURIComponent(g) + "&order=wrong.desc&limit=1000"), guideContent(g)]);
    if (mine !== qsToken) return;
    if (st.status === "rejected") { out.innerHTML = '<p class="err" role="alert" style="margin-top:12px">' + esc(missingHint(st.reason, "the quiz statistics")) + "</p>"; return; }
    const list = (Array.isArray(st.value) ? st.value : []).filter((r) => r && QID.test(String(r.qid))).map((r) => ({ qid: String(r.qid), right: num(r.right), wrong: num(r.wrong) }));
    qsMeta = { questions: list.length, total: list.reduce((a, r) => a + r.right + r.wrong, 0) };
    qsRows = list.filter((r) => r.right + r.wrong >= 3).sort((a, b) => b.wrong / (b.right + b.wrong) - a.wrong / (a.right + a.wrong) || (b.right + b.wrong) - (a.right + a.wrong) || (a.qid < b.qid ? -1 : 1));
    qsNote = ct.status === "rejected" ? "Could not load this guide's content, so only question IDs are shown." : "";
    qsPaint(ct.status === "fulfilled" ? ct.value : null);
  }

  /* ---------- email everyone about a guide (Overview card; built once, outside #ov so the 30 s refresh leaves it alone) ---------- */
  let gmList = [], gmBusy = false, gmShell = false;
  const gmFn = () => "/functions/v1/" + (CSQ.cfg.fnGuideMail || "guide-mail");
  function gmBuild() {
    const box = $("#gm"); if (!box || gmShell) return; gmShell = true;
    box.innerHTML = '<div class="card"><span class="kick">Announce</span><h2 id="gm-h">📣 Email everyone about a guide</h2>'
      + '<label class="lab" for="gm-guide">Guide</label><select class="ain" id="gm-guide"></select>'
      + '<div class="acts" style="margin-top:10px"><button type="button" class="btn s g" id="gm-prev">Preview</button><button type="button" class="btn s g" id="gm-test">Send a test to me</button><button type="button" class="btn s" id="gm-send" disabled>Send to … people</button></div>'
      + '<pre class="mut small" id="gm-out" hidden style="white-space:pre-wrap;margin:12px 0 0"></pre><div id="gm-conf"></div><p class="small" id="gm-st" role="status" aria-live="polite"></p></div>';
    $("#gm-guide").innerHTML = '<option value="">Choose a guide…</option>' + gmList.map((g) => '<option value="' + esc(g.id) + '">' + esc(g.name + " " + (g.test || "")) + "</option>").join("");
    $("#gm-guide").onchange = () => { gmCount = null; $("#gm-out").hidden = true; $("#gm-conf").innerHTML = ""; gmSay(""); gmBtns(); };
    $("#gm-prev").onclick = () => gmRun("preview"); $("#gm-test").onclick = () => gmRun("test"); $("#gm-send").onclick = () => gmAsk(false);
    gmBtns();
  }
  let gmCount = null;
  const gmSay = (t, bad) => { const e = $("#gm-st"); if (e) { e.textContent = t; e.className = "small" + (bad ? " err" : ""); } };
  function gmBtns() {
    const g = $("#gm-guide").value;
    $("#gm-prev").disabled = $("#gm-test").disabled = gmBusy || !g;
    $("#gm-send").disabled = gmBusy || !g || gmCount == null;
    $("#gm-send").textContent = "Send to " + (gmCount == null ? "…" : gmCount) + " people";
  }
  async function gmRun(mode, force) {
    const g = $("#gm-guide").value; if (!GID.test(g) || gmBusy) return;
    gmBusy = true; gmBtns(); gmSay(mode === "send" ? "Sending…" : "Working…");
    try {
      const body = { guide: g, mode }; if (force) body.force = true;
      const d = await CSQ.call(gmFn(), { method: "POST", body }) || {};
      $("#gm-conf").innerHTML = "";
      if (mode === "preview") {
        gmCount = num(d.count);
        const o = $("#gm-out"); o.hidden = false;
        o.textContent = "Will go to " + gmCount + " people\nSubject: " + String(d.subject || "") + "\n\n" + String(d.text || "") + (d.sent_at ? "\n\nAlready sent on " + new Date(d.sent_at).toLocaleDateString([], { year: "numeric", month: "long", day: "numeric" }) : "");
        gmSay(d.sent_at ? "Already sent on " + new Date(d.sent_at).toLocaleDateString() + "." : "Preview ready.");
      } else if (mode === "test") gmSay("Test email sent to you.");
      else { gmSay("Sent to " + num(d.sent) + " people" + (num(d.failed) ? ", " + num(d.failed) + " failed" : "") + "."); }
    } catch (e) {
      if (mode === "send" && e.status === 409) {
        const at = e.data && e.data.sent_at ? " on " + new Date(e.data.sent_at).toLocaleDateString() : "";
        gmSay("This guide was already announced" + at + ".", true);
        gmConfirm("Send again anyway? Everyone will get a second email about this guide.", "Send again anyway", () => gmRun("send", true));
      } else gmSay(e.message || "That did not work", true);
    }
    gmBusy = false; gmBtns();
  }
  function gmConfirm(text, yesLabel, fn) {
    const c = $("#gm-conf");
    c.innerHTML = '<div class="card" role="group" aria-label="Confirm" style="margin-top:12px"><p>' + esc(text) + '</p><div class="acts"><button type="button" class="btn s" id="gm-yes">' + esc(yesLabel) + '</button><button type="button" class="btn s g" id="gm-no">Cancel</button></div></div>';
    $("#gm-no").onclick = () => { c.innerHTML = ""; $("#gm-send").focus(); };
    $("#gm-yes").onclick = () => { c.innerHTML = ""; fn(); };
    $("#gm-no").focus();
  }
  function gmAsk() {
    const g = gmList.find((x) => x.id === $("#gm-guide").value); if (!g) return;
    gmConfirm("Email " + gmCount + " people about " + g.name + " " + (g.test || "") + "? This can't be undone.", "Send to " + gmCount + " people", () => gmRun("send"));
  }
  async function gmInit() {
    try { const r = await fetch(CSQ.root + "guides.json", { cache: "no-store" }); const l = r.ok ? await r.json() : []; gmList = Array.isArray(l) ? l.filter((g) => g && GID.test(String(g.id)) && typeof g.name === "string") : []; } catch (e) { gmList = []; }
    gmBuild();
  }

  CSQ.onReady = function () {
    $("#bar").hidden = false;
    $("#signout").onclick = CSQ.signOut;
    if (!CSQ.isOwner()) { $("#msg").innerHTML = '<div class="card"><h2>Owner only</h2><p class="mut">This page is only for the owner. <a href="./">Go to Study Quest</a>.</p></div>'; return; }
    let mem = ""; try { mem = localStorage.getItem(MEM) || ""; } catch (e) {}
    const k = focusId ? "requests" : fromHash() || (KEYS.includes(mem) ? mem : "overview"); // the emailed approval link always wins
    $("#tabs").hidden = false;
    if (focusId) show(k); else go(k);
    loadGuides().then(() => { qsShell(); load(); sgLoad(); }); gmInit();
    setInterval(() => { if (!document.hidden) { load(); sgLoad(); } }, 30000);
  };
  CSQ.start();
})();

/* Study Quest hub: lists the guides from guides.json with this device's saved progress. */
(function () {
  "use strict";
  // old score-transfer links point at the site root: send them to the CS 379 guide, hash intact
  if (/^#sync-/.test(location.hash)) { location.replace("./cs379-quest/" + location.hash); return; }

  const $ = (s) => document.querySelector(s);
  const PER = 150; // XP per level: same formula as the study app's lvl()
  const PREF = "hub_prefs";
  const root = document.documentElement;

  /* ---------- global preferences (sq_prefs, contract C1): animation classes on <html> as early as possible ---------- */
  function sqPrefs() {
    let o = null; try { o = JSON.parse(localStorage.getItem("sq_prefs")); } catch (e) { o = null; }
    o = o && typeof o === "object" && !Array.isArray(o) ? o : {};
    return { mute: o.mute === 1 || o.mute === true ? 1 : 0, anim: o.anim === "on" || o.anim === "off" ? o.anim : "auto", hubmus: o.hubmus === 0 || o.hubmus === false ? 0 : 1 };
  }
  function applyPrefs() {
    const p = sqPrefs();
    root.classList.toggle("sq-anim-on", p.anim === "on"); root.classList.toggle("sq-anim-off", p.anim === "off"); root.classList.toggle("sq-muted", p.mute === 1);
    const m = $("#hmus");
    if (m) {
      const playing = p.hubmus && !p.mute;
      m.textContent = playing ? "🎵" : "🔇"; m.classList.toggle("off", !playing); m.setAttribute("aria-pressed", String(!!p.hubmus));
      m.title = p.mute ? "Hub music (all sounds are muted in Settings)" : p.hubmus ? "Hub music is on" : "Hub music is off";
    }
  }
  applyPrefs();
  addEventListener("sq-prefs", applyPrefs);
  /* looping CSS animations step at 30 fps (as in the guides, app.js): the drifting background is slow at full rate without a GPU */
  if (document.getAnimations) {
    const t0 = new WeakMap(); let last = 0, next = 0, loops = []; // the looping ones are looked up twice a second, not every frame
    requestAnimationFrame(function tick(t) {
      requestAnimationFrame(tick); if (t - last < 31) return; last = Math.max(last + 1e3 / 30, t - 17);
      if (t >= next) { next = t + 500; loops = document.getAnimations().filter((a) => a.effect.getComputedTiming().iterations === Infinity); }
      for (const a of loops) {
        if (!a.effect.target.isConnected) continue;
        if (!t0.has(a)) { a.pause(); t0.set(a, t - (a.currentTime || 0)); }
        a.currentTime = t - t0.get(a);
      }
    });
  }
  addEventListener("storage", (e) => { if (e.key === "sq_prefs" || e.key === null) applyPrefs(); });

  /* ---------- theme ---------- */
  function readPrefs() { try { const o = JSON.parse(localStorage.getItem(PREF)); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
  function savedTheme(guides) {
    const p = readPrefs();
    if (p.theme === "light" || p.theme === "dark") return p.theme;
    if (p.theme === "auto") return null;
    for (const g of guides || []) { const s = readState(g); if (s && (s.theme === "light" || s.theme === "dark")) return s.theme; }
    return null; // follow the system setting
  }
  const dark = () => root.dataset.theme ? root.dataset.theme === "dark" : !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);

  /* ---------- contrast: nudge each accent so the stripe and bar reach 3:1 in the current theme ---------- */
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (c) => { const f = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  function fit(accent, isDark) {
    const bgs = CUR ? CUR.bgs : isDark ? [[42, 28, 19], [61, 42, 27]] : [[255, 250, 242], [236, 220, 195]];
    const to = isDark ? 255 : 0;
    // warm the guide colour slightly toward the theme accent (caramel for the default brown) so every card harmonizes, while keeping its hue
    const car = CUR ? CUR.car : isDark ? [224, 165, 96] : [181, 112, 47];
    let c = rgb(accent).map((v, i) => (v * 0.8 + car[i] * 0.2));
    for (let t = 0; t <= 20; t++) {
      const m = c.map((v) => v + (to - v) * (t * .05));
      if (bgs.every((b) => ratio(m, b) >= 3)) return hex(m);
    }
    return hex(c.map((v) => v + (to - v)));
  }
  function paint(scope) { (scope || document).querySelectorAll(".gcard,.fpanel").forEach((a) => a.style.setProperty("--g", fit(a.dataset.accent, dark()))); }

  /* ---------- color theme (mirrors the guides' PAL/accent in shared/app.js); the default brown is the CSS in index.html and sets nothing ---------- */
  const PAL = [["brown", "Brown (default)", null], ["cyber", "Cyber cyan", 190], ["blue", "Ocean blue", 218], ["violet", "Violet", 265], ["rose", "Neon pink", 325], ["red", "Crimson", 352], ["amber", "Amber", 36], ["green", "Emerald", 150]];
  const PROPS = ["--bg", "--bg2", "--card", "--cardA", "--tx", "--mut", "--ac", "--ac2", "--bt", "--bd", "--shadow", "--blob1", "--blob2", "--blob3", "--chip", "--carm", "--track"];
  let CUR = null; // {bgs, car} for the chosen color, null for the brown default
  function hsl2rgb(h, s, l) { s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0), f(8), f(4)].map((x) => x * 255); }
  const metaTC = () => document.querySelector('meta[name="theme-color"]');
  const META0 = metaTC() ? metaTC().getAttribute("content") : "#1c120c";
  function accId() { const a = readPrefs().acc; return PAL.some((x) => x[0] === a) ? a : "brown"; } // a corrupt value falls back to the default
  function applyAcc() {
    const st = root.style, p = PAL.find((x) => x[0] === accId()), m = metaTC();
    if (!p[2]) { CUR = null; PROPS.forEach((k) => st.removeProperty(k)); if (m) m.setAttribute("content", META0); return; }
    const h = p[2], h2 = (h + 28) % 360, d = dark();
    const v = d ? { "--bg": `hsl(${h} 45% 7%)`, "--bg2": `hsl(${h} 42% 10%)`, "--card": `hsl(${h} 40% 12%)`, "--cardA": `hsl(${h} 40% 12% / .94)`, "--tx": `hsl(${h} 40% 95%)`, "--mut": `hsl(${h} 22% 72%)`, "--ac": `hsl(${h} 85% 68%)`, "--ac2": `hsl(${h2} 85% 72%)`, "--bt": `hsl(${h} 60% 8%)`, "--bd": `hsl(${h} 35% 24%)`, "--shadow": "rgba(0,0,0,.4)", "--blob1": `hsl(${h} 70% 45% / .3)`, "--blob2": `hsl(${h2} 60% 35% / .36)`, "--blob3": `hsl(${h} 80% 60% / .12)`, "--chip": `hsl(${h} 85% 68% / .16)`, "--carm": `hsl(${h} 85% 68%)`, "--track": `hsl(${h} 30% 20%)` }
      : { "--bg": `hsl(${h} 45% 95%)`, "--bg2": `hsl(${h} 40% 90%)`, "--card": `hsl(${h} 60% 99%)`, "--cardA": `hsl(${h} 60% 99% / .94)`, "--tx": `hsl(${h} 50% 12%)`, "--mut": `hsl(${h} 20% 33%)`, "--ac": `hsl(${h} 80% 26%)`, "--ac2": `hsl(${h2} 75% ${p[0] === "amber" || p[0] === "green" ? 22 : 28}%)`, "--bt": `hsl(${h} 60% 99%)`, "--bd": `hsl(${h} 30% 84%)`, "--shadow": `hsl(${h} 50% 20% / .14)`, "--blob1": `hsl(${h} 75% 62% / .34)`, "--blob2": `hsl(${h2} 70% 78% / .5)`, "--blob3": `hsl(${h} 60% 50% / .2)`, "--chip": `hsl(${h} 80% 40% / .15)`, "--carm": `hsl(${h} 80% 34%)`, "--track": `hsl(${h} 35% 85%)` };
    for (const k in v) st.setProperty(k, v[k]);
    CUR = { bgs: d ? [hsl2rgb(h, 40, 12), hsl2rgb(h, 30, 20)] : [hsl2rgb(h, 60, 99), hsl2rgb(h, 35, 85)], car: hsl2rgb(h, 80, d ? 68 : 26) };
    if (m) m.setAttribute("content", d ? `hsl(${h} 45% 7%)` : `hsl(${h} 45% 95%)`);
  }
  function applyTheme(t) { if (t) root.dataset.theme = t; else delete root.dataset.theme; applyAcc(); paint(); }

  /* ---------- guides.json ---------- */
  const str = (v, max) => typeof v === "string" && v.length > 0 && v.length <= max;
  const keyOk = (v) => typeof v === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(v);
  const cnt = (v) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1e6 ? Math.floor(v) : 0);
  function clean(list) {
    if (!Array.isArray(list)) return [];
    const out = [], seen = new Set();
    for (const g of list.slice(0, 60)) {
      if (!g || typeof g !== "object") continue;
      if (typeof g.id !== "string" || !/^[a-z0-9-]{2,32}$/.test(g.id) || seen.has(g.id)) continue;
      if (typeof g.accent !== "string" || !/^#[0-9a-fA-F]{6}$/.test(g.accent)) continue;
      if (!str(g.name, 60) || !keyOk(g.storageKey)) continue;
      seen.add(g.id);
      out.push({
        id: g.id, folder: typeof g.folder === "string" && /^[a-z0-9-]{2,32}$/.test(g.folder) ? g.folder : g.id, name: g.name, accent: g.accent,
        test: str(g.test, 40) ? g.test : "",
        icon: str(g.icon, 16) ? g.icon : "📘",
        questions: cnt(g.questions), cards: cnt(g.cards),
        group: typeof g.group === "string" && /^[a-z0-9-]{2,32}$/.test(g.group) ? g.group : "", // class folder (optional)
        when: str(g.when, 40) ? g.when : "", // exam date and time shown on the card (optional)
        storageKey: g.storageKey,
        legacyKeys: Array.isArray(g.legacyKeys) ? g.legacyKeys.filter(keyOk).slice(0, 4) : []
      });
    }
    return out;
  }

  /* ---------- saved progress (untrusted input) ---------- */
  function readState(g) {
    for (const k of [g.storageKey].concat(g.legacyKeys)) {
      try {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const o = JSON.parse(raw);
        if (o && typeof o === "object" && !Array.isArray(o)) return o;
      } catch (e) {}
    }
    return null;
  }
  // progress saved to the account (CSQ.progress.list): {guide id: {ks, xp}}, validated like local state because it is untrusted
  let remote = {};
  function remoteOf(id) {
    const r = Object.prototype.hasOwnProperty.call(remote, id) ? remote[id] : null; if (!r) return null;
    const k = r.ks && typeof r.ks === "object" && !Array.isArray(r.ks) ? r.ks : null;
    let ks = null;
    if (k && Number.isInteger(k.d) && Number.isInteger(k.n) && k.n > 0 && k.n <= 1e5 && k.d >= 0) ks = { d: Math.min(k.d, k.n), n: k.n, t: Number.isFinite(+k.t) && +k.t > 0 && +k.t < 1e14 ? Math.floor(+k.t) : 0 };
    let xp = Math.floor(+r.xp); xp = Number.isFinite(xp) && xp >= 0 ? Math.min(xp, 1e7) : 0;
    return { ks, xp, qn: Number.isInteger(r.qn) && r.qn >= 0 ? r.qn : 0 };
  }
  function progress(g) {
    const s = readState(g), r = remoteOf(g.id);
    if (!s && !r) return null;
    let xp = s ? Math.floor(+s.xp) : 0; xp = Number.isFinite(xp) && xp >= 0 ? Math.min(xp, 1e7) : 0;
    const kn = s && s.known && typeof s.known === "object" && !Array.isArray(s.known) ? Object.keys(s.known).length : 0;
    const pct = g.cards > 0 ? Math.min(100, Math.round(100 * kn / g.cards)) : 0;
    // Knowledge studied (contract C2): S.ks = {d, n, t}; missing when the guide has not been opened since the update
    const k = s && s.ks && typeof s.ks === "object" && !Array.isArray(s.ks) ? s.ks : null;
    let ks = null;
    if (k && Number.isInteger(k.d) && Number.isInteger(k.n) && k.n > 0 && k.n <= 1e5 && k.d >= 0) ks = { d: Math.min(k.d, k.n), n: k.n, t: Number.isFinite(+k.t) && +k.t > 0 ? +k.t : 0 };
    // the account's copy wins when it is newer, so a fresh device shows real numbers
    if (r) { if (r.ks && (!ks || r.ks.t > ks.t)) ks = r.ks; xp = Math.max(xp, r.xp); }
    if (ks) ks = { d: ks.d, n: ks.n, pct: Math.min(100, Math.round(100 * ks.d / ks.n)) };
    return { xp, level: Math.floor(xp / PER) + 1, known: kn, pct, ks };
  }

  /* ---------- daily streak: consecutive local days ending today or yesterday, in the union of every guide's S.dd ---------- */
  const dstr = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  function streakOf(dates, now) {
    const set = new Set();
    for (const v of dates) if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)) set.add(v);
    const d = new Date((now || new Date()).getFullYear(), (now || new Date()).getMonth(), (now || new Date()).getDate());
    const today = set.has(dstr(d));
    if (!today) d.setDate(d.getDate() - 1);
    let n = 0;
    while (set.has(dstr(d)) && n < 400) { n++; d.setDate(d.getDate() - 1); }
    return { n, today };
  }
  function allDates(list) {
    const out = [];
    for (const g of list) { const st = readState(g); if (st && Array.isArray(st.dd)) out.push(...st.dd.slice(-120)); }
    return out;
  }
  function paintStreak() {
    const box = $("#streak"); if (!box) return;
    const r = streakOf(allDates(guides));
    box.textContent = "";
    const fire = el("span", "fire", "🔥"); fire.setAttribute("aria-hidden", "true");
    box.append(fire, r.n > 0 ? r.n + "-day streak" + (r.today ? "" : ". Study today to keep your streak") : "Study today to start a streak");
    box.hidden = false;
  }

  /* ---------- rendering (DOM nodes + textContent: nothing is parsed as HTML) ---------- */
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  const fmt = (n) => n.toLocaleString("en-US");

  /* ---------- exam countdown and daily plan (guides with a "when" date) ---------- */
  const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  // "Mon Dec 14, 3:00 PM" -> local Date; the year is the one closest to now (guides.json dates carry none)
  function examAt(when) {
    const m = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:,?\s+(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\b)?/i.exec(String(when || ""));
    if (!m) return null;
    const now = new Date(); let best = null;
    for (const y of [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1]) {
      const h = m[3] ? (+m[3] % 12) + (/p/i.test(m[5]) ? 12 : 0) : 12, d = new Date(y, MON[m[1].toLowerCase()], +m[2], h, m[4] ? +m[4] : 0);
      if (d.getDate() === +m[2] && (!best || Math.abs(d - now) < Math.abs(best - now))) best = d;
    }
    return best;
  }
  function plan(g) {
    const at = examAt(g.when); if (!at || !(g.questions > 0)) return null;
    const s = readState(g), r = remoteOf(g.id), now = new Date();
    const qn = s && s.qr && typeof s.qr === "object" && !Array.isArray(s.qr) ? Object.keys(s.qr).length : 0;
    const seen = Math.min(g.questions, Math.max(qn, r ? r.qn : 0));
    const dn = s && s.dn && s.dn.d === dstr(now) ? Math.min(Math.max(0, Math.floor(+s.dn.n) || 0), seen) : 0;
    const mid = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
    const days = Math.round((mid(at) - mid(now)) / 864e5), left = g.questions - seen;
    // study days are today up to the day before the exam; the goal is fixed for the day (today's new questions count toward it)
    const goal = days > 0 ? Math.ceil((left + dn) / days) : 0;
    return { at, days, over: at < now, seen, total: g.questions, pct: Math.min(100, Math.round(100 * seen / g.questions)), dn, goal, left };
  }
  function planBlock(box, g, pl, label) {
    const kl = el("div", "gklab"); kl.append(el("span", "", label), el("span", "", pl.pct + "%")); box.appendChild(kl);
    const bar = el("div", "bar"), fill = el("i"); bar.setAttribute("role", "progressbar"); bar.setAttribute("aria-label", g.name + " " + (g.test || "") + " questions seen");
    bar.setAttribute("aria-valuemin", "0"); bar.setAttribute("aria-valuemax", "100"); bar.setAttribute("aria-valuenow", String(pl.pct));
    fill.style.width = pl.pct + "%"; bar.appendChild(fill); box.appendChild(bar);
    const pr = el("div", "gprog gplan"), t = pl.at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    pr.appendChild(el("span", "", fmt(pl.seen) + " of " + fmt(pl.total) + " seen"));
    let msg;
    if (pl.over) msg = "Exam done";
    else if (pl.days <= 0) msg = "⏳ Exam today, " + t + ". Good luck!";
    else if (!pl.left) msg = "⏳ " + (pl.days === 1 ? "Tomorrow" : pl.days + " days left") + " · all seen, review missed ones";
    else msg = "⏳ " + (pl.days === 1 ? "Exam tomorrow" : pl.days + " days left") + " · " + (pl.dn >= pl.goal ? "✓ today's " + fmt(pl.goal) + " done" : fmt(pl.dn) + " of " + fmt(pl.goal) + " new today");
    pr.appendChild(el("span", "gplanmsg", msg)); box.appendChild(pr);
  }

  function card(g, done) {
    const li = el("li"), a = el("a", "gcard");
    a.href = "./" + g.folder + "/"; a.dataset.accent = g.accent;
    const head = el("div", "ghead"), ico = el("span", "gico", g.icon); ico.setAttribute("aria-hidden", "true");
    const t = el("div"); t.appendChild(el("h2", "", g.name));
    if (g.test) t.appendChild(el("div", "gtest", g.test));
    if (done) t.appendChild(el("div", "gfinchip", "✓ Finished"));
    head.append(ico, t); a.appendChild(head);
    if (g.when) a.appendChild(el("div", "gwhen", "📅 " + g.when));

    const p = progress(g), st = el("div", "gstats");
    if (g.questions) { const d = el("span"); d.append(el("b", "", fmt(g.questions)), " questions"); st.appendChild(d); }
    if (p) {
      const l = el("span"); l.append("Level ", el("b", "", String(p.level))); st.appendChild(l);
      const x = el("span"); x.append(el("b", "", fmt(p.xp)), " XP"); st.appendChild(x);
    } else st.appendChild(el("span", "mut", "Not started"));
    a.appendChild(st);

    const pl = plan(g);
    if (pl) { planBlock(a, g, pl, "Questions seen"); a.appendChild(el("div", "gcta", p ? "Continue →" : "Start →")); li.appendChild(a); return li; }
    const ks = p && p.ks, pct = p ? (ks ? ks.pct : p.pct) : 0, bar = el("div", "bar"), fill = el("i");
    const kl = el("div", "gklab"); kl.append(el("span", "", "Knowledge studied"), el("span", "", pct + "%")); a.appendChild(kl);
    bar.setAttribute("role", "progressbar"); bar.setAttribute("aria-label", g.name + " knowledge studied");
    bar.setAttribute("aria-valuemin", "0"); bar.setAttribute("aria-valuemax", "100"); bar.setAttribute("aria-valuenow", String(pct));
    fill.style.width = pct + "%"; bar.appendChild(fill); a.appendChild(bar);
    a.appendChild(el("div", "gprog", ""));
    const pr = a.lastChild; pr.append(el("span", "", !p ? "No progress yet" : ks ? ks.d + " of " + ks.n + " topics" : p.known + " of " + g.cards + " cards known"));
    if (p && !ks) pr.append(el("span", "", "open the guide to update"));
    a.appendChild(el("div", "gcta", p ? "Continue →" : "Start →"));
    li.appendChild(a); return li;
  }

  function showEmpty(box, msg) {
    box.textContent = "";
    const d = el("div", "empty"); d.append(el("h2", "", "No guides to show"), el("p", "mut", msg));
    const b = el("button", "btn", "Try again"); b.type = "button"; b.onclick = load; d.appendChild(b);
    box.appendChild(d);
  }

  let guides = [];
  const fetchGuides = () => fetch("guides.json", { cache: "no-store" }).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
  let guidesP = fetchGuides(); // starts now, in parallel with the sign-in check; a retry fetches again
  guidesP.catch(() => {}); // a failure is reported by load(), not as an unhandled rejection
  async function load() {
    const box = $("#guides");
    let list;
    try {
      const p = guidesP || fetchGuides(); guidesP = null;
      list = clean(await p);
    } catch (e) { return showEmpty(box, "The guide list could not be loaded. Check your connection and try again."); }
    if (!list.length) return showEmpty(box, "There are no study guides here yet.");
    guides = list;
    applyTheme(savedTheme(guides));
    draw();
    syncRemote();
  }
  /* ---------- class folders: guides that share guides.json "group" show as one folder card that opens in place (never reopened on return) ----------
     ---------- arrange: the player's own card order and a "Finished" section (hub_prefs.lay = {o: [unit ids in order], f: [finished unit ids]}, this device only) ---------- */
  const idOk = (v) => typeof v === "string" && /^[a-z0-9-]{2,32}$/.test(v);
  const ids = (a) => Array.isArray(a) ? [...new Set(a.filter(idOk))].slice(0, 60) : [];
  let arranging = false;
  // a unit is one hub card: a single guide, or a folder for a group with 2+ guides (members in guides.json order)
  function units() {
    const n = {}, out = [], fold = {};
    guides.forEach((g) => { if (g.group) n[g.group] = (n[g.group] || 0) + 1; });
    guides.forEach((g) => {
      if (!(g.group && n[g.group] > 1)) return out.push({ id: g.id, name: g.name, g });
      const id = "f-" + g.group;
      if (!fold[id]) { fold[id] = { id, group: g.group, name: g.name, icon: g.icon, accent: g.accent, members: [] }; out.push(fold[id]); }
      fold[id].members.push(g);
    });
    return out;
  }
  function layout(U) {
    const l = readPrefs().lay, to = {}; // a saved guide id that is now inside a folder counts as that folder
    U.forEach((u) => { to[u.id] = u.id; (u.members || []).forEach((g) => { to[g.id] = u.id; }); });
    const conv = (a) => [...new Set(ids(a).map((i) => to[i]).filter(Boolean))], o = conv(l && l.o), all = U.map((u) => u.id);
    const mem = new Set(); U.forEach((u) => (u.members || []).forEach((g) => mem.add(g.id)));
    // f holds finished cards (guides or whole folders) and finished guides inside a folder (their own ids)
    return { o: o.concat(all.filter((i) => !o.includes(i))), f: ids(l && l.f).filter((i) => all.includes(i) || mem.has(i)) }; // a new guide joins at the end
  }
  function saveLayout(l) { try { localStorage.setItem(PREF, JSON.stringify(Object.assign(readPrefs(), { lay: { o: l.o, f: l.f } }))); } catch (e) {} }
  function act(id, what) {
    const l = layout(units()), done = l.f.includes(id), same = l.o.filter((i) => l.f.includes(i) === done), k = same.indexOf(id);
    if (what === "up" || what === "down") {
      const other = same[what === "up" ? k - 1 : k + 1]; if (!other) return;
      const a = l.o.indexOf(id), b = l.o.indexOf(other); l.o[a] = other; l.o[b] = id;
    } else if (what === "done") { if (done) l.f = l.f.filter((i) => i !== id); else l.f.push(id); }
    saveLayout(l); draw();
    // keep the keyboard where it was: the same button on the moved card, or its neighbour if that one is now disabled
    const bs = [...document.querySelectorAll('.gctl[data-id="' + id + '"] button')];
    const t = bs.find((b) => b.dataset.act === what && !b.disabled) || bs.find((b) => !b.disabled); if (t) t.focus();
  }
  function controls(g, i, n, done) {
    const box = el("div", "gctl"); box.dataset.id = g.id;
    // the accessible name starts with the visible words (WCAG 2.5.3) and adds which guide it is
    const b = (what, sym, text, off) => { const x = el("button"), s = el("span", "", sym + " "); s.setAttribute("aria-hidden", "true"); x.append(s, text); x.type = "button"; x.dataset.act = what; x.setAttribute("aria-label", text + ": " + g.name); x.disabled = !!off; x.onclick = () => act(g.id, what); box.appendChild(x); };
    b("up", "↑", "Up", i === 0); b("down", "↓", "Down", i === n - 1);
    b("done", done ? "↩" : "✓", done ? "Back to my guides" : "Mark finished");
    return box;
  }
  function folderCard(u, done) {
    const isOpen = openG === u.group, li = el("li", "gfold"), c = el("div", "gcard gfcard"), pid = "fold-" + u.group;
    c.dataset.accent = u.accent;
    const head = el("div", "ghead"), ico = el("span", "gico", u.icon); ico.setAttribute("aria-hidden", "true");
    const t = el("div"), h = el("h2"), b = el("button", "gfbtn", u.name);
    b.type = "button"; b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", String(isOpen)); b.setAttribute("aria-controls", pid);
    h.appendChild(b); t.appendChild(h);
    const fin = layout(units()).f;
    t.appendChild(el("div", "gtest", u.members.length + " guides: " + u.members.map((g) => (g.test || g.name) + (fin.includes(g.id) ? " ✓" : "")).join(", ")));
    if (done) t.appendChild(el("div", "gfinchip", "✓ Finished"));
    head.append(ico, t); c.appendChild(head);
    const nx = u.members.find((g) => g.when);
    // the date chip starts the bottom block (margin-top:auto), so folder cards line up even when a long name wraps
    if (nx) c.appendChild(el("div", "gwhen gfwhen", "📅 " + (nx.test ? nx.test + ": " : "") + nx.when));
    const pl = nx && plan(nx), g0 = nx || u.members[0];
    if (pl) planBlock(c, nx, pl, "Questions seen");
    else { // no exam date: the first guide's own progress, labelled with its test
      const p = progress(g0), pct = p ? (p.ks ? p.ks.pct : p.pct) : 0;
      const kl = el("div", "gklab gfkl"); kl.append(el("span", "", (g0.test ? g0.test + ": " : "") + "knowledge studied"), el("span", "", pct + "%")); c.appendChild(kl);
      const bar = el("div", "bar"), fill = el("i"); bar.setAttribute("role", "progressbar"); bar.setAttribute("aria-label", u.name + " " + (g0.test || "") + " knowledge studied");
      bar.setAttribute("aria-valuemin", "0"); bar.setAttribute("aria-valuemax", "100"); bar.setAttribute("aria-valuenow", String(pct));
      fill.style.width = pct + "%"; bar.appendChild(fill); c.appendChild(bar);
    }
    const cta = el("div", "gcta gfcta"); cta.append("Open folder ", el("span", "gfarr", "→")); c.appendChild(cta);
    li.appendChild(c);
    b.onclick = () => openFolder(u.group);
    return li;
  }
  /* the open folder: a pop-up panel (bottom sheet on phones) over the hub, so the grid never jumps; one at a time, built outside #guides */
  let openG = null, lastU = [];
  // the hub always comes back with folders closed, also from the back button (bfcache keeps the open panel)
  addEventListener("pageshow", (e) => { if (e.persisted && openG) { const fb = document.querySelector('.gfbtn[aria-controls="fold-' + openG + '"]'); openG = null; const w = $("#fwrap"); if (w) w.remove(); document.documentElement.classList.remove("fopen"); if (fb) fb.setAttribute("aria-expanded", "false"); } });
  let justDone = null;
  function markDone(id) {
    const l = layout(units()); l.f = l.f.includes(id) ? l.f.filter((x) => x !== id) : l.f.concat(id);
    saveLayout(l); justDone = id; draw();
    const b = document.querySelector('.fptog[data-id="' + id + '"]'); if (b) b.focus({ preventScroll: true });
  }
  function openFolder(grp) { if ($("#fwrap")) return; openG = grp; syncPanel(lastU, true); paint($("#fwrap")); }
  function closeFolder() {
    const w = $("#fwrap"), grp = openG; if (!w || w.classList.contains("out")) return;
    openG = null;
    const done = () => { if (!w.isConnected) return; w.remove(); document.documentElement.classList.remove("fopen"); const x = document.querySelector('.gfbtn[aria-controls="fold-' + grp + '"]'); if (x) { x.setAttribute("aria-expanded", "false"); x.focus(); } };
    w.classList.add("out"); w.querySelector(".fpanel").addEventListener("animationend", done, { once: true }); setTimeout(done, 320);
  }
  function syncPanel(U, animate) {
    lastU = U;
    const u = openG && U.find((x) => x.group === openG); let w = $("#fwrap");
    if (!u) { openG = null; if (w) { w.remove(); document.documentElement.classList.remove("fopen"); } return; }
    const fresh = !w;
    if (fresh) {
      w = el("div", "fwrap" + (animate ? "" : " still")); w.id = "fwrap";
      const bk = el("div", "fbk"); bk.onclick = closeFolder;
      const p = el("section", "fpanel"); p.id = "fold-" + u.group; p.dataset.accent = u.accent; p.setAttribute("role", "dialog"); p.setAttribute("aria-modal", "true"); p.setAttribute("aria-labelledby", "fp-t");
      const hd = el("div", "fphead"), ico = el("span", "gico", u.icon); ico.setAttribute("aria-hidden", "true");
      const tt = el("div", "fptt"), h = el("h2", "", u.name); h.id = "fp-t"; h.tabIndex = -1;
      tt.append(h, el("p", "mut fpsub", u.members.length + " guides · pick one to study"));
      const x = el("button", "fpx"); x.type = "button"; x.setAttribute("aria-label", "Close folder"); x.textContent = "✕"; x.onclick = closeFolder;
      hd.append(ico, tt, x); p.appendChild(hd);
      w.append(bk, p); document.body.appendChild(w);
      document.documentElement.classList.add("fopen");
      w.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { e.preventDefault(); closeFolder(); return; }
        if (e.key !== "Tab") return; // keep the keyboard inside the panel while it is open
        const f = [...p.querySelectorAll("a[href],button:not([disabled])")]; if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      });
    }
    const p = w.querySelector(".fpanel"), old = p.querySelector(".fplist"), ul = el("ul", "glist fplist" + (old ? " noanim" : "")), fin = layout(U).f;
    // not finished first, then finished (dashed, with the chip); each card has its own finished toggle
    u.members.filter((g) => !fin.includes(g.id)).concat(u.members.filter((g) => fin.includes(g.id))).forEach((g) => {
      const d = fin.includes(g.id), li = card(g, d), tb = el("button", "btn2 fptog"), sy = el("span", "", d ? "↩ " : "✓ ");
      sy.setAttribute("aria-hidden", "true"); tb.append(sy, d ? "Not finished" : "Mark finished");
      tb.type = "button"; tb.dataset.id = g.id; tb.setAttribute("aria-label", (d ? "Not finished: " : "Mark finished: ") + g.name + " " + (g.test || ""));
      tb.onclick = () => markDone(g.id);
      if (d) li.classList.add("fpfin"); if (g.id === justDone) li.classList.add("fpjust");
      li.appendChild(tb); ul.appendChild(li);
    });
    justDone = null;
    if (old) old.replaceWith(ul); else p.appendChild(ul);
    const fb = document.querySelector('.gfbtn[aria-controls="fold-' + u.group + '"]'); if (fb) fb.setAttribute("aria-expanded", "true");
    if (fresh) { const a = ul.querySelector("a"); if (a) a.focus({ preventScroll: true }); }
  }
  function draw() {
    const box = $("#guides"), U = units(), l = layout(U), by = {}; U.forEach((u) => { by[u.id] = u; });
    const mine = l.o.filter((i) => !l.f.includes(i)).map((i) => by[i]), fin = l.o.filter((i) => l.f.includes(i)).map((i) => by[i]);
    const bar = el("div", "harr"), ab = el("button", "btn2", arranging ? "✓ Done arranging" : "✎ Arrange guides");
    ab.type = "button"; ab.id = "arrbtn"; ab.setAttribute("aria-pressed", String(arranging));
    ab.onclick = () => { arranging = !arranging; draw(); const x = $("#arrbtn"); if (x) x.focus(); };
    bar.appendChild(ab);
    if (arranging) bar.appendChild(el("p", "mut harrtip", "Move guides up or down, or mark one finished when its test is done. Finished guides stay below, still one tap away."));
    const list = (arr, done) => { const ul = el("ul", "glist" + (done ? " gdone" : "")); arr.forEach((u, i) => { const li = u.members ? folderCard(u, done) : card(u.g, done); if (arranging) li.appendChild(controls(u, i, arr.length, done)); ul.appendChild(li); }); return ul; };
    box.textContent = ""; box.appendChild(bar);
    box.appendChild(mine.length ? list(mine, false) : el("p", "mut", "Every guide is marked finished. Tap Arrange guides to bring one back up here."));
    if (fin.length) {
      const h = el("h2", "gsec", "✓ Finished and test taken"); h.id = "finh";
      const sec = el("section", "gfin"); sec.setAttribute("aria-labelledby", "finh"); sec.append(h, list(fin, true)); box.appendChild(sec);
    }
    syncPanel(U, false); paint(); paintStreak();
  }
  // study progress saved to the account: fetch it once and redraw the cards when something came back
  function syncRemote() {
    const P = window.CSQ && window.CSQ.progress; if (!P || !P.list) return;
    P.list().then((rows) => {
      if (!Array.isArray(rows) || !rows.length) return;
      const m = {};
      rows.slice(0, 100).forEach((x) => { if (x && typeof x.guide === "string" && /^[a-z0-9-]{2,32}$/.test(x.guide) && x.data && typeof x.data === "object") m[x.guide] = { ks: x.data.ks, xp: x.data.xp, qn: x.data.qr && typeof x.data.qr === "object" && !Array.isArray(x.data.qr) ? Math.min(Object.keys(x.data.qr).length, 1e5) : 0 }; });
      remote = m; if (guides.length) draw();
    }).catch(() => {});
  }

  /* ---------- updates bell ---------- */
  function bell() {
    const S = window.SQ_SHELL, a = $("#bell"), d = $("#bdot"); if (!S || !a || !d) return;
    S.checkUpdates("updates.json").then((r) => {
      d.hidden = r.unseen === 0; d.classList.toggle("guide", r.guide); d.textContent = r.guide ? "NEW" : "";
      a.setAttribute("aria-label", r.unseen ? (r.guide ? "Updates: a new guide was added" : "Updates: " + r.unseen + " new") : "Updates");
    });
  }

  /* ---------- settings dialog ---------- */
  function openSettings() {
    const S = window.SQ_SHELL; if (!S) return;
    const m = S.modal({ title: "Settings" });
    S.settings(m.dlg, { guides: () => guides });
    const first = m.dlg.querySelector("button.sq-r"); if (first) first.focus();
  }

  function footer() {
    const f = $("#foot"); f.textContent = ""; f.hidden = false;
    const mk = (href, txt) => { const a = el("a", "", txt); a.href = href; return a; };
    if (window.CSQ.isOwner()) f.appendChild(mk("admin.html", "Admin"));
    f.append(mk("privacy.html", "Privacy"), mk("terms.html", "Terms"));
    if (window.SQ_SHELL) { const st = el("button", "", "Settings"); st.type = "button"; st.id = "sett"; st.setAttribute("aria-haspopup", "dialog"); st.onclick = openSettings; f.appendChild(st); }
    const b = el("button", "", "Sign out"); b.type = "button"; b.onclick = window.CSQ.signOut; f.appendChild(b);
    f.appendChild(el("span", "cp", "© 2026 Logan MacManus. All rights reserved."));
  }

  /* ---------- start ---------- */
  applyTheme(savedTheme([{ storageKey: "cs379q3", legacyKeys: ["cs379q"] }])); // avoids a flash before guides.json arrives
  $("#thm").onclick = () => {
    const next = dark() ? "light" : "dark";
    try { localStorage.setItem(PREF, JSON.stringify(Object.assign(readPrefs(), { theme: next }))); } catch (e) {}
    applyTheme(next);
  };
  /* Theme / Colors pop-up (same idea as the guides' #palpop) */
  function savePref(o) { try { localStorage.setItem(PREF, JSON.stringify(Object.assign(readPrefs(), o))); } catch (e) {} }
  const modeNow = () => { const t = readPrefs().theme; return t === "light" || t === "dark" ? t : "auto"; };
  function openPal() {
    const b = $("#pal"); let p = $("#palpop");
    if (p) { closePal(); return; }
    p = document.createElement("div"); p.id = "palpop"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Theme and colors");
    const mk = (cls, txt, label) => { const x = document.createElement("button"); x.type = "button"; x.className = cls; if (txt) x.textContent = txt; if (label) x.setAttribute("aria-label", label); return x; };
    const h3 = (t) => { const x = document.createElement("h3"); x.textContent = t; return x; };
    const md = document.createElement("div"); md.className = "pmode";
    [["auto", "Auto"], ["light", "Light"], ["dark", "Dark"]].forEach((m) => { const x = mk("pm", m[1]); x.dataset.m = m[0]; md.appendChild(x); });
    const sw = document.createElement("div"); sw.className = "sw";
    PAL.forEach((c) => { const x = mk("psw", "", c[1]); x.dataset.a = c[0]; x.title = c[1]; x.style.background = c[2] ? `linear-gradient(135deg,hsl(${c[2]} 85% 55%),hsl(${(c[2] + 28) % 360} 85% 62%))` : "linear-gradient(135deg,#8a4c1c,#e8ae6a)"; sw.appendChild(x); });
    const rs = mk("prst", "Reset to default");
    p.append(h3("MODE"), md, h3("COLOR THEME"), sw, rs);
    const sync = () => { p.querySelectorAll(".pm").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.m === modeNow()))); p.querySelectorAll(".psw").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.a === accId()))); };
    sync();
    p.onclick = (e) => {
      const x = e.target.closest("button"); if (!x) return;
      if (x.classList.contains("pm")) { savePref({ theme: x.dataset.m }); applyTheme(x.dataset.m === "auto" ? null : x.dataset.m); }
      else if (x.classList.contains("psw")) { savePref({ acc: x.dataset.a }); applyAcc(); paint(); }
      else if (x === rs) { savePref({ theme: "auto", acc: "brown" }); applyTheme(null); }
      sync();
    };
    document.body.appendChild(p); b.setAttribute("aria-expanded", "true");
    const r = b.getBoundingClientRect(), pw = p.offsetWidth, vw = root.clientWidth;
    p.style.top = (r.bottom + 8) + "px"; p.style.left = Math.max(16, Math.min(vw - pw - 16, r.right - pw)) + "px";
    p.querySelector(".pm[aria-pressed=true]").focus();
    setTimeout(() => document.addEventListener("pointerdown", outPal), 0);
    document.addEventListener("keydown", keyPal);
  }
  function closePal(back) {
    const p = $("#palpop"); if (p) p.remove(); const b = $("#pal"); b.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", outPal); document.removeEventListener("keydown", keyPal); if (back) b.focus();
  }
  const outPal = (e) => { const p = $("#palpop"); if (p && !p.contains(e.target) && !$("#pal").contains(e.target)) closePal(); };
  const keyPal = (e) => { if (e.key === "Escape") closePal(true); };
  $("#pal").onclick = openPal;
  if (window.matchMedia) { const mq = matchMedia("(prefers-color-scheme: dark)"); const h = () => { applyAcc(); paint(); }; mq.addEventListener ? mq.addEventListener("change", h) : mq.addListener && mq.addListener(h); }

  const CSQ = window.CSQ;
  if (!CSQ) { $("#guides").textContent = "Sign-in failed to load."; $("#main").hidden = false; return; }
  const hm = $("#hmus");
  if (hm) hm.onclick = () => { if (window.SQ_SHELL) window.SQ_SHELL.setPrefs({ hubmus: sqPrefs().hubmus ? 0 : 1 }); };
  CSQ.onReady = function () {
    $("#main").hidden = false; footer(); load(); bell();
    if (window.SQ_SUGGEST) window.SQ_SUGGEST.enable();
    if (window.SQ_HUBMUS) window.SQ_HUBMUS.arm();
  };
  CSQ.start();
})();

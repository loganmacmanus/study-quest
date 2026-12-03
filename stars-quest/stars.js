/* SC 141 Star Quiz: after sign-in and approval, load the private object list (content/stars.json) and start the sky (sky.js). */
(function () {
  "use strict";
  const CSQ = window.CSQ; if (!CSQ) return;
  // each row is ["c", id, name, kind, [[RA h, Dec °], …], hint, extra?] or ["s", id, name, RA, Dec, colour, size, hint, extra?]
  const pt = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
  const str = (s) => typeof s === "string" && s.length > 0 && s.length < 400 && !/[<>&]/.test(s); // sky.js puts names and hints into HTML as they are
  const hex = (c) => typeof c === "string" && /^#[0-9a-fA-F]{3,6}$/.test(c);
  const obj = (x) => x === undefined || (x && typeof x === "object" && !Array.isArray(x) && (x.col === undefined || (Array.isArray(x.col) && x.col.every(hex))));
  const row = (r) => Array.isArray(r) && (r[0] === "c"
    ? str(r[1]) && str(r[2]) && str(r[3]) && Array.isArray(r[4]) && r[4].length > 0 && r[4].every(pt) && str(r[5]) && obj(r[6])
    : r[0] === "s" && str(r[1]) && str(r[2]) && Number.isFinite(r[3]) && Number.isFinite(r[4]) && hex(r[5]) && Number.isFinite(r[6]) && str(r[7]) && obj(r[8]));
  function show(title, msg) {
    const a = document.getElementById("auth"); a.hidden = false;
    a.innerHTML = '<div class="authcard"><h2>' + CSQ.esc(title) + '</h2><p class="mut">' + CSQ.esc(msg) + '</p><a class="lnk" href="../">Back to the hub</a></div>';
  }
  CSQ.onReady = async function () {
    let data = null;
    try { data = await CSQ.call("/storage/v1/object/authenticated/content/stars.json"); } catch (e) { data = null; }
    if (!data) return show("Star list missing", 'The file content/stars.json has not been uploaded to the private "content" bucket yet.');
    if (!Array.isArray(data.O) || !data.O.length || !data.O.every(row)) return show("Star list damaged", "content/stars.json is not in the expected format. Rebuild it with tools/import-star-quiz.js.");
    window.STARS_O = data.O;
    document.getElementById("appbar").hidden = false; document.getElementById("app").hidden = false;
    const s = document.createElement("script"); s.src = "sky.js?v=3"; document.body.appendChild(s);
    board(data.O.filter((r) => !(r[r.length - 1] && r[r.length - 1].nq)).length);
  };
  CSQ.start();

  /* ---------- callsign, XP and leaderboard (same scores table as the guides, guide id "stars") ----------
     XP: 10 per right answer. Best: best Teacher round of 10+ questions (%), bq: best Practice round of 10+.
     Saved on this device under stars_q (the hub card reads xp and ks) and to the board once there is a callsign. */
  const KEY = "stars_q", PER = 150, MIN_ROUND = 10;
  const BAD = ["ASS", "SEX", "FUK", "FUC", "DIK", "TIT", "CUM", "KKK", "NZI", "FAG", "NIG", "CUN", "FCK", "WTF"];
  const okName = (v) => /^[A-Z0-9]{3}$/.test(v) && !BAD.includes(v);
  const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max ? v : 0;
  function load() {
    let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) { o = null; }
    o = o && typeof o === "object" && !Array.isArray(o) ? o : {};
    return { name: okName(o.name) ? o.name : "", xp: int(o.xp, 1e7), best: int(o.best, 100), bq: int(o.bq, 100), right: int(o.right, 1e7), total: int(o.total, 1e7),
      ok: Array.isArray(o.ok) ? o.ok.filter((x) => typeof x === "string" && x.length < 40).slice(0, 200) : [] };
  }
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function board(topics) {
    const S = load(), me = CSQ.session && CSQ.session.user.id, db = CSQ.boardAdapter("stars");
    const lv = () => Math.floor(S.xp / PER) + 1, acc = () => S.total ? Math.round(100 * S.right / S.total) : 0, ks = () => Math.min(100, Math.round(100 * S.ok.length / topics));
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign({}, S, { ks: { d: Math.min(S.ok.length, topics), n: topics, t: Date.now() } }))); } catch (e) {} };
    let sending = null, again = false;
    async function push() {
      if (!S.name || !me) return;
      if (sending) { again = true; return; }
      sending = db.collection().doc(me).set({ n: S.name, xp: S.xp, lv: lv(), best: S.best, bq: S.bq, ks: ks(), acc: acc(), tm: 0, t: Date.now() })
        .catch((e) => { if (e.code === "taken") { S.name = ""; save(); drawMe("That callsign is already taken. Pick another."); } })
        .finally(() => { sending = null; if (again) { again = false; push(); } });
    }

    // a 🏆 button in the top bar opens the board in a panel (like Time & place): a sheet on phones, a pop-over on wider screens
    const box = el("section", "sqb glass"); box.id = "sqlb"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-labelledby", "sqbt");
    const top = el("div", "sqtop"), h = el("h2", "", "🏆 Leaderboard"), x = el("button", "ibtn", "✕"); h.id = "sqbt";
    x.type = "button"; x.setAttribute("aria-label", "Close leaderboard"); top.append(h, x);
    const mine = el("div", "sqme"), list = el("div", "sqlist");
    box.append(top, mine, list); document.body.appendChild(box);
    const btn = el("button", "ibtn"), bi = el("span", "", "🏆"), bt = el("span", "t", "Leaderboard");
    btn.type = "button"; btn.id = "sqlbb"; bi.setAttribute("aria-hidden", "true"); btn.append(bi, bt);
    btn.setAttribute("aria-label", "Leaderboard and callsign"); btn.setAttribute("aria-controls", "sqlb"); btn.setAttribute("aria-expanded", "false");
    document.querySelector("#appbar .actions").prepend(btn);
    const openLB = (on) => {
      box.hidden = !on; btn.setAttribute("aria-expanded", String(on));
      if (on) (box.querySelector("input") || x).focus(); else btn.focus();
    };
    btn.onclick = () => openLB(box.hidden); x.onclick = () => openLB(false);
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) { e.stopPropagation(); openLB(false); } }, true);
    addEventListener("pointerdown", (e) => { if (!box.hidden && !box.contains(e.target) && !btn.contains(e.target)) { box.hidden = true; btn.setAttribute("aria-expanded", "false"); } }, true);

    function drawMe(err) {
      mine.textContent = "";
      if (S.name) {
        const p = el("p", "sqyou"); p.append("You are ", el("b", "mono", S.name), " · Level " + lv() + " · " + S.xp + " XP");
        const ch = el("button", "sqch", "Change"); ch.type = "button"; ch.onclick = () => { S.name = ""; drawMe(); mine.querySelector("input").focus(); };
        p.append(" ", ch); mine.appendChild(p); return;
      }
      const f = el("form", "sqform"), lab = el("label", "", "Pick a 3-letter callsign for the leaderboard"), row = el("div", "sqrow"), inp = el("input"), b = el("button", "pri", "Save"), er = el("p", "sqerr", err || "");
      inp.id = "sqname"; lab.htmlFor = "sqname"; inp.autocomplete = "off"; inp.setAttribute("autocapitalize", "characters"); inp.placeholder = "ABC";
      inp.oninput = () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3); };
      er.setAttribute("role", "alert"); b.type = "submit";
      f.onsubmit = (e) => {
        e.preventDefault(); const v = inp.value;
        if (!okName(v)) { er.textContent = "Use exactly 3 letters or numbers, for example ABC."; return; }
        S.name = v; save(); drawMe(); push();
      };
      row.append(inp, b); f.append(lab, row, er); mine.appendChild(f);
    }

    let rows = [];
    function drawList(msg) {
      list.textContent = "";
      if (msg) { list.appendChild(el("p", "sqmut", msg)); return; }
      if (!rows.length) { list.appendChild(el("p", "sqmut", "No scores yet. Answer questions in Practice or Teacher to get on the board.")); return; }
      const t = el("table", "sqt"), cap = el("caption", "sr", "Star Quiz leaderboard, best Teacher round first"), hd = el("tr");
      ["#", "Callsign", "Best", "Accuracy", "Level", "XP"].forEach((x) => { const th = el("th", "", x); th.scope = "col"; hd.appendChild(th); });
      const head = el("thead"); head.appendChild(hd); t.append(cap, head);
      const body = el("tbody");
      rows.slice(0, 50).forEach((r, i) => {
        const tr = el("tr", r.id === me ? "sqmine" : "");
        [String(i + 1), r.n, r.best + "%", r.acc + "%", String(r.lv), String(r.xp)].forEach((x, j) => tr.appendChild(el(j === 1 ? "th" : "td", j === 1 ? "mono" : "", x)));
        tr.children[1].scope = "row"; body.appendChild(tr);
      });
      t.appendChild(body); list.appendChild(t);
    }
    db.collection().limit(200).onSnapshot((snap) => {
      rows = snap.docs.map((d) => { const x = d.data() || {}; return { id: d.id, n: String(x.n || ""), xp: int(x.xp, 1e7), lv: int(x.lv, 1e6), best: int(x.best, 100), acc: int(x.acc, 100) }; })
        .filter((r) => okName(r.n)).sort((a, b) => b.best - a.best || b.xp - a.xp);
      const mineRow = rows.find((r) => r.id === me);
      // a new device: take the callsign and totals from the board
      if (mineRow) {
        let changed = false;
        if (!S.name && !mine.querySelector("input:focus")) { S.name = mineRow.n; changed = true; }
        if (mineRow.xp > S.xp) { S.xp = mineRow.xp; changed = true; }
        if (mineRow.best > S.best) { S.best = mineRow.best; changed = true; }
        if (changed) { save(); drawMe(); }
      }
      drawList();
    }, (e) => drawList(e.message));

    let timer = 0;
    addEventListener("starquiz:answer", (e) => {
      const d = e.detail || {}; S.total++;
      if (d.ok) { S.right++; S.xp += 10; if (typeof d.id === "string" && !S.ok.includes(d.id)) S.ok.push(d.id); }
      save(); drawMe(); clearTimeout(timer); timer = setTimeout(push, 4000);
    });
    addEventListener("starquiz:result", (e) => {
      const d = e.detail || {};
      if (Number.isInteger(d.n) && d.n >= MIN_ROUND && Number.isInteger(d.score)) {
        const pct = Math.round(100 * d.score / d.n);
        if (d.mode === "teacher") S.best = Math.max(S.best, pct); else S.bq = Math.max(S.bq, pct);
      }
      save(); drawMe(); clearTimeout(timer); push();
    });
    drawMe(); drawList("Loading the leaderboard…");
  }
})();

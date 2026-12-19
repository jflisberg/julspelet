/* Julspelet – gemensam kärna: lag, namn, autosparning och synk via /api/state.
   Användning i ett spel:
     Jul.init({ game: "escape", namn: "Tomtens verkstad", onChange: doc => rita(doc) });
     Jul.set({ nyckel: värde });   // sparas lokalt direkt och synkas till laget
     Jul.doc                         // aktuell delad data (läs, ändra inte direkt)
     Jul.progress("2/3 rum", 2)      // visas i hubben, delas med laget
*/
(function () {
  const API = "/api/state";
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s || "").toLowerCase().normalize("NFC").trim()
    .replace(/[.,!?"'´`:;()”“\-]/g, " ").replace(/\s+/g, " ").trim()
    .replace(/^(en|ett|den|det|de|på|i) /, "");
  const slug = (s) => String(s || "").toLowerCase().trim().replace(/[åä]/g, "a").replace(/ö/g, "o").replace(/é/g, "e")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  const uid = () => "p" + Math.random().toString(36).slice(2, 10);

  let me = ls.get("jul.me", null) || { pid: uid(), namn: "", lag: "", kod: "", solo: false };
  if (!me.pid) me.pid = uid();
  const saveMe = () => ls.set("jul.me", me);

  const J = {
    esc, norm, slug, ls, me,
    doc: {}, ver: 0, game: "", status: "lokal", lagDoc: {},
    check(svar, lista) { const n = norm(svar); return !!n && lista.some((a) => norm(a) === n); },
  };

  let opts = {}, pend = {}, sending = false, postSeq = 0, flushT = null, pollT = null, online = true, started = false;
  const dKey = () => `jul.d.${me.kod || "solo"}.${J.game}`;
  const pKey = () => `jul.p.${me.kod || "solo"}.${J.game}`;
  const shared = () => !!me.kod && !me.solo;

  function apply(target, patch) { for (const [k, v] of Object.entries(patch)) { if (v === null) delete target[k]; else target[k] = v; } return target; }
  function saveLocal() { ls.set(dKey(), { doc: J.doc, ver: J.ver }); ls.set(pKey(), pend); }
  function loadLocal() { const d = ls.get(dKey(), { doc: {}, ver: 0 }); J.doc = d.doc || {}; J.ver = d.ver || 0; pend = ls.get(pKey(), {}); apply(J.doc, pend); }
  const changed = () => { try { opts.onChange && opts.onChange(J.doc); } catch (e) { console.error(e); } };

  async function req(method, game, body) {
    const url = method === "GET" ? `${API}?team=${encodeURIComponent(me.kod)}&game=${encodeURIComponent(game)}` : API;
    const r = await fetch(url, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const ct = r.headers.get("content-type") || "";
    if (!ct.includes("json")) throw new Error("inget API");
    return r.json();
  }

  function setStatus(s) {
    J.status = s;
    const el = document.getElementById("julstatus");
    if (!el) return;
    el.className = "chip " + (s === "ok" ? "ok" : s === "fel" ? "fel" : "lok");
    el.textContent = s === "ok" ? "Sparat i laget" : s === "sparar" ? "Sparar …" : me.solo ? "Sparas på enheten" : "Offline – sparas på enheten";
  }

  J.set = function (patch) {
    apply(J.doc, patch);
    if (shared()) Object.assign(pend, patch);
    saveLocal();
    changed();
    if (shared()) { clearTimeout(flushT); flushT = setTimeout(flush, 250); setStatus("sparar"); }
  };

  async function flush() {
    if (!shared() || sending || !Object.keys(pend).length) return;
    sending = true;
    const body = pend; pend = {}; ls.set(pKey(), pend);
    try {
      const res = await req("POST", J.game, { team: me.kod, game: J.game, set: body });
      postSeq++; J.ver = res.ver; J.doc = apply({ ...res.doc }, pend);
      saveLocal(); online = true; setStatus("ok"); changed();
    } catch (e) {
      pend = { ...body, ...pend }; saveLocal(); online = false; setStatus("lokal");
      clearTimeout(flushT); flushT = setTimeout(flush, 8000);
    } finally { sending = false; if (online && Object.keys(pend).length) { clearTimeout(flushT); flushT = setTimeout(flush, 200); } }
  }

  async function poll() {
    if (!shared() || sending || document.hidden) return;
    const seq = postSeq;
    try {
      const res = await req("GET", J.game);
      online = true;
      if (seq !== postSeq || sending) return; // svaret är äldre än vår egen senaste skrivning
      if (Object.keys(pend).length) { flush(); return; }
      if (res.ver !== J.ver) { J.ver = res.ver; J.doc = res.doc || {}; saveLocal(); changed(); }
      setStatus("ok");
    } catch { online = false; setStatus("lokal"); }
  }

  // Närvaro och framsteg i lagets gemensamma dokument "lag"
  let lastPresence = 0;
  async function presence(extra) {
    if (!shared()) return;
    const set = { ["p_" + me.pid]: { n: me.namn, at: Date.now(), g: J.game }, ...(extra || {}) };
    lastPresence = Date.now();
    try { const r = await req("POST", "lag", { team: me.kod, game: "lag", set }); J.lagDoc = r.doc; renderBar(); } catch {}
  }
  J.progress = function (text, stjarnor) {
    const k = `jul.prog.${me.kod || "solo"}.${J.game}`;
    const prev = ls.get(k, null);
    const v = { t: text, s: stjarnor || 0 };
    if (prev && prev.t === v.t && prev.s === v.s) return;
    ls.set(k, v);
    if (shared()) presence({ ["g_" + J.game]: { ...v, at: Date.now() } });
  };
  J.fetchLag = async function () {
    if (!shared()) return {};
    try { const r = await req("GET", "lag"); J.lagDoc = r.doc || {}; return J.lagDoc; } catch { return J.lagDoc; }
  };
  J.spelare = function () {
    const now = Date.now();
    return Object.entries(J.lagDoc || {}).filter(([k]) => k.startsWith("p_"))
      .map(([k, v]) => ({ pid: k.slice(2), namn: v.n || "Någon", aktiv: now - (v.at || 0) < 3 * 60e3, g: v.g }));
  };

  // Topprad
  function renderBar() {
    const bar = document.getElementById("julbar");
    if (!bar) return;
    const akt = J.spelare().filter((p) => p.aktiv && p.pid !== me.pid);
    bar.innerHTML = `
      ${me.kod || me.solo ? `<span class="chip">${me.solo ? "Spelar själv" : "Lag: " + esc(me.lag)}</span>
      <span class="chip">${esc(me.namn || "Okänd")}</span>
      ${akt.length ? `<span class="chip" title="${esc(akt.map((p) => p.namn).join(", "))}">+${akt.length} spelar nu</span>` : ""}
      <span id="julstatus" class="chip lok"></span>` : ""}
      <button class="sek liten" id="julbyt">${me.kod || me.solo ? "Byt lag" : "Gå med i lag"}</button>`;
    setStatus(J.status === "sparar" ? "sparar" : online && shared() ? "ok" : "lokal");
    document.getElementById("julbyt").onclick = () => joinDialog(true);
  }

  function joinDialog(kanAvbryta) {
    const m = document.createElement("div");
    m.className = "modal";
    m.innerHTML = `<form class="kort" id="julform">
      <h2>Gå med i ett lag</h2>
      <p>Alla som skriver samma lagnamn spelar tillsammans – på olika telefoner, datorer och plattor. Allt sparas automatiskt.</p>
      <label for="jul-lag">Lagnamn</label><input id="jul-lag" autocomplete="off" maxlength="40" placeholder="t.ex. Familjen Jul" value="${esc(me.lag)}">
      <label for="jul-namn">Ditt namn</label><input id="jul-namn" autocomplete="off" maxlength="24" placeholder="t.ex. Elsa" value="${esc(me.namn)}">
      <p class="fel-text" id="julfel" role="alert"></p>
      <div class="rad"><button type="submit">Spela!</button>
      <button type="button" class="sek" id="julsolo">Spela själv på den här enheten</button>
      ${kanAvbryta ? '<button type="button" class="sek" id="julavbryt">Avbryt</button>' : ""}</div></form>`;
    document.body.appendChild(m);
    const f = m.querySelector("#julform");
    setTimeout(() => m.querySelector(me.lag ? "#jul-namn" : "#jul-lag").focus(), 30);
    f.onsubmit = (e) => {
      e.preventDefault();
      const lag = m.querySelector("#jul-lag").value.trim(), namn = m.querySelector("#jul-namn").value.trim();
      if (!slug(lag)) return (m.querySelector("#julfel").textContent = "Skriv ett lagnamn med bokstäver eller siffror.");
      if (!namn) return (m.querySelector("#julfel").textContent = "Skriv ditt namn.");
      me.lag = lag; me.kod = slug(lag); me.namn = namn; me.solo = false; saveMe(); m.remove(); restart();
    };
    m.querySelector("#julsolo").onclick = () => {
      me.namn = m.querySelector("#jul-namn").value.trim() || me.namn || "Spelare"; me.solo = true; me.kod = ""; saveMe(); m.remove(); restart();
    };
    const av = m.querySelector("#julavbryt"); if (av) av.onclick = () => m.remove();
  }

  function restart() {
    loadLocal(); online = true; renderBar(); changed();
    if (shared()) { flush(); poll(); presence(); } else setStatus("lokal");
    opts.onJoin && opts.onJoin();
  }

  J.init = function (o) {
    opts = o || {}; J.game = o.game;
    const topp = document.getElementById("topp");
    if (topp && !topp.innerHTML.trim()) {
      topp.innerHTML = `<a class="hem" href="${o.hem || "../../index.html"}">✦ Julspelet</a>${o.namn ? `<span class="spel">${esc(o.namn)}</span>` : ""}<div class="lagbar" id="julbar"></div>`;
    }
    loadLocal(); renderBar(); changed();
    if (!me.kod && !me.solo) { if (!o.ingenDialog) joinDialog(false); }
    else if (shared()) { flush(); poll(); presence(); }
    if (!started) {
      started = true;
      const tick = () => { poll(); if (Date.now() - lastPresence > 60e3) presence(); };
      pollT = setInterval(tick, o.poll || 3000);
      document.addEventListener("visibilitychange", () => { if (!document.hidden) { poll(); flush(); } });
    }
    return J;
  };
  J.joinDialog = joinDialog;

  // Hjälpare
  // Ritar om ett område utan att tappa text som någon håller på att skriva (alla fält med id behåller sitt värde).
  J.render = function (el, html) {
    const a = document.activeElement;
    const fokus = a && a.id && el.contains(a) ? { id: a.id, s: a.selectionStart } : null;
    const varden = {};
    el.querySelectorAll("input[id],textarea[id]").forEach((f) => { if (!/checkbox|radio/.test(f.type)) varden[f.id] = f.value; });
    el.innerHTML = html;
    for (const [id, v] of Object.entries(varden)) { const n = document.getElementById(id); if (n && el.contains(n) && !n.value) n.value = v; }
    if (fokus) { const n = document.getElementById(fokus.id); if (n) { n.focus(); try { n.setSelectionRange(fokus.s, fokus.s); } catch {} } }
  };
  J.bekrafta = function (btn, fn, text) {
    if (btn.dataset.arm) { delete btn.dataset.arm; fn(); return; }
    const orig = btn.textContent; btn.dataset.arm = 1; btn.textContent = text || "Säker? Klicka igen";
    setTimeout(() => { if (btn.isConnected && btn.dataset.arm) { delete btn.dataset.arm; btn.textContent = orig; } }, 3500);
  };
  J.modal = function (html, onMount) {
    const m = document.createElement("div"); m.className = "modal"; m.innerHTML = `<div class="kort" role="dialog" aria-modal="true">${html}</div>`;
    m.addEventListener("click", (e) => { if (e.target === m || e.target.closest("[data-stang]")) m.remove(); });
    document.body.appendChild(m); onMount && onMount(m, m.querySelector(".kort")); return m;
  };
  J.minuter = (ms) => { const m = Math.max(1, Math.round(ms / 60000)); return m === 1 ? "1 minut" : m + " minuter"; };
  J.blanda = (arr, seed) => { const a = arr.slice(); let s = seed || 7; for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  window.Jul = J;
})();

/* Äventyrsmotor (välj-din-väg). Delad data: node, inv, klu (ledtrådar), fel, msg, start, slut, f_<flagga>. */
window.JulStory = function (cfg) {
  const J = Jul, esc = J.esc;
  const el = document.querySelector(cfg.mount || "#spel");

  function state() {
    const d = J.doc, f = {};
    for (const k in d) if (k.startsWith("f_")) f[k.slice(2)] = d[k];
    return { node: d.node || cfg.start, inv: (d.inv || []).slice(), klu: (d.klu || []).slice(), msg: d.msg || null, start: d.start || 0, slut: d.slut || 0, f };
  }
  function commit(prev, st) {
    const p = {};
    for (const k of ["node", "inv", "klu", "msg", "start", "slut"]) if (JSON.stringify(prev[k]) !== JSON.stringify(st[k])) p[k] = st[k];
    for (const k in st.f) if (st.f[k] !== prev.f[k]) p["f_" + k] = st.f[k];
    if (Object.keys(p).length) J.set(p);
  }
  const ctx = (st) => ({
    has: (i) => st.inv.includes(i),
    give: (i) => { if (!st.inv.includes(i)) st.inv.push(i); },
    take: (i) => { st.inv = st.inv.filter((x) => x !== i); },
    ledtrad: (id) => { if (!st.klu.includes(id)) st.klu.push(id); },
    harLedtrad: (id) => st.klu.includes(id),
    f: st.f,
  });
  const val = (v, st, c) => (typeof v === "function" ? v(st, c) : v);

  function ga(target, text) {
    const prev = state(), st = state();
    if (!st.start) st.start = Date.now();
    st.node = target;
    const N = cfg.nodes[target];
    if (!N) { console.warn("saknar nod", target); return; }
    N.eff && N.eff(st, ctx(st));
    st.msg = text ? { t: text, av: J.me.namn } : null;
    if (N.slut && !st.slut) st.slut = Date.now();
    commit(prev, st);
  }

  function rita() {
    const st = state(), c = ctx(st);
    const N = cfg.nodes[st.node] || cfg.nodes[cfg.start];
    const klar = !!N.slut;
    J.progress(klar ? "Klart!" : cfg.framsteg ? cfg.framsteg(st) : "Pågår", klar ? 3 : 0);
    const val2 = klar ? [] : (val(N.val, st, c) || []);
    const g = N.gata ? val(N.gata, st, c) : null;
    J.render(el, `
      <div class="rad" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0">${esc(val(N.titel, st, c) || cfg.namn)}</h2>
      <button class="sek liten" id="omstart">Börja om</button></div>
      <div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));align-items:start">
        <div class="scen" style="--vagg:${val(N.farg, st, c) || "#1d6a4c"};--golv:${val(N.mark, st, c) || "#e9f1f4"};aspect-ratio:4/3;display:grid;place-items:center">
          <div style="font-size:clamp(70px,14vw,130px);line-height:1;filter:drop-shadow(0 8px 6px rgba(0,0,0,.35));text-align:center">${val(N.bild, st, c) || "❄️"}</div>
        </div>
        <div class="kort">
          ${st.msg ? `<p class="${st.msg.t.startsWith("✗") ? "fel-text" : "ratt-text"}">${st.msg.av && st.msg.av !== J.me.namn ? esc(st.msg.av) + ": " : ""}${esc(st.msg.t)}</p>` : ""}
          <p style="font-size:19px;white-space:pre-line">${esc(val(N.t, st, c))}</p>
          ${g ? `<form id="gform" class="panel" style="color:var(--text);margin-bottom:12px"><b>${esc(g.q)}</b>
             <div class="rad" style="margin-top:8px;flex-wrap:nowrap"><input id="gsvar" autocomplete="off" aria-label="Ditt svar"><button type="submit">Svara</button></div>
             <button type="button" class="sek liten" id="gtips" style="margin-top:8px">Ledtråd</button> <span id="gtipstext" class="hint"></span></form>` : ""}
          <div style="display:grid;gap:8px">${val2.map((v, i) => `<button data-val="${i}" style="justify-content:flex-start;text-align:left">${esc(v[0])}</button>`).join("")}</div>
          ${klar ? `<div class="rad" style="margin-top:14px"><a class="knapp" href="../../index.html">Till alla spel</a></div>${st.start && st.slut ? `<p class="liten-text" style="margin-top:10px">Tid: ${J.minuter(st.slut - st.start)}</p>` : ""}` : ""}
        </div>
      </div>
      <div class="saeck"><b>Ryggsäck:</b> ${st.inv.length ? st.inv.map((i) => `<span class="chip"><span aria-hidden="true">${cfg.items[i][0]}</span> ${esc(cfg.items[i][1])}</span>`).join("") : '<span class="tom">Tom</span>'}</div>
      ${cfg.ledtradar ? `<div class="panel" style="margin-top:12px"><b>Detektivboken (${st.klu.length}/${Object.keys(cfg.ledtradar).length})</b>
         ${st.klu.length ? `<ul style="margin:6px 0 0">${st.klu.map((k) => `<li>${esc(cfg.ledtradar[k])}</li>`).join("")}</ul>` : '<p class="hint" style="margin:4px 0 0">Inga ledtrådar än. Undersök och prata med folk!</p>'}</div>` : ""}`);
    el.querySelectorAll("[data-val]").forEach((b) => (b.onclick = () => { const v = val2[+b.dataset.val]; ga(v[1], v[2]); }));
    const gf = el.querySelector("#gform");
    if (gf) {
      gf.onsubmit = (e) => {
        e.preventDefault();
        const s = el.querySelector("#gsvar").value;
        if (J.check(s, g.svar)) { el.querySelector("#gsvar").value = ""; ga(g.ok, "✓ Rätt svar!"); }
        else { const prev = state(), s2 = state(); s2.msg = { t: "✗ " + (g.fel || "Inte riktigt. Försök igen!"), av: J.me.namn }; commit(prev, s2); }
      };
      el.querySelector("#gtips").onclick = () => {
        const a = g.svar[0];
        el.querySelector("#gtipstext").textContent = g.tips || `Svaret börjar på ”${a[0].toUpperCase()}” och har ${a.replace(/ /g, "").length} bokstäver.`;
      };
    }
    const b = el.querySelector("#omstart");
    b.onclick = () => J.bekrafta(b, () => { const p = {}; for (const k in J.doc) p[k] = null; Object.assign(p, { node: cfg.start, inv: [], klu: [], start: 0, slut: 0, msg: null }); J.set(p); });
  }

  J.init({ game: cfg.game, namn: cfg.namn, onChange: rita });
};

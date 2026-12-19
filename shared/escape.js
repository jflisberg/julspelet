/* Escape room-motor. Delad data: room, inv, h (ledtrådar), msg, start, slut, f_<flagga>.
   Varje flagga är en egen nyckel så att flera spelare kan agera samtidigt utan att skriva över varandra. */
window.JulEscape = function (cfg) {
  const J = Jul, esc = J.esc;
  const el = document.querySelector(cfg.mount || "#spel");
  let sel = null; // valt föremål (lokalt)
  let roll = J.ls.get("jul.roll." + cfg.game, null);

  function state() {
    const d = J.doc, f = {};
    for (const k in d) if (k.startsWith("f_")) f[k.slice(2)] = d[k];
    return { room: d.room || 0, inv: (d.inv || []).slice(), h: d.h || 0, msg: d.msg || null, start: d.start || 0, slut: d.slut || 0, f };
  }
  function commit(prev, st) {
    const p = {};
    for (const k of ["room", "inv", "h", "msg", "start", "slut"]) if (JSON.stringify(prev[k]) !== JSON.stringify(st[k])) p[k] = st[k];
    for (const k in st.f) if (st.f[k] !== prev.f[k]) p["f_" + k] = st.f[k];
    for (const k in prev.f) if (!(k in st.f)) p["f_" + k] = null;
    if (Object.keys(p).length) J.set(p);
  }
  const ctx = (st) => ({
    sel, roll,
    has: (i) => st.inv.includes(i),
    give: (i) => { if (!st.inv.includes(i)) st.inv.push(i); },
    take: (i) => { st.inv = st.inv.filter((x) => x !== i); },
  });

  function utfall(prev, st, r) {
    if (r == null) return;
    if (typeof r === "string") r = { txt: r };
    if (r.las) { oppnaLas(r.las); return; }
    st.msg = { t: r.txt, av: J.me.namn };
    if (r.nasta != null) {
      st.room = r.nasta; st.h = 0;
      if (st.room >= cfg.rooms.length) st.slut = Date.now();
    }
    commit(prev, st);
  }

  function klickSak(id) {
    const prev = state(), st = state();
    if (!st.start) st.start = Date.now();
    const R = cfg.rooms[st.room];
    const s = R.saker(st, ctx(st)).find((x) => x.id === id);
    if (!s) return;
    const anvande = sel;
    let r = s.klick ? s.klick(ctx(st)) : s.text;
    if (anvande && typeof r === "string" && !s.tarEmot?.includes(anvande)) {
      r = `Ni provar ${cfg.items[anvande][1].toLowerCase()} på ${s.namn.toLowerCase()} … inget händer. ` + r;
    }
    sel = null;
    utfall(prev, st, r);
    rita();
  }

  function oppnaLas(las) {
    let inner;
    if (las.typ === "ordning") {
      inner = las.svar.map((_, i) => `<label for="las${i}">Plats ${i + 1}</label><select id="las${i}"><option value="">– välj –</option>${las.val.map((v) => `<option>${esc(v)}</option>`).join("")}</select>`).join("");
    } else if (las.typ === "val") {
      inner = `<div class="rad">${las.val.map((v, i) => `<button type="button" class="sek" data-valj="${i}">${esc(v)}</button>`).join("")}</div>`;
    } else {
      const num = las.typ === "siffror";
      inner = `<input id="las0" class="kodfalt" autocomplete="off" ${num ? 'inputmode="numeric" pattern="[0-9]*"' : ""} maxlength="${las.len || 20}" aria-label="Kod">`;
    }
    J.modal(`<form id="lasform"><h3>${esc(las.titel || "Ett lås!")}</h3><p>${esc(las.fraga || "")}</p>${inner}
      <p id="lasfel" class="fel-text" role="alert"></p>
      <div class="rad">${las.typ === "val" ? "" : '<button type="submit">Prova</button>'}<button type="button" class="sek" data-stang>Stäng</button></div></form>`,
      (m) => {
        const f = m.querySelector("#lasform");
        const forsok = (svar) => {
          let ok;
          if (las.typ === "ordning") ok = svar.every((v, i) => v === las.svar[i]);
          else ok = las.svar.some((a) => J.norm(a) === J.norm(svar));
          if (!ok) { m.querySelector("#lasfel").textContent = las.fel || "Fel kod. Försök igen!"; f.classList.remove("skak"); void f.offsetWidth; f.classList.add("skak"); return; }
          m.remove();
          const prev = state(), st = state();
          const r = las.ok(st, ctx(st));
          utfall(prev, st, r);
          rita();
        };
        const first = m.querySelector("input,select,button[data-valj]"); first && first.focus();
        m.querySelectorAll("[data-valj]").forEach((b) => (b.onclick = () => forsok(las.val[+b.dataset.valj])));
        f.onsubmit = (e) => {
          e.preventDefault();
          if (las.typ === "ordning") forsok(las.svar.map((_, i) => m.querySelector("#las" + i).value));
          else forsok(m.querySelector("#las0").value);
        };
      });
  }

  function rita() {
    const st = state(), n = cfg.rooms.length;
    J.progress(st.room >= n ? "Klart!" : `${st.room}/${n} rum`, Math.min(st.room, n));
    if (cfg.roller && !roll) {
      el.innerHTML = `<div class="kort"><h2>${esc(cfg.roller.rubrik)}</h2><p>${esc(cfg.roller.text)}</p>
        <div class="grid">${cfg.roller.lista.map((r) => `<button class="sek" style="background:var(--gran2);color:var(--sno);flex-direction:column;padding:20px" data-roll="${r.id}"><span style="font-size:54px">${r.ik}</span><b>${esc(r.namn)}</b><span class="liten-text" style="color:var(--mut)">${esc(r.text)}</span></button>`).join("")}</div></div>`;
      return;
    }
    if (st.room >= n) {
      const tid = st.start && st.slut ? J.minuter(st.slut - st.start) : null;
      el.innerHTML = `<div class="kort vinst"><div class="stor">${cfg.vinst.ik || "🎉"}</div><h2>${esc(cfg.vinst.rubrik)}</h2><p>${esc(cfg.vinst.text)}</p>
        ${tid ? `<p><b>Er tid: ${tid}</b></p>` : ""}${st.msg ? `<p class="liten-text">${esc(st.msg.t)}</p>` : ""}
        <div class="rad" style="justify-content:center"><a class="knapp" href="../../index.html">Till alla spel</a><button class="sek" style="color:var(--ink);background:#e8e0d2" id="omstart">Spela igen</button></div></div>`;
      bindOm();
      return;
    }
    const R = cfg.rooms[st.room], saker = R.saker(st, ctx(st));
    const rollInfo = cfg.roller ? cfg.roller.lista.find((r) => r.id === roll) : null;
    el.innerHTML = `
      <div class="rad" style="justify-content:space-between;margin-bottom:10px">
        <div><h2 style="margin:0">${esc(R.namn)}</h2><div class="prickar" aria-label="Rum ${st.room + 1} av ${n}">${cfg.rooms.map((_, i) => `<i class="${i <= st.room ? "k" : ""}"></i>`).join("")}</div></div>
        <div class="rad">${rollInfo ? `<button class="sek liten" id="bytroll">${rollInfo.ik} ${esc(rollInfo.namn)}</button>` : ""}
        <button class="sek liten" id="tips">Ledtråd (${st.h}/${R.tips.length})</button><button class="sek liten" id="omstart">Börja om</button></div>
      </div>
      <div class="scen" style="--vagg:${R.vagg};--golv:${R.golv}">
        ${R.dekor || ""}
        ${saker.map((s) => `<button class="sak ${sel && s.tarEmot?.includes(sel) ? "" : ""}" data-sak="${s.id}" style="left:${s.x}%;top:${s.y}%"><span class="ik" aria-hidden="true">${s.ik}</span><span>${esc(s.namn)}</span></button>`).join("")}
      </div>
      <div class="meddelande" aria-live="polite">${st.msg ? (st.msg.av && st.msg.av !== J.me.namn ? `<b>${esc(st.msg.av)}:</b> ` : "") + esc(st.msg.t) : esc(R.intro)}</div>
      ${st.h ? `<div class="panel" style="margin-top:12px"><b>Ledtrådar</b><ol style="margin:6px 0 0">${R.tips.slice(0, st.h).map((t) => `<li>${esc(t)}</li>`).join("")}</ol></div>` : ""}
      <div class="saeck"><b>Ryggsäck:</b> ${st.inv.length ? st.inv.map((i) => `<button class="fore ${sel === i ? "vald" : ""}" data-fore="${i}"><span class="ik" aria-hidden="true">${cfg.items[i][0]}</span>${esc(cfg.items[i][1])}</button>`).join("") : '<span class="tom">Tom – klicka på saker i rummet.</span>'}</div>
      <p class="hint">${sel ? `Du håller i <b>${esc(cfg.items[sel][1])}</b>. Klicka på något i rummet för att använda den.` : "Tips: klicka på ett föremål i ryggsäcken och sedan på något i rummet för att använda det."}</p>`;
    el.querySelectorAll("[data-sak]").forEach((b) => (b.onclick = () => klickSak(b.dataset.sak)));
    el.querySelectorAll("[data-fore]").forEach((b) => (b.onclick = () => { sel = sel === b.dataset.fore ? null : b.dataset.fore; rita(); }));
    el.querySelector("#tips").onclick = () => { const prev = state(), s2 = state(); if (s2.h < R.tips.length) { s2.h++; commit(prev, s2); } };
    const br = el.querySelector("#bytroll"); if (br) br.onclick = () => { roll = null; J.ls.del("jul.roll." + cfg.game); rita(); };
    bindOm();
  }
  function bindOm() {
    const b = el.querySelector("#omstart");
    if (b) b.onclick = () => J.bekrafta(b, () => {
      const p = {}; for (const k in J.doc) p[k] = null;
      Object.assign(p, { room: 0, inv: [], h: 0, msg: null, start: 0, slut: 0 }); sel = null; J.set(p);
    });
  }
  el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-roll]");
    if (b) { roll = b.dataset.roll; J.ls.set("jul.roll." + cfg.game, roll); rita(); }
  });

  J.init({ game: cfg.game, namn: cfg.namn, onChange: rita });
};

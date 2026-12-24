/* Lund till Kebnekaise – spelregler och fysik, utan grafik och ljud.
   All längd i sidled räknas i sekunder × farten. Därför går samma bana att klara i alla svårighetsgrader.
   y växer nedåt, marken ligger kring 0. Samma kod körs i spelet och i testet. */
(function (root) {
  const LAGEN = {
    lugn: { namn: "Föl", alder: "ca 7–9 år", v: 300, hjartan: 5, vila: 1.0, magnet: 95 },
    aventyr: { namn: "Äventyr", alder: "ca 10–12 år", v: 365, hjartan: 4, vila: 0.62, magnet: 60 },
    mastare: { namn: "Mästare", alder: "ca 13–16 år", v: 430, hjartan: 3, vila: 0.36, magnet: 40 },
  };
  const G = 2600, HOPP = 880, HOPP2 = 800, SVAMP = 1230, GLID = 150;
  const STOT = 0.36, STOTFART = 1.9, STOTVILA = 0.85, DT = 1 / 120;
  const BX0 = -26, BX1 = 32, BH = 66; // Silvas träffyta, lite mindre än bilden

  function tolka(karta, lage) {
    const ut = []; let krav = 0;
    for (const c of karta) {
      if (c === "(") krav = 1; else if (c === "[") krav = 2; else if (c === ")" || c === "]") krav = 0;
      else if (c !== " " && (krav === 0 || (krav === 1 && lage !== "lugn") || lage === "mastare")) ut.push(c);
    }
    return ut;
  }

  function bygg(bana, lage) {
    const L = LAGEN[lage], v = L.v;
    const b = { lage, v, hojd: [[-2000, 0]], gropar: [], plattor: [], hinder: [], stoft: [], kristaller: [], hjartan: [], svampar: [], vindar: [], portar: [], langd: 0 };
    let s = 2.2, h = 0;
    const X = (t) => (s + t) * v;
    const stoft = (t, y) => b.stoft.push({ x: X(t), y: h + y });
    const bage = (t0, t1, topp, n) => { for (let i = 0; i < n; i++) { const k = i / (n - 1); stoft(t0 + (t1 - t0) * k, -40 - topp * 4 * k * (1 - k)); } };
    const hinder = (typ, t, w, ho, o) => b.hinder.push({ typ, x: X(t), y: h, w, h: ho, nr: b.hinder.length, ...o });
    const grop = (t0, t1, djup = 150) => b.gropar.push({ x0: X(t0), x1: X(t1), y: h, djup });
    const platta = (t0, t1, y, o) => b.plattor.push({ x0: X(t0), x1: X(t1), y: h + y, amp: 0, fas: 0, ...o });
    const kristall = (t, y) => b.kristaller.push({ x: X(t), y: h + y });
    const F = {
      d() { for (let i = 0; i < 5; i++) stoft(0.1 + i * 0.16, -40); return 0.85; },
      s() { hinder("sten", 0.45, 44, 50); bage(0.12, 0.78, 105, 5); return 0.9; },
      S() { hinder("sten", 0.45, 44, 50); hinder("sten", 0.8, 44, 62); bage(0.1, 1.15, 150, 7); return 1.25; },
      g() { grop(0.25, 0.68); bage(0.12, 0.8, 110, 5); return 0.95; },
      G() { grop(0.25, 1.05); bage(0.12, 1.18, 170, 8); return 1.35; },
      t() { hinder("troll", 0.5, 62, 84); bage(0.1, 0.9, 140, 6); return 1.0; },
      k() { hinder("kraka", 0.6, 54, 34, { y: h - (lage === "lugn" ? 175 : 138), bob: 22 }); for (let i = 0; i < 5; i++) stoft(0.25 + i * 0.16, -34); return 1.15; },
      i() { hinder("is", 0.6, 50, 205); for (let i = 0; i < 4; i++) stoft(0.72 + i * 0.13, -46); return 1.25; },
      l() { grop(0.2, 0.6); hinder("is", 1.25, 50, 205); bage(0.08, 0.74, 110, 4); stoft(1.4, -46); stoft(1.53, -46); return 1.7; },
      p() { platta(0.35, 0.85, -95); platta(1.0, 1.5, -175); platta(1.65, 2.15, -95); hinder("sten", 1.25, 44, 50);
        for (const [t, y] of [[0.5, -130], [0.68, -130], [1.15, -210], [1.35, -210], [1.8, -130], [1.98, -130]]) stoft(t, y); return 2.3; },
      m() { b.svampar.push({ x: X(0.35), y: h, w: 74, h: 38 }); platta(0.95, 1.75, -235); for (let i = 0; i < 5; i++) stoft(1.0 + i * 0.16, -275); stoft(0.5, -130); stoft(0.62, -200); return 2.1; },
      u() { grop(0.3, 1.95); b.vindar.push({ x0: X(0.22), x1: X(1.95), y: h }); for (let i = 0; i < 8; i++) stoft(0.4 + i * 0.2, -120 - 45 * Math.sin(i * 0.9)); return 2.3; },
      b() { grop(0.3, 2.35, 75); for (let i = 0; i < 3; i++) { platta(0.5 + i * 0.62, 0.92 + i * 0.62, -8, { amp: 14, fas: i * 2, bat: true }); stoft(0.62 + i * 0.62, -62); stoft(0.8 + i * 0.62, -62); } return 2.65; },
      n() { hinder("istapp", 0.6, 34, 62, { utlos: 1.15 * v }); bage(0.25, 0.95, 115, 5); return 1.1; },
      r() { hinder("boll", 0.75, 56, 56, { rull: 0.45, utlos: 2.4 * v }); bage(0.35, 1.1, 125, 5); return 1.25; },
      x() { b.hjartan.push({ x: X(0.4), y: h - 95 }); return 0.8; },
      "+"() { b.hojd.push([X(0), h]); h -= 55; b.hojd.push([X(1.1), h]); for (let i = 0; i < 4; i++) b.stoft.push({ x: X(0.2 + i * 0.22), y: h + 55 - 40 - 55 * mjuk((0.2 + i * 0.22) / 1.1) }); return 1.2; },
      "-"() { b.hojd.push([X(0), h]); h += 55; b.hojd.push([X(1.1), h]); return 1.2; },
      "|"() { b.portar.push({ x: X(0.6), y: h }); return 1.2; },
      P() { const r = F.p(); kristall(1.25, -285); return r; },
      M() { const r = F.m(); kristall(1.35, -345); return r; },
      U() { const r = F.u(); kristall(1.2, -245); return r; },
      B() { const r = F.b(); kristall(1.33, -190); return r; },
      H() { kristall(0.75, -245); stoft(0.45, -140); stoft(0.6, -195); return 1.4; },
    };
    for (const c of tolka(bana.karta, lage)) { if (!F[c]) throw new Error("Okänt tecken: " + c); s += F[c]() + (c === "d" ? 0.05 : L.vila); }
    s += 1.6; b.mal = s * v; b.malY = h; b.langd = (s + 3) * v;
    b.hojd.push([b.langd + 4000, h]);
    b.slutt = tolka(bana.karta, lage).length;
    return b;
  }

  function mjuk(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  function markY(b, x) {
    const H = b.hojd; let lo = 0, hi = H.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (H[m][0] <= x) lo = m; else hi = m; }
    const a = H[lo], c = H[hi];
    return a[1] + (c[1] - a[1]) * mjuk((x - a[0]) / (c[0] - a[0] || 1)) + 3 * Math.sin(x / 130) + 2 * Math.sin(x / 57);
  }
  const iGrop = (b, x) => b.gropar.find((g) => x > g.x0 && x < g.x1);
  const plattY = (b, p, px) => p.y + (p.amp ? p.amp * Math.sin((px / b.v) * 2.6 + p.fas) : 0);
  // Var ett hinder är just nu. Allt rörligt följer Silvas läge, så en bana beter sig likadant varje gång.
  function lage(b, o, px) {
    let x = o.x, y = o.typ === "kraka" ? o.y : markY(b, o.x), fall = 0;
    if (o.typ === "kraka") { y = o.y + o.bob * Math.sin((px / b.v) * 3 + o.nr); }
    if (o.typ === "boll") { x = o.x + (o.x - Math.max(px, o.x - o.utlos)) * o.rull; y = markY(b, x); }
    if (o.typ === "istapp") { const k = Math.max(0, Math.min(1, (px - (o.x - o.utlos)) / (o.utlos * 0.5))); fall = 1 - k * k; y -= fall * 330; }
    return { x, y, fall };
  }

  function ny(b) {
    return { x: 0, y: markY(b, 0), vy: 0, mark: true, hopp: 0, coyote: 0, buf: 0, stot: 0, stotVila: 0, glid: false, vind: false, osarb: 0, bubbla: null,
      hjartan: LAGEN[b.lage].hjartan, traffar: 0, stoft: 0, poang: 0, kristaller: [false, false, false], tagna: new Set(), krossade: new Set(), port: -1, t: 0, slut: false, klar: false, hand: [] };
  }
  const kopia = (s) => ({ ...s, kristaller: s.kristaller.slice(), tagna: new Set(s.tagna), krossade: new Set(s.krossade), bubbla: s.bubbla && { ...s.bubbla }, hand: [] });

  function skada(s, typ) {
    if (s.osarb > 0) return false;
    s.hjartan--; s.traffar++; s.osarb = 1.5; s.hand.push(["aj", s.x, s.y, typ]);
    if (s.hjartan <= 0) s.slut = true;
    return true;
  }

  // Ett steg. inp: { hopp: hålls in, tryck: nytt hopptryck, stot: nytt stöttryck }
  function steg(b, s, inp, dt = DT) {
    if (s.slut) return s;
    s.t += dt;
    s.osarb = Math.max(0, s.osarb - dt); s.stotVila = Math.max(0, s.stotVila - dt);
    if (s.bubbla) { // regnbågen bär Silva över gropen
      const q = s.bubbla; q.t += dt; const k = Math.min(1, q.t / q.tid), m = mjuk(k);
      s.x = q.x0 + (q.x1 - q.x0) * m; s.y = q.y0 + (q.y1 - q.y0) * m - 170 * Math.sin(Math.PI * k);
      if (k >= 1) { s.bubbla = null; s.vy = 0; s.hopp = 0; s.osarb = 1.2; }
      return s;
    }
    if (inp.tryck) s.buf = 0.13; else s.buf = Math.max(0, s.buf - dt);
    s.coyote = s.mark ? 0.1 : Math.max(0, s.coyote - dt);
    if (inp.stot && s.stotVila <= 0 && !s.klar) { s.stot = STOT; s.stotVila = STOTVILA; s.vy = 0; s.hand.push(["stot", s.x, s.y]); }
    if (s.buf > 0 && (s.coyote > 0 || s.hopp < 2) && !s.klar) {
      const forsta = s.coyote > 0;
      s.vy = -(forsta ? HOPP : HOPP2); s.hopp = forsta ? 1 : 2; s.buf = 0; s.coyote = 0; s.mark = false; s.stot = 0;
      s.hand.push([forsta ? "hopp" : "hopp2", s.x, s.y]);
    }
    const fore = s.y;
    const stotar = s.stot > 0;
    s.x += b.v * (stotar ? STOTFART : 1) * dt;
    s.glid = false; s.vind = false;
    if (stotar) { s.stot -= dt; s.vy = 0; }
    else if (!s.mark) {
      s.vy += G * dt * (s.vy < 0 && !inp.hopp && s.vy > -820 ? 1.7 : 1);
      if (inp.hopp) {
        const w = b.vindar.find((w) => s.x > w.x0 && s.x < w.x1);
        if (w && s.vy > -300) { s.vind = true; s.glid = true; s.vy = s.y > w.y - 215 ? Math.max(-300, s.vy - 6200 * dt) : Math.min(s.vy, 40); }
        else if (s.vy > GLID) { s.vy = GLID; s.glid = true; }
      }
      s.y += s.vy * dt;
    }
    // mark och plattformar
    const iG = iGrop(b, s.x), my = markY(b, s.x);
    let stod = null;
    if (s.vy >= 0) {
      for (const p of b.plattor) {
        if (p.x1 < s.x - 20 || p.x0 > s.x + 20) continue;
        const y = plattY(b, p, s.x);
        if ((s.mark && Math.abs(s.y - y) < 9) || (fore <= y + 5 && s.y >= y - 0.5)) { if (stod === null || y < stod) stod = y; }
      }
      if (!iG && (s.y >= my - 0.5 || (s.mark && Math.abs(s.y - my) < 9)) && s.y < my + 70 && (stod === null || my < stod)) stod = my;
    } else if (!iG && s.y > my) stod = null;
    if (stod !== null) {
      if (!s.mark && !stotar) s.hand.push(["land", s.x, stod, s.vy]);
      s.y = stod; s.vy = 0; s.mark = true; s.hopp = 0;
    } else {
      if (s.mark) { s.mark = false; if (!s.hopp) s.hopp = 0; }
      if (stotar && !iG && s.y > my) s.y = my; // stöten följer backen uppåt
    }
    if (!s.mark && s.coyote <= 0 && s.hopp === 0) s.hopp = 1; // sprang ut över en kant: ett hopp kvar
    if (iG && s.y > iG.y + iG.djup) {
      s.osarb = 0; skada(s, "grop"); s.stot = 0; s.hand.push(["plask", s.x, s.y]);
      if (!s.slut) s.bubbla = { t: 0, tid: 0.95, x0: s.x, y0: s.y, x1: iG.x1 + 0.12 * b.v, y1: markY(b, iG.x1 + 0.12 * b.v) };
      return s;
    }
    // svampar
    for (const m of b.svampar) if (s.vy >= 0 && Math.abs(s.x - m.x) < m.w / 2 + 14 && s.y > m.y - m.h - 12 && s.y < m.y + 12) {
      s.vy = -SVAMP; s.mark = false; s.hopp = 1; s.coyote = 0; s.stot = 0; s.y = m.y - m.h - 14; s.hand.push(["studs", m.x, m.y - m.h]);
    }
    // hinder
    for (const o of b.hinder) {
      if (o.x < s.x - 260 || o.x > s.x + 900 || s.krossade.has(o.nr)) continue;
      const q = lage(b, o, s.x), hw = o.w / 2 - 5;
      if (s.x + BX1 + (s.stot > 0 ? 16 : 0) < q.x - hw || s.x + BX0 > q.x + hw || s.y < q.y - o.h + 6 || s.y - BH > q.y) continue;
      if (s.stot > 0 && o.typ !== "sten") { s.krossade.add(o.nr); s.poang += 50; s.hand.push(["kross", q.x, q.y - o.h / 2, o.typ]); continue; }
      if (o.typ === "troll" && s.vy > 60 && s.y < q.y - o.h + 40) { s.krossade.add(o.nr); s.poang += 100; s.vy = -760; s.hopp = 1; s.mark = false; s.hand.push(["troll", q.x, q.y - o.h]); continue; }
      if (skada(s, o.typ) && o.typ !== "sten") { s.krossade.add(o.nr); s.hand.push(["kross", q.x, q.y - o.h / 2, o.typ]); }
      if (s.slut) return s;
    }
    // saker att samla
    const mag = LAGEN[b.lage].magnet, cy = s.y - 42;
    for (let i = undre(b.stoft, s.x - 130); i < b.stoft.length && b.stoft[i].x < s.x + 130; i++) {
      const o = b.stoft[i]; if (s.tagna.has(i)) continue;
      if (Math.hypot(o.x - s.x - 8, o.y - cy) < Math.max(52, mag)) { s.tagna.add(i); s.stoft++; s.poang += 10; s.hand.push(["stoft", o.x, o.y]); }
    }
    b.kristaller.forEach((o, i) => { if (!s.kristaller[i] && Math.hypot(o.x - s.x - 8, o.y - cy) < 62) { s.kristaller[i] = true; s.poang += 500; s.hand.push(["kristall", o.x, o.y, i]); } });
    b.hjartan.forEach((o, i) => { const id = "h" + i; if (!s.tagna.has(id) && Math.hypot(o.x - s.x, o.y - cy) < 72) { s.tagna.add(id); if (s.hjartan < LAGEN[b.lage].hjartan) s.hjartan++; else s.poang += 100; s.hand.push(["hjarta", o.x, o.y]); } });
    b.portar.forEach((o, i) => { if (s.port < i && s.x > o.x) { s.port = i; s.hand.push(["port", o.x, o.y, i]); } });
    if (!s.klar && s.x >= b.mal) { s.klar = true; s.hand.push(["mal", b.mal, b.malY]); }
    return s;
  }
  function undre(a, x) { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m].x < x) lo = m + 1; else hi = m; } return lo; }

  // Tillbaka till senaste port, med det som var samlat när porten passerades.
  function franPort(b, sparad) { const s = kopia(sparad); s.hjartan = LAGEN[b.lage].hjartan; s.osarb = 1.5; s.slut = false; return s; }
  // Stjärnor för en klarad bana: klarad, minst 75 % stjärnstoft, alla tre kristaller.
  const stjarnor = (b, s) => 1 + (s.stoft >= b.stoft.length * 0.75 ? 1 : 0) + (s.kristaller.every(Boolean) ? 1 : 0);
  const slutpoang = (s) => s.poang + s.hjartan * 100 + (s.traffar === 0 ? 1000 : 0);

  root.ENH = { LAGEN, DT, bygg, tolka, ny, kopia, steg, markY, iGrop, plattY, lage, franPort, stjarnor, slutpoang, mjuk };
})(typeof window === "undefined" ? globalThis : window);

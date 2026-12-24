/* Lund till Kebnekaise – musik och ljud, allt spelas upp direkt i webbläsaren (Web Audio).
   Alla låtar är nyskrivna för spelet, i stil med svensk folkmusik. En låt har två delar, A och B, som
   spelas AABB. Noter skrivs "D5.2" = ton D5 i två åttondelar, "-" är paus och "|" skiljer takter. */
(function (root) {
  const LATAR = {
    meny: { namn: "Vaggvisa för Silva", takt: 6, fart: 250, inst: "klocka", stil: "harpa",
      A: "G5.2 B5.2 D6.2|C6.4 A5.2|B5.2 G5.2 E5.2|D5.6|E5.2 G5.2 C6.2|B5.4 G5.2|A5.2 F#5.2 D5.2|G5.6", ackordA: "G Am Em G C G D G",
      B: "B5.2 A5.2 G5.2|F#5.4 B5.2|E5.2 F#5.2 G5.2|A5.6|C6.2 B5.2 A5.2|B5.4 D6.2|A5.2 B5.2 F#5.2|G5.6", ackordB: "Em Bm C D Am G D G" },
    skane: { namn: "Gånglåt från Lund", takt: 8, fart: 236, inst: "flojt", stil: "gang",
      A: "D5.2 G5.2 B5.2 A5 G5|F#5.2 A5.2 D5.4|E5.2 G5.2 C6.2 B5 A5|B5.4 A5.4|D5.2 G5.2 B5.2 D6.2|C6.2 A5.2 F#5.2 A5.2|G5 A5 B5 G5 F#5.2 D5 F#5|G5.6 -.2", ackordA: "G D C G G Am D G",
      B: "B5.2 B5 C6 D6.2 B5.2|C6.2 A5 B5 C6.4|A5.2 A5 B5 C6.2 A5.2|B5.2 G5 A5 B5.4|E6.2 D6 C6 B5.2 A5 G5|F#5.2 A5.2 D6.2 C6.2|B5 C6 B5 A5 G5.2 F#5.2|G5.6 -.2", ackordB: "G Am D Em C D D G" },
    oland: { namn: "Kvarnvalsen", takt: 6, fart: 330, inst: "dragspel", stil: "vals",
      A: "F#5.2 A5.2 D6.2|C#6.4 A5.2|B5.2 G5.2 B5.2|A5.6|F#5.2 A5.2 D6.2|E6.4 C#6.2|D6.2 B5.2 C#6.2|D6.6", ackordA: "D A G D D A A D",
      B: "E5.2 G5.2 B5.2|D6.4 B5.2|A5.2 F#5.2 A5.2|D6.6|B5.2 D6.2 G6.2|F#6.4 D6.2|E6.2 C#6.2 A5.2|D6.6", ackordB: "Em G D D G D A D" },
    smaland: { namn: "Trollens smygmarsch", takt: 8, fart: 216, inst: "klarinett", stil: "smyg",
      A: "E4.2 G4 B4 A#4.2 B4.2|E5.2 D5 B4 G4.4|A4.2 C5 E5 D5.2 C5.2|B4.4 F#4.4|E4.2 G4 B4 A#4.2 B4.2|E5.2 F#5 G5 F#5.2 E5.2|D#5 E5 F#5 D#5 B4.2 A4.2|E4.6 -.2", ackordA: "Em Em Am B Em Em B Em",
      B: "G5.2 F#5 E5 B4.4|C5.2 E5 G5 F#5.4|A5.2 G5 F#5 E5.2 C5.2|D#5.4 B4.4|G5 F#5 E5 G5 F#5 E5 D#5 F#5|E5 D5 C5 E5 D5 C5 B4 A4|G4.2 B4.2 F#4.2 A4.2|E4.6 -.2", ackordB: "Em C Am B Em Am B Em" },
    bohuslan: { namn: "Sjömansjigg vid fyren", takt: 6, fart: 372, inst: "fela", stil: "jigg",
      A: "A4.2 A4 C5.2 D5|E5.3 E5.2 G5|F#5.2 D5 B4.2 D5|E5.3 C5.2 B4|A4.2 A4 C5.2 D5|E5.2 G5 A5.3|G5.2 E5 D5.2 B4|A4.5 -", ackordA: "Am C D Am Am C G Am",
      B: "A5.3 A5.2 B5|C6.2 B5 A5.2 G5|F#5.2 G5 A5.2 F#5|G5.3 E5.3|A5.3 A5.2 B5|C6.2 D6 E6.2 C6|B5.2 G5 E5.2 G5|A5.5 -", ackordB: "Am Am D C Am Am Em Am" },
    stockholm: { namn: "Vals över taken", takt: 6, fart: 348, inst: "klocka", stil: "vals",
      A: "C5.2 F5.2 A5.2|G5.4 E5.2|D5.2 G5.2 A#5.2|A5.6|C5.2 F5.2 A5.2|C6.4 A5.2|A#5.2 G5.2 E5.2|F5.6", ackordA: "F C Gm F F F C F",
      B: "D6.3 C6 A5.2|A#5.4 G5.2|C6.3 A#5 G5.2|A5.4 F5.2|D5.2 F5.2 A#5.2|A5.2 C6.2 F6.2|E6.2 C6.2 G5.2|F5.6", ackordB: "Dm Gm C F Bb F C F" },
    dalarna: { namn: "Dalahästpolska", takt: 6, fart: 262, inst: "fela", stil: "polska",
      A: "D5.2 F5 E5 D5 C#5|D5 E5 F5 G5 A5.2|A#5 A5 G5 F5 E5 G5|F5 E5 D5 C#5 A4.2|D5.2 F5 E5 D5 C#5|D5 E5 F5 G5 A5.2|A#5 G5 E5 G5 F5 E5|D5.4 -.2", ackordA: "Dm Dm Gm A Dm Dm A Dm",
      B: "A5.2 D6 C6 A#5 A5|G5 A5 A#5 G5 D5.2|G5.2 C6 A#5 A5 G5|F5 G5 A5 F5 C5.2|A#4 D5 F5 D5 A#5.2|A5 G5 F5 E5 D5.2|C#5 E5 A5 G5 F5 E5|D5.4 -.2", ackordB: "Dm Gm C F Bb Dm A Dm" },
    hogakusten: { namn: "Där landet stiger", takt: 8, fart: 264, inst: "flojt", stil: "harpa",
      A: "F#5.3 E5 D5.2 C#5.2|B4.4 D5.4|E5.3 F#5 G5.2 E5.2|F#5.8|B5.3 A5 F#5.2 D5.2|E5.4 G5.4|F#5.2 E5.2 D5.2 C#5.2|B4.8", ackordA: "Bm G Em D Bm Em F#m Bm",
      B: "D6.4 C#6.2 B5.2|A5.4 F#5.4|G5.3 A5 B5.2 G5.2|A5.8|D6.4 E6.2 D6.2|C#6.2 B5.2 A5.4|G5.2 F#5.2 E5.2 C#5.2|B4.8", ackordB: "G D Em A G A Em Bm" },
    kebnekaise: { namn: "Norrskenets galopp", takt: 8, fart: 316, inst: "strakar", stil: "galopp",
      A: "E5.3 F#5 G5.4|B5.3 A5 G5.2 F#5.2|G5.3 A5 B5.4|D6.4 B5.4|C6.3 B5 A5.2 G5.2|B5.4 E5.4|A5.2 G5.2 F#5.2 D5.2|E5.8", ackordA: "Em G Em G C Em D Em",
      B: "E6.4 D6.2 B5.2|C6.3 B5 A5.4|D6.4 C6.2 A5.2|B5.3 A5 G5.4|E6.2 F#6.2 G6.4|F#6.2 D6.2 A5.4|B5.2 A5.2 F#5.2 D#5.2|E5.8", ackordB: "Em Am D G C D B Em" },
  };
  const TON = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, Bb: 10, B: 11 };
  const midi = (n) => { const m = /^([A-G]#?)(\d)$/.exec(n); return TON[m[1]] + 12 * (+m[2] + 1); };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const tolka = (takt) => takt.trim().split(/\s+/).map((t) => { const [n, l] = t.split("."); return { ton: n === "-" ? null : midi(n), langd: +(l || 1) }; });
  const ackord = (a) => { const m = /^([A-G](?:#|b)?)(m?)$/.exec(a), g = TON[m[1]]; return [g, g + (m[2] ? 3 : 4), g + 7]; };

  let ctx = null, ut, musikUt, ljudUt, eko, brus, timer = null, lat = null, lagen = 0, taktNr = 0, nastaT = 0, stycke = null;
  const val = { musik: true, ljud: true };

  function koppla(c) {
    ctx = c; ut = c.createDynamicsCompressor(); ut.threshold.value = -14; ut.ratio.value = 5; ut.connect(c.destination);
    musikUt = c.createGain(); ljudUt = c.createGain(); musikUt.connect(ut); ljudUt.connect(ut);
    const n = c.sampleRate * 2.4, ir = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let lp = 0; for (let i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.45; d[i] = lp * (1 - i / n) ** 3.2; } }
    eko = c.createConvolver(); eko.buffer = ir; const eg = c.createGain(); eg.gain.value = 0.5; eko.connect(eg); eg.connect(musikUt);
    brus = c.createBuffer(1, c.sampleRate, c.sampleRate); const b = brus.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
    nivaer();
  }
  function nivaer() { if (ctx) { musikUt.gain.setTargetAtTime(val.musik ? 0.75 : 0, ctx.currentTime, 0.05); ljudUt.gain.setTargetAtTime(val.ljud ? 0.6 : 0, ctx.currentTime, 0.02); } }

  // Ett ljud: volymkurva + valfritt filter + eko
  function rost(t, slut, topp, o = {}) {
    const g = ctx.createGain(), mal = o.mal || musikUt; let inn = g;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(topp, t + (o.att || 0.01));
    if (o.halls) { g.gain.setValueAtTime(topp, Math.max(t + (o.att || 0.01), slut - (o.slapp || 0.08))); g.gain.linearRampToValueAtTime(0.0001, slut + 0.02); }
    else g.gain.exponentialRampToValueAtTime(0.0005, slut);
    if (o.lp) { const f = ctx.createBiquadFilter(); f.type = o.ftyp || "lowpass"; f.frequency.value = o.lp; f.Q.value = o.q || 0.7; f.connect(g); inn = f; }
    if (o.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p); p.connect(mal); } else g.connect(mal);
    if (o.eko) { const e = ctx.createGain(); e.gain.value = o.eko; g.connect(e); e.connect(eko); }
    return inn;
  }
  function osc(typ, f, t, slut, till, o = {}) {
    const a = ctx.createOscillator(); a.type = typ; a.frequency.setValueAtTime(f, t); if (o.till) a.frequency.exponentialRampToValueAtTime(o.till, slut);
    if (o.det) a.detune.value = o.det;
    if (o.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.vibF || 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vib, t + 0.25); l.connect(lg); lg.connect(a.detune); l.start(t); l.stop(slut + 0.05); }
    let m = till; if (o.niva) { m = ctx.createGain(); m.gain.value = o.niva; m.connect(till); }
    a.connect(m); a.start(t); a.stop(slut + 0.05);
  }
  function brusa(t, langd, topp, o) { const g = rost(t, t + langd, topp, o), s = ctx.createBufferSource(); s.buffer = brus; s.loop = true; s.connect(g); s.start(t, Math.random() * 0.5); s.stop(t + langd + 0.05); }

  const INST = {
    flojt(m, t, d) { const f = hz(m), g = rost(t, t + d, 0.2, { att: 0.05, halls: 1, eko: 0.5, pan: 0.12 }); osc("sine", f, t, t + d, g, { vib: 12 }); osc("triangle", f, t, t + d, g, { vib: 12, niva: 0.35 }); osc("sine", f * 2, t, t + d, g, { niva: 0.12 }); brusa(t, Math.min(d, 0.12), 0.025, { lp: f * 2, ftyp: "bandpass", q: 2 }); },
    klocka(m, t, d) { const f = hz(m), s = t + Math.max(1.4, d + 0.8); for (const [k, n, l] of [[1, 0.2, 1], [2.01, 0.07, 0.7], [3.02, 0.045, 0.45], [5.4, 0.02, 0.2]]) osc("sine", f * k, t, t + (s - t) * l, rost(t, t + (s - t) * l, n, { att: 0.003, eko: 0.5, pan: 0.1 })); },
    dragspel(m, t, d) { const f = hz(m), g = rost(t, t + d, 0.075, { att: 0.04, halls: 1, lp: 2600, eko: 0.25, pan: 0.1 }); osc("square", f, t, t + d, g, { det: -7, niva: 0.6 }); osc("sawtooth", f, t, t + d, g, { det: 7 }); osc("sawtooth", f / 2, t, t + d, g, { niva: 0.35 }); },
    klarinett(m, t, d) { const f = hz(m), g = rost(t, t + d * 0.92, 0.13, { att: 0.03, halls: 1, lp: 1500, eko: 0.35, pan: -0.1 }); osc("square", f, t, t + d, g, { niva: 0.7, vib: 7 }); osc("sine", f, t, t + d, g, { niva: 0.6 }); },
    fela(m, t, d) { const f = hz(m), g = rost(t, t + d, 0.095, { att: 0.035, halls: 1, slapp: 0.05, lp: 3200, eko: 0.4, pan: 0.1 }); osc("sawtooth", f, t, t + d, g, { vib: d > 0.3 ? 14 : 4, det: -4 }); osc("sawtooth", f, t, t + d, g, { det: 5, niva: 0.6 }); osc("triangle", f * 2, t, t + d, g, { niva: 0.25 }); },
    strakar(m, t, d) { const f = hz(m), g = rost(t, t + d, 0.075, { att: 0.05, halls: 1, lp: 3600, eko: 0.55 }); for (const de of [-9, 0, 9]) osc("sawtooth", f, t, t + d, g, { det: de, vib: 10 }); osc("sawtooth", f / 2, t, t + d, g, { niva: 0.5 }); INST.klocka(m + 12, t, 0.2); },
    plock(m, t, d, niva = 0.12, pan = -0.25) { const f = hz(m), s = t + Math.max(0.5, d); osc("triangle", f, t, s, rost(t, s, niva, { att: 0.004, eko: 0.3, pan })); osc("sine", f * 2, t, t + 0.25, rost(t, t + 0.25, niva * 0.35, { att: 0.003, pan })); },
    bas(m, t, d) { const f = hz(m), g = rost(t, t + d, 0.24, { att: 0.012, lp: 520 }); osc("triangle", f, t, t + d, g); osc("sine", f, t, t + d, g, { niva: 0.7 }); },
    matta(m, t, d) { const f = hz(m), g = rost(t, t + d, 0.026, { att: 0.35, halls: 1, slapp: 0.35, lp: 900, eko: 0.6 }); osc("sawtooth", f, t, t + d, g, { det: -8 }); osc("sawtooth", f, t, t + d, g, { det: 8 }); },
    trumma(t, n = 0.4) { osc("sine", 120, t, t + 0.18, rost(t, t + 0.18, n, { att: 0.003 }), { till: 46 }); },
    vispa(t, n = 0.06) { brusa(t, 0.09, n, { lp: 5200, ftyp: "bandpass", q: 0.8, pan: 0.2 }); },
    bjallra(t, n = 0.03) { for (const f of [4200, 5570, 6890]) osc("sine", f, t, t + 0.12, rost(t, t + 0.12, n * 0.5, { att: 0.002, pan: 0.3 })); brusa(t, 0.05, n, { lp: 8000, ftyp: "highpass", pan: 0.3 }); },
  };
  // Kompet: vad som spelas på varje åttondel
  const KOMP = {
    harpa(c, e, i, t, n, l) { const b = 48 + c[0], tak = [0, 7, 12, 12 + c[1] - c[0], 19, 12 + c[1] - c[0], 12, 7]; INST.plock(b + tak[i % (l.takt === 6 ? 6 : 8)], t, e * 3, 0.1); if (i === 0) { INST.bas(b - 12, t, e * l.takt * 0.8); if (n) for (const k of c) INST.matta(60 + k, t, e * l.takt); } if (n > 0 && i % 2 === 0) INST.bjallra(t, 0.018); if (n > 1 && i % 4 === 0) INST.trumma(t, 0.28); },
    gang(c, e, i, t, n) { if (i % 4 === 0) INST.bas(36 + c[i === 4 ? 2 : 0], t, e * 1.7); if (i % 4 === 2) for (const k of c) INST.plock(60 + k, t, e * 2, 0.06); if (n > 0) { if (i % 4 === 0) INST.trumma(t, 0.3); if (i % 2) INST.vispa(t, 0.03); } if (n > 1) INST.plock(72 + c[i % 3], t, e, 0.045, 0.35); },
    vals(c, e, i, t, n) { if (i === 0) { INST.bas(36 + c[0], t, e * 3); if (n) INST.trumma(t, 0.26); if (n > 1) for (const k of c) INST.matta(60 + k, t, e * 6); } if (i === 2 || i === 4) { for (const k of c) INST.plock(60 + k, t, e * 2, 0.06); if (n) INST.vispa(t, 0.045); } if (n > 1 && i % 2) INST.bjallra(t, 0.016); },
    smyg(c, e, i, t, n) { if (i % 2 === 0) INST.plock(36 + (i % 4 ? c[2] : c[0]), t, e * 1.5, 0.22, 0); if (i % 4 === 3) INST.plock(60 + c[1], t, e, 0.07); if (n > 0) { if (i % 4 === 0) INST.trumma(t, 0.36); if (i % 4 === 2) INST.vispa(t, 0.05); } if (n > 1 && i % 2) INST.plock(72 + c[(i >> 1) % 3], t, e * 0.8, 0.05, 0.4); },
    jigg(c, e, i, t, n) { if (i % 3 === 0) INST.bas(36 + c[i ? 2 : 0], t, e * 2.2); if (i % 3 === 2) for (const k of c) INST.plock(60 + k, t, e * 1.5, 0.055); if (n > 0) { if (i % 3 === 0) INST.trumma(t, 0.34); else INST.vispa(t, i % 3 === 2 ? 0.05 : 0.025); } if (n > 1 && i === 0) for (const k of c) INST.matta(60 + k, t, e * 6); },
    polska(c, e, i, t, n) { if (i === 0 || i === 4) { INST.bas(36 + c[i ? 2 : 0], t, e * 1.8); if (n > 0) INST.trumma(t, 0.38); } if (i === 2) for (const k of c) INST.plock(60 + k, t, e * 2, 0.06); if (i === 0) { INST.matta(48 + c[0], t, e * 6); INST.matta(48 + c[2], t, e * 6); } if (n > 0 && i % 2 === 0) INST.bjallra(t, 0.028); if (n > 1 && i % 2) INST.vispa(t, 0.03); },
    galopp(c, e, i, t, n) { if (i % 4 !== 1) INST.bas(36 + c[0], t, e * 0.9); if (i === 0) for (const k of c) INST.matta(60 + k, t, e * 8); INST.plock(60 + c[[0, 1, 2, 1][i % 4]], t, e * 2, 0.06); if (n > 0) { if (i % 4 !== 1) INST.trumma(t, i % 4 === 0 ? 0.42 : 0.2); if (i % 4 === 2) INST.vispa(t, 0.08); } if (n > 1) INST.bjallra(t, i % 2 ? 0.014 : 0.026); },
  };

  function forbered(l) { const o = []; for (const d of "AABB") l[d].split("|").forEach((tk, i) => { let p = 0; const c = ackord(l["ackord" + d].split(" ")[i]); const noter = tolka(tk).map((q) => { const r = { ...q, p }; p += q.langd; return r; }); o.push({ c, noter }); }); return o; }
  function speltakt(l, tk, t, niva) {
    const e = 60 / l.fart;
    for (const q of tk.noter) if (q.ton) INST[l.inst](q.ton, t + q.p * e, q.langd * e * 0.96);
    for (let i = 0; i < l.takt; i++) KOMP[l.stil](tk.c, e, i, t + i * e, niva, l);
    return e * l.takt;
  }
  function tick() { while (lat && nastaT < ctx.currentTime + 0.35) { if (nastaT < ctx.currentTime) nastaT = ctx.currentTime + 0.05; nastaT += speltakt(lat, stycke[taktNr % stycke.length], nastaT, lagen); taktNr++; } }

  const M = {
    LATAR, tolka, val,
    // Måste anropas från en knapptryckning, annars tillåter webbläsaren inget ljud.
    vack() { if (!ctx) { const A = root.AudioContext || root.webkitAudioContext; if (!A) return; try { koppla(new A()); } catch { ctx = null; return; } } if (ctx.state !== "running") ctx.resume().catch(() => {}); },
    spela(id, niva = 0) { if (!ctx) return; if (lat === LATAR[id]) { lagen = niva; return; } M.tyst(); lat = LATAR[id]; stycke = forbered(lat); lagen = niva; taktNr = 0; nastaT = ctx.currentTime + 0.12; musikUt.gain.cancelScheduledValues(ctx.currentTime); nivaer(); timer = setInterval(tick, 60); tick(); },
    niva(n) { lagen = n; },
    tyst() { clearInterval(timer); timer = null; lat = null; if (ctx) { // tona bort det som redan är schemalagt
      const g = musikUt; g.gain.setTargetAtTime(0, ctx.currentTime, 0.06); setTimeout(() => g.disconnect(), 500); musikUt = ctx.createGain(); musikUt.connect(ut); const eg = ctx.createGain(); eg.gain.value = 0.5; eko.disconnect(); eko.connect(eg); eg.connect(musikUt); nivaer(); } },
    paus(p) { if (ctx) (p ? ctx.suspend() : ctx.resume()).catch(() => {}); },
    stall(v) { Object.assign(val, v); nivaer(); },
    ljud(typ, k = 0) {
      if (!ctx || !val.ljud || ctx.state !== "running") return;
      const t = ctx.currentTime + 0.005, mal = ljudUt, r = (d, n, o) => rost(t, t + d, n, { mal, ...o });
      if (typ === "stoft") { const f = hz(76 + [0, 2, 4, 7, 9, 12, 14, 16][k % 8]); osc("sine", f, t, t + 0.22, r(0.22, 0.13, { att: 0.003 })); osc("sine", f * 2, t, t + 0.12, r(0.12, 0.05, { att: 0.003 })); }
      if (typ === "hopp") osc("sine", 300, t, t + 0.18, r(0.18, 0.2), { till: 620 });
      if (typ === "hopp2") { osc("sine", 460, t, t + 0.22, r(0.22, 0.18), { till: 980 }); osc("triangle", 920, t, t + 0.25, r(0.25, 0.06), { till: 1900 }); }
      if (typ === "land") brusa(t, 0.08, 0.1, { mal, lp: 700 });
      if (typ === "stot") { brusa(t, 0.34, 0.24, { mal, lp: 1800, ftyp: "bandpass", q: 1 }); osc("sawtooth", 240, t, t + 0.3, r(0.3, 0.09, { lp: 1800 }), { till: 900 }); }
      if (typ === "kross") { brusa(t, 0.3, 0.3, { mal, lp: 3400, ftyp: "highpass" }); for (const f of [1900, 2600, 3300]) osc("sine", f * (0.9 + Math.random() * 0.2), t, t + 0.4, r(0.4, 0.06)); }
      if (typ === "troll") { osc("square", 210, t, t + 0.25, r(0.25, 0.13, { lp: 900 }), { till: 90 }); osc("sine", 380, t, t + 0.2, r(0.2, 0.16), { till: 760 }); }
      if (typ === "studs") osc("sine", 170, t, t + 0.36, r(0.36, 0.3), { till: 880 });
      if (typ === "aj") { osc("triangle", 520, t, t + 0.32, r(0.32, 0.24), { till: 170 }); brusa(t, 0.12, 0.12, { mal, lp: 900 }); }
      if (typ === "plask") brusa(t, 0.5, 0.25, { mal, lp: 1100 });
      if (typ === "kristall" || typ === "hjarta" || typ === "port" || typ === "mal") { const n = { kristall: [72, 76, 79, 84, 88], hjarta: [72, 77, 81], port: [67, 74, 79, 83], mal: [67, 72, 76, 79, 84, 88, 91] }[typ];
        n.forEach((m, i) => { const q = t + i * 0.085; osc("sine", hz(m), q, q + 0.7, rost(q, q + 0.7, 0.14, { mal, att: 0.004 })); osc("sine", hz(m) * 2.01, q, q + 0.4, rost(q, q + 0.4, 0.05, { mal, att: 0.004 })); }); }
    },
    // För kontroll: spela in en låt snabbt utan högtalare
    async provspela(id, sek, niva = 2) { const spar = [ctx, ut, musikUt, ljudUt, eko, brus]; const c = new OfflineAudioContext(2, 44100 * sek, 44100); koppla(c); const l = LATAR[id], st = forbered(l); let t = 0.1, i = 0; while (t < sek) t += speltakt(l, st[i++ % st.length], t, niva); const buf = await c.startRendering(); [ctx, ut, musikUt, ljudUt, eko, brus] = spar; return buf; },
  };
  root.ENH_MUSIK = M;
})(typeof window === "undefined" ? globalThis : window);

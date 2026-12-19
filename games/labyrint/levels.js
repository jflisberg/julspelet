// Banor för Pepparkakslabyrinten. # vägg, . gång, S start, M mål (pepparkakshus), K nyckel, D dörr, F räv (går fram och tillbaka i sidled)
window.LAB_BANOR = [
  { namn: "Första promenaden", karta: [
    "#########",
    "#S..#...#",
    "#.#.#.#.#",
    "#.#...#.#",
    "#.#####.#",
    "#......M#",
    "#########"] },
  { namn: "Den låsta grinden", karta: [
    "###########",
    "#S....#...#",
    "#.###.#.#.#",
    "#..K#...#.#",
    "#########.#",
    "#M..D.....#",
    "###########"] },
  { namn: "Rävens gång", karta: [
    "###########",
    "#S........#",
    "#.#.#.#.#.#",
    "#F........#",
    "#.#.#.#.#.#",
    "#........M#",
    "###########"] },
  { namn: "Två nycklar", karta: [
    "#############",
    "#S..#....K..#",
    "#.#.#.####.##",
    "#.#...#F....#",
    "#.#####.###.#",
    "#K..D...#M..#",
    "#####.###D#.#",
    "#...........#",
    "#############"] },
  { namn: "Tomtens trädgård", karta: [
    "#############",
    "#S....#....K#",
    "#.###.#.###.#",
    "#F..........#",
    "###.#.###.#.#",
    "#K#.#.#M#.#.#",
    "#.#.#.#D#.#.#",
    "#....F......#",
    "#.###.###.#.#",
    "#...#...D...#",
    "#############"] },
];

// Spellogik (delas med testerna)
window.LAB = {
  tolka(bana) {
    const g = bana.karta.map((r) => r.split(""));
    let start = null; const rav = [];
    g.forEach((r, y) => r.forEach((c, x) => {
      if (c === "S") { start = { x, y }; r[x] = "."; }
      if (c === "F") { rav.push({ x, y, dx: 1 }); r[x] = "."; }
    }));
    return { g, w: g[0].length, h: g.length, start };
  },
  ny(bana) {
    const t = LAB.tolka(bana);
    const rav = [];
    bana.karta.forEach((r, y) => r.split("").forEach((c, x) => { if (c === "F") rav.push({ x, y, dx: 1 }); }));
    return { x: t.start.x, y: t.start.y, nycklar: 0, tagna: [], oppna: [], rav, drag: 0, fangad: 0, klar: false, hand: "" };
  },
  cell(bana, x, y) { const r = bana.karta[y]; return r ? r[x] || "#" : "#"; },
  steg(bana, s0, dx, dy) {
    if (s0.klar) return s0;
    const s = JSON.parse(JSON.stringify(s0)); s.hand = "";
    const id = (x, y) => x + "," + y;
    const blockerar = (x, y) => { const c = LAB.cell(bana, x, y); return c === "#" || (c === "D" && !s.oppna.includes(id(x, y))); };
    const px = s.x, py = s.y;
    if (dx || dy) {
      const nx = s.x + dx, ny = s.y + dy, c = LAB.cell(bana, nx, ny);
      if (c === "#") { s.hand = "vagg"; return s; }
      if (c === "D" && !s.oppna.includes(id(nx, ny))) {
        if (s.nycklar > 0) { s.nycklar--; s.oppna.push(id(nx, ny)); s.hand = "dorr"; }
        else { s.hand = "last"; return s; }
      }
      s.x = nx; s.y = ny;
      if (c === "K" && !s.tagna.includes(id(nx, ny))) { s.tagna.push(id(nx, ny)); s.nycklar++; s.hand = "nyckel"; }
    }
    s.drag++;
    const gamla = s.rav.map((f) => ({ x: f.x, y: f.y }));
    s.rav.forEach((f) => {
      if (blockerar(f.x + f.dx, f.y)) f.dx = -f.dx;
      if (!blockerar(f.x + f.dx, f.y)) f.x += f.dx;
    });
    const traff = s.rav.some((f, i) => (f.x === s.x && f.y === s.y) || (gamla[i].x === s.x && gamla[i].y === s.y && f.x === px && f.y === py));
    if (traff) {
      const st = LAB.tolka(bana).start; s.x = st.x; s.y = st.y; s.fangad++; s.hand = "fangad";
      return s;
    }
    if (LAB.cell(bana, s.x, s.y) === "M") { s.klar = true; s.hand = "klar"; }
    return s;
  },
};

// Kontrollerar banorna och musiken i Lund till Kebnekaise. En sökning spelar varje bana i alla
// tre svårighetsgrader och letar efter ett sätt att klara den utan att ta skada.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const win = {};
for (const f of ["banor.js", "motor.js", "musik.js"]) new Function("window", readFileSync(new URL(`../games/enhorning/${f}`, import.meta.url), "utf8"))(win);
const { ENH, ENH_BANOR: BANOR, ENH_MUSIK: MUSIK } = win;
const VAL = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 0, 1]]; // [håll in, nytt hopp, stöt]
const BIT = 9; // antal fysiksteg mellan valen

// Djupet först, med minne över lägen som inte leder någonstans.
function sok(b, start, mal, granse) {
  const dott = new Set(), stig = [{ s: start, i: 0 }];
  const nyckel = (s) => [Math.round(s.x / 5), Math.round(s.y / 6), Math.round(s.vy / 60), s.hopp, s.mark ? 1 : 0, Math.round(s.stot * 20), Math.round(s.stotVila * 10), [...s.krossade].slice(-2)].join();
  let varv = 0;
  while (stig.length) {
    if (++varv > 400000) return null;
    const n = stig[stig.length - 1];
    if (n.i >= VAL.length) { dott.add(nyckel(n.s)); stig.pop(); continue; }
    const [hopp, tryck, stot] = VAL[n.i++];
    if (tryck && n.s.hopp >= 2) continue;
    if (stot && n.s.stotVila > 0) continue;
    const s = ENH.kopia(n.s);
    for (let k = 0; k < BIT; k++) ENH.steg(b, s, { hopp, tryck: tryck && k === 0, stot: stot && k === 0 });
    if (s.traffar) continue;
    if (mal(s)) return s;
    if (s.x > granse || dott.has(nyckel(s))) continue;
    stig.push({ s, i: 0 });
  }
  return null;
}

test("åtta banor med egna namn, texter och tre kristaller var", () => {
  assert.equal(BANOR.length, 8);
  assert.equal(new Set(BANOR.map((b) => b.id)).size, 8);
  for (const b of BANOR) {
    for (const f of ["namn", "plats", "intro", "fakta", "farg", "kristall"]) assert.ok(b[f], `${b.id}: ${f} saknas`);
    for (const lage of Object.keys(ENH.LAGEN)) {
      const n = ENH.bygg(b, lage);
      assert.equal(n.kristaller.length, 3, `${b.id} ${lage}: ${n.kristaller.length} kristaller`);
      assert.equal(n.portar.length, 2, `${b.id} ${lage}: portar`);
    }
  }
});

for (const lage of Object.keys(ENH.LAGEN)) {
  test(`${lage}: varje bana går att klara utan skada, och varje kristall går att nå`, () => {
    for (const bana of BANOR) {
      const b = ENH.bygg(bana, lage);
      assert.ok(sok(b, ENH.ny(b), (s) => s.klar, Infinity), `${bana.id}: hittade ingen väg i mål`);
      b.kristaller.forEach((k, i) => {
        // Börja på marken strax före kristallen
        let x = k.x - 1.9 * b.v; while (ENH.iGrop(b, x) || b.hinder.some((o) => Math.abs(o.x - x) < 90)) x -= 20;
        const s = ENH.ny(b); s.x = x; s.y = ENH.markY(b, x);
        assert.ok(sok(b, s, (q) => q.kristaller[i], k.x + b.v), `${bana.id}: kristall ${i + 1} går inte att nå`);
      });
    }
  });
}

test("svårare lägen är snabbare, har färre hjärtan och tätare mellan hindren", () => {
  const [a, b, c] = ["lugn", "aventyr", "mastare"].map((l) => ENH.LAGEN[l]);
  assert.ok(a.v < b.v && b.v < c.v && a.hjartan > b.hjartan && b.hjartan > c.hjartan);
  for (const bana of BANOR) {
    const tat = ["lugn", "aventyr", "mastare"].map((l) => { const n = ENH.bygg(bana, l); return n.hinder.length / (n.langd / n.v); });
    assert.ok(tat[0] < tat[1] && tat[1] < tat[2], `${bana.id}: ${tat}`);
  }
});

test("varje bana har en egen melodi, och alla takter går jämnt ut", () => {
  assert.equal(new Set(BANOR.map((b) => JSON.stringify(MUSIK.LATAR[b.id].A))).size, 8);
  for (const [id, l] of Object.entries(MUSIK.LATAR)) for (const del of ["A", "B"]) {
    const takter = l[del].split("|");
    assert.equal(takter.length, l["ackord" + del].split(" ").length, `${id} ${del}: antal ackord`);
    takter.forEach((t, i) => assert.equal(MUSIK.tolka(t).reduce((n, q) => n + q.langd, 0), l.takt, `${id} ${del} takt ${i + 1}`));
  }
});

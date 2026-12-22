// Kontrollerar frågekorten i Lyktfärden. Kör: npm test (kräver bara Node, inga paket).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const win = {};
new Function("window", readFileSync(new URL("../games/lyktfarden/kort.js", import.meta.url), "utf8"))(win);
const KAT = win.LYKT_KATEGORIER, KORT = win.LYKT_KORT;
const alla = Object.entries(KORT).flatMap(([kat, lista]) => lista.map((c, i) => ({ id: `${kat}-${i + 1}`, kat, c })));
const norm = (s) => s.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

test("minst 120 kort, jämnt fördelade över kategorierna", () => {
  assert.ok(alla.length >= 120, `bara ${alla.length} kort`);
  const antal = KAT.map((k) => (KORT[k.id] || []).length);
  assert.ok(Math.max(...antal) - Math.min(...antal) <= 2, `ojämnt: ${antal}`);
});

test("varje kort hör till en känd kategori, och varje kategori har namn, ikon och färg", () => {
  const ids = KAT.map((k) => k.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const k of KAT) assert.ok(k.namn && k.ik && /^#[0-9a-f]{6}$/.test(k.farg), k.id);
  for (const { id, kat } of alla) assert.ok(ids.includes(kat), `${id}: okänd kategori`);
});

test("varje kort har både barn- och vuxenfråga med fråga, svar och två andra alternativ", () => {
  for (const { id, c } of alla) {
    assert.deepEqual(Object.keys(c).sort(), ["b", "v"], id);
    for (const niva of ["b", "v"]) {
      const q = c[niva];
      assert.ok(Array.isArray(q) && q.length === 4, `${id} ${niva}: ska ha fråga och tre alternativ`);
      for (const t of q) assert.ok(typeof t === "string" && t.trim() && t === t.trim(), `${id} ${niva}: tom text eller extra mellanslag`);
      assert.match(q[0], /\?$/, `${id} ${niva}: frågan ska sluta med frågetecken`);
      assert.equal(new Set(q.slice(1).map(norm)).size, 3, `${id} ${niva}: samma alternativ två gånger`);
    }
  }
});

test("inga dubbletter bland frågorna", () => {
  const sedda = new Map();
  for (const { id, c } of alla) for (const niva of ["b", "v"]) {
    const n = norm(c[niva][0]);
    assert.ok(!sedda.has(n), `${id} ${niva} är samma fråga som ${sedda.get(n)}`);
    sedda.set(n, `${id} ${niva}`);
  }
});

test("svaret avslöjas inte i själva frågan", () => {
  for (const { id, c } of alla) for (const niva of ["b", "v"])
    assert.ok(!` ${norm(c[niva][0])} `.includes(` ${norm(c[niva][1])} `), `${id} ${niva}`);
});

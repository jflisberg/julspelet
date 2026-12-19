// Julspelet – delad speldata per lag och spel.
// GET  /api/state?team=<lag>&game=<spel>          -> { doc, ver }
// POST /api/state  { team, game, set: { nyckel: värde | null } } -> { doc, ver }
// Data slås ihop nyckel för nyckel (null tar bort en nyckel). Senaste skrivning per nyckel vinner.
import { getStore } from "@netlify/blobs";

const SLUG = /^[a-z0-9][a-z0-9-]{0,39}$/;
const MAX_BYTES = 200_000;
const MAX_KEYS = 400;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export default async (req) => {
  const store = getStore({ name: "julspel", consistency: "strong" });
  try {
    if (req.method === "GET") {
      const u = new URL(req.url);
      const team = u.searchParams.get("team") || "";
      const game = u.searchParams.get("game") || "";
      if (!SLUG.test(team) || !SLUG.test(game)) return json({ error: "ogiltigt lag eller spel" }, 400);
      const cur = await store.get(`${team}/${game}`, { type: "json" });
      return json(cur || { doc: {}, ver: 0 });
    }

    if (req.method === "POST") {
      let body;
      try { body = await req.json(); } catch { return json({ error: "ogiltig JSON" }, 400); }
      const { team, game, set } = body || {};
      if (!SLUG.test(team || "") || !SLUG.test(game || "")) return json({ error: "ogiltigt lag eller spel" }, 400);
      if (!set || typeof set !== "object" || Array.isArray(set)) return json({ error: "set saknas" }, 400);
      const key = `${team}/${game}`;

      // Villkorlig skrivning med etag, försök igen vid krock.
      for (let i = 0; i < 6; i++) {
        const cur = await store.getWithMetadata(key, { type: "json" });
        const prev = cur?.data || { doc: {}, ver: 0 };
        const doc = { ...prev.doc };
        for (const [k, v] of Object.entries(set)) {
          if (typeof k !== "string" || k.length > 80) continue;
          if (v === null) delete doc[k];
          else doc[k] = v;
        }
        if (Object.keys(doc).length > MAX_KEYS) return json({ error: "för många nycklar" }, 413);
        const next = { doc, ver: (prev.ver || 0) + 1, at: Date.now() };
        if (JSON.stringify(next).length > MAX_BYTES) return json({ error: "för mycket data" }, 413);
        const opts = cur?.etag ? { onlyIfMatch: cur.etag } : { onlyIfNew: true };
        const res = await store.setJSON(key, next, opts);
        if (res?.modified !== false) return json(next);
        await new Promise((r) => setTimeout(r, 40 + Math.random() * 120));
      }
      return json({ error: "upptaget, försök igen" }, 409);
    }

    return json({ error: "metod stöds inte" }, 405);
  } catch (err) {
    console.error(err);
    return json({ error: "serverfel" }, 500);
  }
};

export const config = { path: "/api/state" };

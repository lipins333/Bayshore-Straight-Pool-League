// Shared storage for the Bayshore Straight Pool League site, using Netlify Blobs.
// GET  /api/league?core=<etag>&news=<etag>  -> anyone can read (the website itself)
// PUT  /api/league?part=core|news           -> anyone can save while NEED_KEY is false
import { getStore } from "@netlify/blobs";

// Sync key switch. false = no key needed to save changes.
// To bring the key back: set this to true here AND NEED_KEY=true in public/index.html
// (the key itself is the LEAGUE_KEY environment variable in Netlify).
const NEED_KEY = false;

const PARTS = ["core", "news"];
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export default async (req) => {
  const store = getStore({ name: "bayshore-league", consistency: "strong" });
  const url = new URL(req.url);

  if (req.method === "GET") {
    const out = {};
    for (const p of PARTS) {
      const have = url.searchParams.get(p) || "";
      const meta = await store.getMetadata(p);
      if (!meta) { out[p] = { etag: null, data: null, fresh: false }; continue; }
      if (have && meta.etag === have) { out[p] = { etag: meta.etag, data: null, fresh: true }; continue; }
      const e = await store.getWithMetadata(p, { type: "text" });
      out[p] = e ? { etag: e.etag, data: JSON.parse(e.data), fresh: false } : { etag: null, data: null, fresh: false };
    }
    return json(out);
  }

  if (req.method === "PUT") {
    const part = url.searchParams.get("part");
    if (!PARTS.includes(part)) return json({ error: "unknown part" }, 400);
    const key = process.env.LEAGUE_KEY;
    if (NEED_KEY && (!key || req.headers.get("x-league-key") !== key)) return json({ error: "unauthorized" }, 401);
    let body;
    try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
    if (!body || typeof body.data !== "object" || body.data === null) return json({ error: "no data" }, 400);
    // Only write if nobody else has written since this device last looked.
    const cond = body.etag ? { onlyIfMatch: body.etag } : { onlyIfNew: true };
    const r = await store.set(part, JSON.stringify(body.data), cond);
    if (!r.modified) {
      const e = await store.getWithMetadata(part, { type: "text" });
      return json({ conflict: true, etag: e ? e.etag : null, data: e ? JSON.parse(e.data) : null }, 409);
    }
    return json({ etag: r.etag });
  }

  return json({ error: "method not allowed" }, 405);
};

export const config = { path: "/api/league" };

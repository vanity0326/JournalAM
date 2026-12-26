import { getStore } from "@netlify/blobs";

export default async (req) => {
  const expectedPin = process.env.JOURNAL_PIN;
  if (!expectedPin) {
    return new Response(JSON.stringify({ error: "JOURNAL_PIN is not configured." }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }

  if ((req.headers.get("x-journal-pin") || "") !== expectedPin) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }

  const store = getStore({ name: "personal-journal", consistency: "strong" });
  if (req.method === "GET") {
    const legacy = await store.get("entries", { type: "json" });
    const { blobs } = await store.list({ prefix: "entry/" });
    const stored = await Promise.all(blobs.map(({ key }) => store.get(key, { type: "json" })));
    const byId = new Map((legacy || []).map((entry) => [entry.id, entry]));
    for (const entry of stored) if (entry?.id) byId.set(entry.id, entry);
    return new Response(JSON.stringify({ entries: [...byId.values()], legacy: Boolean(legacy) }), {
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
    });
  }

  if (req.method === "POST") {
    const body = await req.json();
    const entries = Array.isArray(body.entries) ? body.entries : (body.entry ? [body.entry] : null);
    if (!entries || entries.some((entry) => !entry?.id)) {
      return new Response(JSON.stringify({ error: "Send an entry or an entries array with IDs." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    for (const entry of entries) await store.setJSON(`entry/${entry.id}`, entry);
    return new Response(JSON.stringify({ ok: true, count: entries.length }), {
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
    });
  }

  if (req.method === "DELETE") {
    const body = await req.json();
    if (body.legacy === true) await store.delete("entries");
    else if (typeof body.id === "string") await store.delete(`entry/${body.id}`);
    else return new Response(JSON.stringify({ error: "Send an entry ID." }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
    return new Response(JSON.stringify({ ok: true }), {
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
    });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config = { path: "/api/entries" };

// RIGHETTO IMMOBILIARE - Link firmato per i file nel bucket PRIVATO Backblaze B2
// Solo l'admin loggato (ADMIN_UID) ottiene un link; il link scade dopo 10 minuti e vale solo per quel file.
// Deploy: supabase functions deploy b2-link
// Secrets: ADMIN_UID, B2_KEY_ID, B2_APP_KEY (chiave B2 sola lettura con shareFiles), B2_BUCKET (righetto-documenti-privati-2026)
// Uso (POST JSON, header Authorization: Bearer <sessione admin>): {"key":"vecchio-sistema-clienti/123/file.pdf"} -> {"url":"https://..."}
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

async function isAdmin(req: Request): Promise<boolean> {
  const adminUid = (Deno.env.get("ADMIN_UID") || "").trim();
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!adminUid || !token) return false;
  try {
    const r = await fetch((Deno.env.get("SUPABASE_URL") ?? "") + "/auth/v1/user", {
      headers: { Authorization: "Bearer " + token, apikey: Deno.env.get("SUPABASE_ANON_KEY") ?? "" },
    });
    if (!r.ok) return false;
    const u = await r.json();
    return !!u && u.id === adminUid;
  } catch (_) { return false; }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "metodo non valido" }, 405);
  if (!(await isAdmin(req))) return json({ error: "non autorizzato" }, 401);

  const kid = (Deno.env.get("B2_KEY_ID") || "").trim();
  const app = (Deno.env.get("B2_APP_KEY") || "").trim();
  const bucket = (Deno.env.get("B2_BUCKET") || "righetto-documenti-privati-2026").trim();
  if (!kid || !app) return json({ error: "chiave archivio non configurata" }, 500);

  let body: { key?: string };
  try { body = await req.json(); } catch (_) { return json({ error: "richiesta non valida" }, 400); }
  const key = String(body.key || "");
  if (!/^(vecchio-sistema|vecchio-sistema-clienti)\/[^\/]+\/[^\/]+$/.test(key) || key.includes("..") || key.length > 300) {
    return json({ error: "file non valido" }, 400);
  }

  const a = await fetch("https://api.backblazeb2.com/b2api/v3/b2_authorize_account", {
    headers: { Authorization: "Basic " + btoa(kid + ":" + app) },
  });
  if (!a.ok) return json({ error: "archivio non raggiungibile (" + a.status + ")" }, 502);
  const auth = await a.json();
  const api = auth.apiInfo.storageApi;
  const bucketId = api.bucketId || (api.allowed && api.allowed.buckets && api.allowed.buckets[0] && api.allowed.buckets[0].id);
  const g = await fetch(api.apiUrl + "/b2api/v3/b2_get_download_authorization", {
    method: "POST",
    headers: { Authorization: auth.authorizationToken },
    body: JSON.stringify({ bucketId, fileNamePrefix: key, validDurationInSeconds: 600 }),
  });
  if (!g.ok) return json({ error: "autorizzazione negata (" + g.status + ")" }, 502);
  const d = await g.json();
  const url = api.downloadUrl + "/file/" + bucket + "/" + key.split("/").map(encodeURIComponent).join("/") +
    "?Authorization=" + encodeURIComponent(d.authorizationToken);
  return json({ url, scade_secondi: 600 });
});

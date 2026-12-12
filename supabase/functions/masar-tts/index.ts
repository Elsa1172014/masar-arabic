// masar-tts: returns a playable MP3 URL for a listening passage. Text comes only from the
// masar_audio table (keys inserted by the platform), so callers cannot synthesise arbitrary text.
// First request generates the clip with a neural Arabic voice and caches it in the public
// "masar-audio" bucket; later requests return the cached file.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import { MsEdgeTTS, OUTPUT_FORMAT } from "npm:msedge-tts@2.1.1";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

async function synth(text: string, voice: string): Promise<Uint8Array> {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = await tts.toStream(text, { rate: "-5%" });
  const chunks: Uint8Array[] = [];
  await new Promise<void>((res, rej) => {
    audioStream.on("data", (c: Uint8Array) => chunks.push(c));
    audioStream.on("end", () => res());
    audioStream.on("close", () => res());
    audioStream.on("error", (e: unknown) => rej(e));
  });
  try { tts.close(); } catch (_) { /* ignore */ }
  const n = chunks.reduce((a, c) => a + c.length, 0), out = new Uint8Array(n);
  let o = 0; for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  let key = "";
  try { key = String((await req.json()).key || ""); } catch (_) { return json({ error: "bad_request" }, 400); }
  if (!/^[a-z0-9-]{2,40}$/.test(key)) return json({ error: "bad_key" }, 400);
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: row, error } = await sb.from("masar_audio").select("key,text,voice,path").eq("key", key).maybeSingle();
  if (error) return json({ error: "db" }, 500);
  if (!row) return json({ error: "not_found" }, 404);
  const url = (p: string) => sb.storage.from("masar-audio").getPublicUrl(p).data.publicUrl;
  if (row.path) return json({ url: url(row.path) });
  try {
    const mp3 = await synth(row.text, row.voice);
    if (mp3.length < 2000) throw new Error("empty audio");
    const path = `${key}-${Date.now()}.mp3`;
    const up = await sb.storage.from("masar-audio").upload(path, mp3, { contentType: "audio/mpeg", upsert: true });
    if (up.error) throw up.error;
    await sb.from("masar_audio").update({ path, updated_at: new Date().toISOString() }).eq("key", key);
    return json({ url: url(path) });
  } catch (e) {
    console.error("tts failed", key, String(e));
    return json({ error: "tts_failed" }, 502);
  }
});

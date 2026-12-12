// masar-tts: returns a playable MP3 URL for a listening passage.
// Provider: ElevenLabs (secret ELEVENLABS_API_KEY; optional ELEVENLABS_VOICE_ID / ELEVENLABS_VOICE_ID_2
// for the male/female Fusha voices) or, if absent, Azure AI Speech (AZURE_SPEECH_KEY + AZURE_SPEECH_REGION).
// Each clip is generated ONCE and cached, so the provider quota is spent only once per passage.
// Text comes only from the masar_audio table, so callers cannot synthesise arbitrary text.
// The first request generates the clip and caches it in the public "masar-audio" bucket.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const xmlEsc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function eleven(text: string, female: boolean): Promise<Uint8Array> {
  const key = Deno.env.get("ELEVENLABS_API_KEY")!;
  const vid = (female && Deno.env.get("ELEVENLABS_VOICE_ID_2")) || Deno.env.get("ELEVENLABS_VOICE_ID") || "JBFqnCBsd6RMkjVDRZzb";
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vid}?output_format=mp3_44100_64`, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg" },
    body: JSON.stringify({ text, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.55, similarity_boost: 0.75, style: 0, use_speaker_boost: true } }),
  });
  if (!r.ok) throw new Error(`eleven ${r.status} ${(await r.text()).slice(0, 160)}`);
  return new Uint8Array(await r.arrayBuffer());
}

async function synth(text: string, voice: string): Promise<Uint8Array> {
  if (Deno.env.get("ELEVENLABS_API_KEY")) return eleven(text, /Zariyah|female/i.test(voice));
  const key = Deno.env.get("AZURE_SPEECH_KEY"), region = Deno.env.get("AZURE_SPEECH_REGION");
  if (!key || !region) throw new Error("tts_not_configured");
  const lang = voice.slice(0, 5);
  const ssml = `<speak version="1.0" xml:lang="${lang}"><voice name="${voice}"><prosody rate="-6%">${xmlEsc(text).replace(/\n/g, '<break time="700ms"/>')}</prosody></voice></speak>`;
  const r = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: { "Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3", "User-Agent": "masar-arabic" },
    body: ssml,
  });
  if (!r.ok) throw new Error(`azure ${r.status} ${(await r.text()).slice(0, 120)}`);
  return new Uint8Array(await r.arrayBuffer());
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
  if (row.path) return json({ url: url(row.path), by: Deno.env.get("ELEVENLABS_API_KEY") ? "elevenlabs" : "azure" });
  try {
    const mp3 = await synth(row.text, row.voice);
    if (mp3.length < 2000) throw new Error("empty audio");
    const path = `${key}-${Date.now()}.mp3`;
    const up = await sb.storage.from("masar-audio").upload(path, mp3, { contentType: "audio/mpeg", upsert: true });
    if (up.error) throw up.error;
    await sb.from("masar_audio").update({ path, updated_at: new Date().toISOString() }).eq("key", key);
    return json({ url: url(path), by: Deno.env.get("ELEVENLABS_API_KEY") ? "elevenlabs" : "azure" });
  } catch (e) {
    console.error("tts failed", key, String(e));
    return json({ error: String(e).includes("tts_not_configured") ? "not_configured" : "tts_failed" }, 503);
  }
});

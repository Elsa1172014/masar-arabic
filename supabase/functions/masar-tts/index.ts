// masar-tts: returns a playable MP3 URL for a listening passage. Text comes only from the
// masar_audio table (keys inserted by the platform), so callers cannot synthesise arbitrary text.
// First request generates the clip with a neural Arabic voice and caches it in the public
// "masar-audio" bucket; later requests return the cached file.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
// Edge "read aloud" neural voices over a plain WebSocket (Deno-native; the npm ws client does not run here).

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const EDGE_COPYRIGHT = "Copyright (C) Microsoft Corporation. All rights reserved.";
const SWAP_FIRST_WORD = { swappedWord: 0xEF0569FB, swappedSum: 0x76F50F34, swappedProduct: 0xC3EFEA97 };
const SWAP_SECOND_WORD = { swappedWord: 0xC31713DB, swappedSum: 0x1881CE3C, swappedProduct: 0x35BD1EC9 };
const MIX_FIRST_WORD = [0xCF98B111, 0x87085B9F, 0x12CEB96D, 0x257E1D83];
const MIX_SECOND_WORD = [0xA27416F5, 0xD38396FF, 0x7C932B89, 0xBFA49F69];
async function hashSecMsGecV2(ticksAndToken: string) {
    const message = new TextEncoder().encode(EDGE_COPYRIGHT + ticksAndToken);
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", message));
    return `${toUpperHex(cs64(message, digest))}-${toUpperHex(digest)}`;
}
function cs64(message: Uint8Array, digest: Uint8Array) {
    const digestView = new DataView(digest.buffer, digest.byteOffset, digest.byteLength);
    const firstKey = (digestView.getUint32(0, true) | 1) >>> 0;
    const secondKey = (digestView.getUint32(4, true) | 1) >>> 0;
    // The message is read as little-endian 32-bit word pairs, zero-padded to a whole pair.
    const padded = new Uint8Array(Math.ceil(message.length / 8) * 8);
    padded.set(message);
    const words = new DataView(padded.buffer);
    let swapSum = 0;
    let lastSwap = 0;
    let mix = 0;
    let mixSum = 0;
    for (let offset = 0; offset < padded.length; offset += 8) {
        const firstWord = words.getUint32(offset, true);
        const secondWord = words.getUint32(offset + 4, true);
        const firstSwap = swapTerm(firstWord, firstKey, SWAP_FIRST_WORD);
        lastSwap = swapTerm(secondWord, secondKey, SWAP_SECOND_WORD);
        swapSum = (swapSum + firstSwap + lastSwap) >>> 0;
        mix = swapAndMultiply(Math.imul(mix + firstWord, firstKey), MIX_FIRST_WORD);
        mixSum = (mixSum + mix) >>> 0;
        mix = swapAndMultiply(Math.imul(mix + secondWord, secondKey), MIX_SECOND_WORD);
        mixSum = (mixSum + mix) >>> 0;
    }
    const checksum = new Uint8Array(8);
    const checksumView = new DataView(checksum.buffer);
    checksumView.setUint32(0, lastSwap ^ mix, true);
    checksumView.setUint32(4, swapSum ^ mixSum, true);
    return checksum;
}
function swapTerm(word: number, key: number, multipliers: any) {
    const sum = Math.imul(word, key) + Math.imul(swapHalves(word), multipliers.swappedWord);
    const product = Math.imul(swapHalves(sum), multipliers.swappedSum) >>> 0;
    return (Math.imul(swapHalves(product), multipliers.swappedProduct) + product) >>> 0;
}
function swapAndMultiply(value: number, multipliers: number[]) {
    for (const multiplier of multipliers) {
        value = Math.imul(swapHalves(value), multiplier) >>> 0;
    }
    return value;
}
function swapHalves(value: number) {
    return ((value << 16) | (value >>> 16)) >>> 0;
}
function toUpperHex(bytes: Uint8Array) {
    return Array.from(bytes, (b: number) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

async function secMsGec() {
  const ticks = Math.floor(Date.now() / 1000) + 11644473600, rounded = ticks - (ticks % 300);
  return hashSecMsGecV2(`${rounded * 10000000}${TOKEN}`);
}
const ts = () => new Date().toUTCString().replace("GMT", "GMT+0000 (Coordinated Universal Time)");
const xmlEsc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function synth(text: string, voice: string): Promise<Uint8Array> {
  const url = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TOKEN}&Sec-MS-GEC=${await secMsGec()}&Sec-MS-GEC-Version=2-143.0.3650.96&ConnectionId=${crypto.randomUUID().replace(/-/g, "")}`;
  const headers = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0", "Origin": "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold" };
  // deno-lint-ignore no-explicit-any
  const ws = new (WebSocket as any)(url, { headers });
  ws.binaryType = "arraybuffer";
  const chunks: Uint8Array[] = [];
  const rid = crypto.randomUUID().replace(/-/g, "");
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="ar-AE"><voice name="${voice}"><prosody pitch="+0Hz" rate="-6%" volume="+0%">${xmlEsc(text)}</prosody></voice></speak>`;
  await new Promise<void>((resolve, reject) => {
    const to = setTimeout(() => { try { ws.close(); } catch (_) { /**/ } reject(new Error("timeout")); }, 55000);
    ws.onopen = () => {
      ws.send(`X-Timestamp:${ts()}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}`);
      ws.send(`X-RequestId:${rid}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts()}Z\r\nPath:ssml\r\n\r\n${ssml}`);
    };
    ws.onmessage = (m: MessageEvent) => {
      if (typeof m.data === "string") { if (m.data.includes("Path:turn.end")) { clearTimeout(to); try { ws.close(); } catch (_) { /**/ } resolve(); } return; }
      const b = new Uint8Array(m.data as ArrayBuffer); if (b.length < 2) return;
      const hl = (b[0] << 8) | b[1], head = new TextDecoder().decode(b.subarray(2, 2 + hl));
      if (head.includes("Path:audio")) chunks.push(b.subarray(2 + hl));
    };
    ws.onerror = (e: Event) => { clearTimeout(to); reject(new Error("ws error " + ((e as ErrorEvent).message || ""))); };
    ws.onclose = (e: CloseEvent) => { clearTimeout(to); if (!chunks.length) reject(new Error(`closed ${e.code} ${e.reason}`)); else resolve(); };
  });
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

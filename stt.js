/**
 * stt.js
 * Speech-to-text helper. Prefers FREE Groq (same Whisper model, no billing)
 * when GROQ_API_KEY is set, otherwise falls back to OpenAI Whisper.
 *
 * transcribe(mediaUrl, contentType) -> { text, language } | null
 *
 * Both providers auto-detect the language (we never hardcode it). The media
 * URL is a Twilio-hosted file requiring HTTP Basic auth (Account SID + Token).
 */

// Returns { client, model } for the active provider, or null if none configured.
let cached = null;
function getProvider() {
  if (cached) return cached;
  const OpenAI = require("openai");

  if (process.env.GROQ_API_KEY) {
    cached = {
      client: new OpenAI({
        apiKey: process.env.GROQ_API_KEY,
        baseURL: "https://api.groq.com/openai/v1",
      }),
      model: "whisper-large-v3",
      name: "groq",
    };
  } else if (process.env.OPENAI_API_KEY) {
    cached = {
      client: new OpenAI({ apiKey: process.env.OPENAI_API_KEY }),
      model: "whisper-1",
      name: "openai",
    };
  } else {
    cached = null;
  }
  return cached;
}

function extensionForType(contentType = "") {
  if (contentType.includes("ogg")) return "ogg";
  if (contentType.includes("mpeg") || contentType.includes("mp3")) return "mp3";
  if (contentType.includes("mp4") || contentType.includes("m4a")) return "m4a";
  if (contentType.includes("wav")) return "wav";
  if (contentType.includes("amr")) return "amr";
  return "ogg";
}

async function transcribe(mediaUrl, contentType = "audio/ogg") {
  const provider = getProvider();
  if (!provider || !mediaUrl) return null;

  try {
    // Download the Twilio media (Basic auth with Account SID + Auth Token).
    const sid = process.env.TWILIO_ACCOUNT_SID || "";
    const token = process.env.TWILIO_AUTH_TOKEN || "";
    const authHeader = "Basic " + Buffer.from(`${sid}:${token}`).toString("base64");

    const res = await fetch(mediaUrl, { headers: { Authorization: authHeader } });
    if (!res.ok) {
      console.error(`[stt] media download failed: HTTP ${res.status}`);
      return null;
    }
    const buffer = Buffer.from(await res.arrayBuffer());

    const { toFile } = require("openai");
    const file = await toFile(buffer, `voice.${extensionForType(contentType)}`, {
      type: contentType,
    });

    const result = await provider.client.audio.transcriptions.create({
      model: provider.model,
      file,
      response_format: "verbose_json", // includes detected .language
    });

    return {
      text: (result.text || "").trim(),
      language: (result.language || "").toLowerCase(),
    };
  } catch (err) {
    console.error(`[stt] transcription failed (${provider.name}):`, err.message);
    return null;
  }
}

module.exports = { transcribe };

/**
 * tts.js
 * Text-to-Speech helper with two providers:
 *
 *   - "edge"   (DEFAULT)  Microsoft Edge neural voices — FREE, no API key,
 *               supports all 7 languages. Used unless you opt into OpenAI.
 *   - "openai"            OpenAI tts-1 (voice "shimmer"). Needs OPENAI_API_KEY
 *               and a funded account. Set TTS_PROVIDER=openai to use it.
 *
 * speak(text, lang) -> writes an mp3 into public/audio/ and returns its public
 *                      URL (BASE_URL + /audio/<id>.mp3), or null on failure.
 *
 * cleanupOldAudio() deletes files older than 1 hour.
 */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { MsEdgeTTS, OUTPUT_FORMAT } = require("msedge-tts");

const AUDIO_DIR = path.join(__dirname, "public", "audio");
fs.mkdirSync(AUDIO_DIR, { recursive: true });

// Free Microsoft Edge neural voices per language.
const EDGE_VOICES = {
  hi: "hi-IN-SwaraNeural",
  en: "en-IN-NeerjaNeural",
  ta: "ta-IN-PallaviNeural",
  te: "te-IN-ShrutiNeural",
  ml: "ml-IN-SobhanaNeural",
  kn: "kn-IN-SapnaNeural",
  bn: "bn-IN-TanishaaNeural",
};

function provider() {
  return (process.env.TTS_PROVIDER || "edge").toLowerCase();
}

function writeAudio(buffer) {
  const filename = `${crypto.randomUUID()}.mp3`;
  fs.writeFileSync(path.join(AUDIO_DIR, filename), buffer);
  const base = (process.env.BASE_URL || "").trim().replace(/\/+$/, "");
  return `${base}/audio/${filename}`;
}

// ---- Free Edge TTS ----
async function speakEdge(text, lang) {
  const voice = EDGE_VOICES[lang] || EDGE_VOICES.hi;
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text.slice(0, 4000));

  const chunks = [];
  await new Promise((resolve, reject) => {
    audioStream.on("data", (c) => chunks.push(c));
    audioStream.on("end", resolve);
    audioStream.on("error", reject);
  });
  return writeAudio(Buffer.concat(chunks));
}

// ---- Paid OpenAI TTS ----
let openaiClient = null;
async function speakOpenAI(text) {
  if (!process.env.OPENAI_API_KEY) return null;
  if (!openaiClient) {
    const OpenAI = require("openai");
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  const response = await openaiClient.audio.speech.create({
    model: "tts-1",
    voice: "shimmer",
    speed: 0.85,
    input: text.slice(0, 4000),
  });
  return writeAudio(Buffer.from(await response.arrayBuffer()));
}

/**
 * speak — synthesize `text` in `lang`. Returns a public URL or null.
 */
async function speak(text, lang = "hi") {
  if (!text) return null;
  try {
    if (provider() === "openai") {
      const url = await speakOpenAI(text);
      if (url) return url;
      // fall through to free Edge TTS if OpenAI failed (e.g. no quota)
    }
    return await speakEdge(text, lang);
  } catch (err) {
    console.error("[tts] synthesis failed:", err.message);
    // last resort: try Edge if we were on OpenAI
    try {
      if (provider() === "openai") return await speakEdge(text, lang);
    } catch (e2) {
      console.error("[tts] edge fallback failed:", e2.message);
    }
    return null;
  }
}

function cleanupOldAudio(maxAgeMs = 60 * 60 * 1000) {
  let removed = 0;
  try {
    const now = Date.now();
    for (const file of fs.readdirSync(AUDIO_DIR)) {
      if (!file.endsWith(".mp3")) continue;
      const full = path.join(AUDIO_DIR, file);
      if (now - fs.statSync(full).mtimeMs > maxAgeMs) {
        fs.unlinkSync(full);
        removed++;
      }
    }
  } catch (err) {
    console.error("[tts] cleanup error:", err.message);
  }
  if (removed) console.log(`[tts] cleaned up ${removed} old audio file(s)`);
  return removed;
}

module.exports = { speak, cleanupOldAudio, AUDIO_DIR, EDGE_VOICES };

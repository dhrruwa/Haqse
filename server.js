/**
 * server.js
 * Express + Twilio WhatsApp webhook for the Haq Se voice/text bot.
 *
 * Pipeline per incoming message:
 *   1. If it's a voice note -> Whisper STT (transcribe + detect language)
 *   2. bot.handleMessage() -> { replies[], mode, lang }
 *   3. If mode === "voice" -> OpenAI TTS each reply -> WhatsApp voice note (media)
 *      else -> plain text messages
 *
 * Endpoints:
 *   GET  /health           health check
 *   GET  /audio/<file>.mp3 static audio (served from public/audio)
 *   POST /webhook          Twilio WhatsApp incoming message
 */

require("dotenv").config();

const path = require("path");
const express = require("express");
const twilio = require("twilio");

const { handleMessage, getSession } = require("./bot");
const { transcribe } = require("./stt");
const { speak, cleanupOldAudio } = require("./tts");
const { processDueFollowups } = require("./followup");

const app = express();
const PORT = process.env.PORT || 3000;

const {
  TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN,
  TWILIO_WHATSAPP_FROM,
  OPENAI_API_KEY,
  BASE_URL,
  VALIDATE_TWILIO_SIGNATURE,
} = process.env;

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Serve generated audio files publicly so WhatsApp can fetch them.
app.use("/audio", express.static(path.join(__dirname, "public", "audio")));

// Twilio REST client (used for sending audio replies + follow-ups).
const twilioClient =
  TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN
    ? twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
    : null;

// ---- Health + root ----
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "haqse",
    stt: process.env.GROQ_API_KEY ? "groq" : OPENAI_API_KEY ? "openai" : "off",
    tts: (process.env.TTS_PROVIDER || "edge").toLowerCase(),
    time: new Date().toISOString(),
  });
});

app.get("/", (_req, res) =>
  res.status(200).send("Haq Se bot is running. POST to /webhook.")
);

// ---- Twilio signature verification (optional) ----
function verifyTwilioSignature(req) {
  if (String(VALIDATE_TWILIO_SIGNATURE).toLowerCase() !== "true") return true;
  if (!TWILIO_AUTH_TOKEN) return true;
  const signature = req.headers["x-twilio-signature"];
  const protocol = req.headers["x-forwarded-proto"] || req.protocol;
  const url = `${protocol}://${req.get("host")}${req.originalUrl}`;
  return twilio.validateRequest(TWILIO_AUTH_TOKEN, signature, url, req.body);
}

/**
 * sendReplies — deliver bot replies as BOTH voice + text.
 *
 * Every reply is synthesized to audio (free Edge TTS) and sent via the Twilio
 * REST API as a single WhatsApp message that carries the voice note (mediaUrl)
 * AND the text (body caption). Returns empty TwiML.
 *
 * Fallbacks:
 *   - If TTS fails for a reply, that message is sent as text only.
 *   - If there's no Twilio REST client (e.g. local testing), everything is
 *     returned as TwiML text so the flow still works.
 */
async function sendReplies(to, result) {
  const twiml = new twilio.twiml.MessagingResponse();
  const { replies, lang } = result;

  // No REST client available -> text via TwiML (used by curl/local tests).
  if (!twilioClient || !TWILIO_WHATSAPP_FROM) {
    for (const r of replies) twiml.message(r);
    return { twiml, sentViaRest: false };
  }

  for (const r of replies) {
    const url = await speak(r, lang); // free Edge TTS, in the user's language
    try {
      await twilioClient.messages.create({
        from: TWILIO_WHATSAPP_FROM,
        to,
        body: r, // text caption
        ...(url ? { mediaUrl: [url] } : {}), // voice note
      });
    } catch (err) {
      console.error("[send] REST send failed:", err.message);
    }
  }
  return { twiml, sentViaRest: true };
}

// ---- Webhook ----
app.post("/webhook", async (req, res) => {
  try {
    if (!verifyTwilioSignature(req)) {
      console.warn("[webhook] Invalid Twilio signature — rejecting.");
      return res.status(403).send("Invalid signature");
    }

    const from = req.body.From;
    const body = req.body.Body || "";
    const numMedia = parseInt(req.body.NumMedia || "0", 10);
    const mediaUrl = req.body.MediaUrl0;
    const mediaType = req.body.MediaContentType0 || "";

    if (!from) {
      const twiml = new twilio.twiml.MessagingResponse();
      res.type("text/xml");
      return res.send(twiml.toString());
    }

    // Build the incoming message — transcribe voice notes.
    const incoming = { text: body, voice: false, detectedLang: "" };
    if (numMedia > 0 && mediaType.startsWith("audio")) {
      const stt = await transcribe(mediaUrl, mediaType);
      if (stt && stt.text) {
        incoming.text = stt.text;
        incoming.voice = true;
        incoming.detectedLang = stt.language;
        console.log(`[stt] ${from}: "${stt.text}" (${stt.language})`);
      } else {
        // Transcription failed (e.g. OpenAI quota, bad audio). Don't dead-end:
        // keep the user in TEXT mode so the conversation can continue typed.
        const session = getSession(from);
        session.mode = "text";
        const twiml = new twilio.twiml.MessagingResponse();
        twiml.message(
          "🎤 Voice isn't available right now — please *type* your answer instead.\n" +
            "आवाज़ अभी उपलब्ध नहीं है — कृपया अपना जवाब *लिखकर* भेजें।"
        );
        res.type("text/xml");
        return res.send(twiml.toString());
      }
    }

    const result = await handleMessage(from, incoming);
    console.log(`[webhook] ${from} -> ${result.replies.length} reply(s), mode=${result.mode}, lang=${result.lang}`);

    const { twiml } = await sendReplies(from, result);
    res.type("text/xml");
    res.send(twiml.toString());
  } catch (err) {
    console.error("[webhook] error:", err);
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message("⚠️ Something went wrong. Please type *restart* to try again.");
    res.type("text/xml");
    res.send(twiml.toString());
  }
});

// ---- Background jobs ----

// Clean up audio files older than 1 hour, every 15 minutes.
setInterval(() => cleanupOldAudio(), 15 * 60 * 1000);

// Send any due 14-day follow-ups, checked hourly.
async function runFollowups() {
  if (!twilioClient || !TWILIO_WHATSAPP_FROM) return;
  await processDueFollowups(async (to, text) => {
    await twilioClient.messages.create({ from: TWILIO_WHATSAPP_FROM, to, body: text });
  });
}
setInterval(runFollowups, 60 * 60 * 1000);

// ---- Startup ----
function checkEnv() {
  const missing = [];
  if (!TWILIO_ACCOUNT_SID) missing.push("TWILIO_ACCOUNT_SID");
  if (!TWILIO_AUTH_TOKEN) missing.push("TWILIO_AUTH_TOKEN");
  if (!TWILIO_WHATSAPP_FROM) missing.push("TWILIO_WHATSAPP_FROM");
  if (!process.env.GROQ_API_KEY && !OPENAI_API_KEY)
    missing.push("GROQ_API_KEY or OPENAI_API_KEY (needed to understand voice notes)");
  if (!BASE_URL) missing.push("BASE_URL (needed for voice audio URLs)");
  if (missing.length) {
    console.warn(`[startup] ⚠️ Missing/optional env: ${missing.join(", ")}`);
  }
}

app.listen(PORT, () => {
  checkEnv();
  cleanupOldAudio();
  console.log(`🚀 Haq Se bot listening on port ${PORT}`);
  console.log(`   Health:  GET  /health`);
  console.log(`   Webhook: POST /webhook`);
  const sttName = process.env.GROQ_API_KEY ? "Groq Whisper (free)" : OPENAI_API_KEY ? "OpenAI Whisper" : "OFF";
  const ttsName = (process.env.TTS_PROVIDER || "edge").toLowerCase() === "openai" ? "OpenAI TTS" : "Edge TTS (free)";
  console.log(`   Voice in:  ${sttName}`);
  console.log(`   Voice out: ${ttsName}`);
});

module.exports = app;

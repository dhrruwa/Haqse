/**
 * server.js
 * Express server + Twilio WhatsApp webhook handler for the Haq Se bot.
 *
 * Endpoints:
 *   GET  /health    -> health check (for Railway/Render uptime probes)
 *   POST /webhook   -> Twilio WhatsApp incoming-message webhook
 */

require("dotenv").config();

const express = require("express");
const twilio = require("twilio");
const { handleMessage } = require("./bot");

const app = express();
const PORT = process.env.PORT || 3000;

const {
  TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN,
  TWILIO_WHATSAPP_FROM,
  VALIDATE_TWILIO_SIGNATURE,
} = process.env;

// Twilio posts application/x-www-form-urlencoded.
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// ---- Health check ----
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "haqse", time: new Date().toISOString() });
});

app.get("/", (_req, res) => {
  res.status(200).send("Haq Se bot is running. POST to /webhook for WhatsApp messages.");
});

/**
 * Optional Twilio request-signature validation.
 * Enable by setting VALIDATE_TWILIO_SIGNATURE=true once your public URL is stable.
 */
function verifyTwilioSignature(req) {
  if (String(VALIDATE_TWILIO_SIGNATURE).toLowerCase() !== "true") return true;
  if (!TWILIO_AUTH_TOKEN) return true;

  const signature = req.headers["x-twilio-signature"];
  const protocol = req.headers["x-forwarded-proto"] || req.protocol;
  const url = `${protocol}://${req.get("host")}${req.originalUrl}`;
  return twilio.validateRequest(TWILIO_AUTH_TOKEN, signature, url, req.body);
}

// ---- Twilio WhatsApp webhook ----
app.post("/webhook", (req, res) => {
  // Always answer Twilio with valid TwiML, even on errors, so it doesn't retry forever.
  const twiml = new twilio.twiml.MessagingResponse();

  try {
    if (!verifyTwilioSignature(req)) {
      console.warn("[webhook] Invalid Twilio signature — rejecting.");
      return res.status(403).send("Invalid signature");
    }

    const from = req.body.From; // e.g. "whatsapp:+91XXXXXXXXXX"
    const body = req.body.Body || "";
    const numMedia = parseInt(req.body.NumMedia || "0", 10);
    const mediaType = req.body.MediaContentType0 || "";

    if (!from) {
      console.warn("[webhook] Missing 'From' field.");
      res.type("text/xml");
      return res.send(twiml.toString());
    }

    const reply = handleMessage(from, body, { numMedia, mediaType });
    console.log(`[webhook] ${from}: "${body}" -> ${reply.length} chars`);

    twiml.message(reply);
  } catch (err) {
    console.error("[webhook] Error handling message:", err);
    twiml.message(
      "⚠️ Something went wrong on our side. Please type *restart* to try again."
    );
  }

  res.type("text/xml");
  res.send(twiml.toString());
});

// ---- Startup sanity warnings (non-fatal) ----
function checkEnv() {
  const missing = [];
  if (!TWILIO_ACCOUNT_SID) missing.push("TWILIO_ACCOUNT_SID");
  if (!TWILIO_AUTH_TOKEN) missing.push("TWILIO_AUTH_TOKEN");
  if (!TWILIO_WHATSAPP_FROM) missing.push("TWILIO_WHATSAPP_FROM");
  if (missing.length) {
    console.warn(
      `[startup] ⚠️ Missing env vars: ${missing.join(", ")}. ` +
        "The webhook still replies via TwiML, but set these before going live."
    );
  }
}

app.listen(PORT, () => {
  checkEnv();
  console.log(`🚀 Haq Se bot listening on port ${PORT}`);
  console.log(`   Health:  GET  /health`);
  console.log(`   Webhook: POST /webhook`);
});

module.exports = app;

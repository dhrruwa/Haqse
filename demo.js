/**
 * demo.js
 * Plays a full text-mode conversation in your terminal — no API keys, no
 * WhatsApp, no Twilio needed. Great for "how do I see it work?".
 *
 *   node demo.js
 */

const { handleMessage } = require("./bot");

const FROM = "whatsapp:+910000000000";

// The script of user messages (text mode, English).
const SCRIPT = [
  "hi",        // -> welcome + ask voice/text
  "2",         // text mode -> language menu
  "2",         // English
  "Bihar",     // Q1 state
  "35",        // Q2 age
  "1",         // Q3 occupation: farmer
  "5",         // Q4 family size
  "yes",       // Q5 ration card -> results
  "1",         // deep dive into scheme #1
  "checklist", // document checklist
];

async function main() {
  console.log("=".repeat(60));
  console.log("  Haq Se — terminal demo (text mode, no API keys)");
  console.log("=".repeat(60), "\n");

  for (const msg of SCRIPT) {
    console.log(`\n🧑  USER: ${msg}`);
    console.log("-".repeat(60));
    const res = await handleMessage(FROM, { text: msg, voice: false });
    for (const reply of res.replies) {
      console.log(`🤖  BOT [${res.mode}/${res.lang}]:\n${reply}\n`);
    }
  }

  console.log("=".repeat(60));
  console.log("  Demo complete. Try editing SCRIPT to explore other paths,");
  console.log("  e.g. occupation 2 (daily wage), or a different state.");
  console.log("=".repeat(60));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

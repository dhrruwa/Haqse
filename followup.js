/**
 * followup.js
 * Persistent 14-day follow-up queue stored in followups.json.
 *
 * - recordMatch(from, lang, schemes): save a user + their top matched scheme,
 *   scheduled for a follow-up 14 days later.
 * - processDueFollowups(sendFn): send any follow-ups whose time has arrived.
 * - markFollowupReply(from, reply, lang): handle YES / NO / NEED HELP.
 *
 * sendFn(to, text) is injected by server.js (so this file doesn't depend on
 * Twilio directly and stays easy to test).
 */

const fs = require("fs");
const path = require("path");
const { t } = require("./translations");

const FILE = path.join(__dirname, "followups.json");
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

function load() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    return [];
  }
}

function save(list) {
  try {
    fs.writeFileSync(FILE, JSON.stringify(list, null, 2));
  } catch (err) {
    console.error("[followup] save failed:", err.message);
  }
}

/**
 * recordMatch — store (or refresh) a pending follow-up for this user.
 * Keeps the highest-value scheme name as the one we'll ask about.
 */
function recordMatch(from, lang, schemes) {
  if (!from || !schemes || schemes.length === 0) return;
  const top = schemes[0];
  const schemeName = lang === "hi" ? top.name_hi : top.name;

  const list = load();
  // Drop any existing pending entry for this user, then add a fresh one.
  const filtered = list.filter((e) => !(e.from === from && e.status === "pending"));
  filtered.push({
    from,
    lang,
    scheme: schemeName,
    matchedAt: Date.now(),
    dueAt: Date.now() + FOURTEEN_DAYS_MS,
    status: "pending",
  });
  save(filtered);
}

/**
 * processDueFollowups — send follow-ups that are due. Marks them "sent".
 * @param {(to:string,text:string)=>Promise<any>} sendFn
 */
async function processDueFollowups(sendFn) {
  const list = load();
  const now = Date.now();
  let changed = false;

  for (const entry of list) {
    if (entry.status === "pending" && entry.dueAt <= now) {
      const msg = t(entry.lang, "followup", { scheme: entry.scheme });
      try {
        await sendFn(entry.from, msg);
        entry.status = "sent";
        entry.sentAt = now;
        changed = true;
        console.log(`[followup] sent to ${entry.from} re: ${entry.scheme}`);
      } catch (err) {
        console.error(`[followup] send failed for ${entry.from}:`, err.message);
      }
    }
  }
  if (changed) save(list);
}

/**
 * markFollowupReply — interpret a YES / NO / NEED HELP reply to a follow-up.
 * Returns a reply string to send back, or null if this user has no follow-up
 * awaiting a response (so the normal bot flow handles the message instead).
 */
function markFollowupReply(from, reply, lang) {
  const list = load();
  const entry = [...list].reverse().find((e) => e.from === from && e.status === "sent");
  if (!entry) return null;

  const text = (reply || "").trim().toLowerCase();
  const isHelp =
    text.includes("need help") || text.includes("help") || text.includes("madad");
  const isYes = text === "yes" || text === "haan" || text === "हाँ" || text.includes("yes");
  const isNo = text === "no" || text === "nahi" || text === "नहीं";

  if (isHelp) {
    entry.status = "need_help";
    save(list);
    return t(entry.lang || lang, "followup_help");
  }
  if (isYes) {
    entry.status = "applied";
    save(list);
    return "🎉 " + (entry.lang === "hi" ? "बहुत बढ़िया! शुभकामनाएँ।" : "Wonderful! Best of luck.");
  }
  if (isNo) {
    entry.status = "not_applied";
    save(list);
    return entry.lang === "hi"
      ? "कोई बात नहीं। मदद चाहिए तो *NEED HELP* लिखें।"
      : "No problem. Reply *NEED HELP* if you'd like assistance.";
  }
  return null; // not a follow-up reply we recognise
}

module.exports = { recordMatch, processDueFollowups, markFollowupReply, FILE };

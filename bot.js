/**
 * bot.js
 * Conversation state machine for the Haq Se WhatsApp bot.
 *
 * States: START -> LANGUAGE -> STATE -> AGE -> OCCUPATION ->
 *         FAMILY_SIZE -> RATION_CARD -> RESULTS -> DETAIL
 *
 * Session state is kept in a plain in-memory object keyed by WhatsApp number.
 * This is sufficient for an MVP / hackathon. (For production you'd swap this
 * for Redis so state survives restarts and scales across instances.)
 */

const { t } = require("./translations");
const { matchSchemes, formatINR } = require("./matcher");

// In-memory session store: { "whatsapp:+91...": { state, lang, answers, results } }
const sessions = {};

// Canonical occupation keys (must match keys used in schemes.json eligibility).
const OCCUPATIONS = {
  1: "farmer",
  2: "daily wage worker",
  3: "small business",
  4: "unemployed",
  5: "other",
};

const STATES = {
  START: "START",
  LANGUAGE: "LANGUAGE",
  STATE: "STATE",
  AGE: "AGE",
  OCCUPATION: "OCCUPATION",
  FAMILY_SIZE: "FAMILY_SIZE",
  RATION_CARD: "RATION_CARD",
  RESULTS: "RESULTS",
  DETAIL: "DETAIL",
};

function getSession(from) {
  if (!sessions[from]) {
    sessions[from] = {
      state: STATES.START,
      lang: "en", // default until the user picks; welcome screen is bilingual
      answers: {},
      results: [], // matched schemes, frozen when we show RESULTS
    };
  }
  return sessions[from];
}

function resetSession(from) {
  delete sessions[from];
  return getSession(from);
}

/**
 * buildResultsMessage — the multi-scheme summary list.
 */
function buildResultsMessage(session) {
  const lang = session.lang;
  const { schemes, total } = matchSchemes(session.answers);
  session.results = schemes; // freeze for later DETAIL lookups

  if (schemes.length === 0) {
    session.state = STATES.RESULTS;
    return t(lang, "no_results");
  }

  const header = t(lang, "results_header", {
    count: schemes.length,
    total: formatINR(total),
  });

  const lines = schemes.map((s, i) => {
    const name = lang === "hi" ? s.name_hi : s.name;
    return `*${i + 1}.* ${name} — ${s.benefit}`;
  });

  session.state = STATES.RESULTS;
  return [header, "", lines.join("\n"), t(lang, "results_footer")].join("\n");
}

/**
 * buildDetailMessage — full details of a single scheme by 1-based index.
 */
function buildDetailMessage(session, index) {
  const lang = session.lang;
  const scheme = session.results[index - 1];
  if (!scheme) {
    return t(lang, "invalid_detail");
  }

  const name = lang === "hi" ? scheme.name_hi : scheme.name;
  const description =
    lang === "hi" && scheme.description_hi
      ? scheme.description_hi
      : scheme.description;
  const docs =
    lang === "hi" && scheme.documents_hi
      ? scheme.documents_hi
      : scheme.documents;
  const applyAt =
    lang === "hi" && scheme.apply_at_hi ? scheme.apply_at_hi : scheme.apply_at;

  const docLines = docs.map((d) => `   • ${d}`).join("\n");

  session.state = STATES.DETAIL;
  return [
    t(lang, "detail_header", { name, description }),
    t(lang, "detail_benefit", { benefit: scheme.benefit }),
    "",
    t(lang, "detail_documents", { documents: docLines }),
    "",
    t(lang, "detail_apply_at", { apply_at: applyAt }),
    t(lang, "detail_apply_url", { apply_url: scheme.apply_url }),
    t(lang, "detail_footer"),
  ].join("\n");
}

/**
 * parseIntStrict — return a positive integer or null.
 * Accepts Devanagari digits too (०-९).
 */
function parseIntStrict(text) {
  const devanagari = "०१२३४५६७८९";
  const normalized = String(text)
    .trim()
    .replace(/[०-९]/g, (d) => String(devanagari.indexOf(d)));
  if (!/^\d+$/.test(normalized)) return null;
  return parseInt(normalized, 10);
}

/**
 * handleMessage — core reducer.
 *
 * @param {string} from      WhatsApp sender id (e.g. "whatsapp:+91...")
 * @param {string} body      message text (may be empty for media)
 * @param {object} meta      { numMedia: number, mediaType: string }
 * @returns {string}         reply text to send back
 */
function handleMessage(from, body, meta = {}) {
  const session = getSession(from);
  const text = (body || "").trim();
  const lower = text.toLowerCase();

  // Voice notes / media: we can't process them.
  const numMedia = Number(meta.numMedia || 0);
  if (numMedia > 0 && text === "") {
    return t(session.lang, "voice_note");
  }

  // Global "restart" command works from any state.
  if (lower === "restart" || lower === "रीस्टार्ट" || lower === "reset") {
    const fresh = resetSession(from);
    const msg = t(fresh.lang, "restarted");
    fresh.state = STATES.LANGUAGE;
    return msg + "\n\n" + t(fresh.lang, "welcome");
  }

  switch (session.state) {
    // ---- START: greet + ask language ----
    case STATES.START: {
      session.state = STATES.LANGUAGE;
      return t(session.lang, "welcome");
    }

    // ---- LANGUAGE: 1=English, 2=Hindi ----
    case STATES.LANGUAGE: {
      if (text === "1" || lower === "english") {
        session.lang = "en";
      } else if (text === "2" || lower === "hindi" || lower === "हिंदी") {
        session.lang = "hi";
      } else {
        return t(session.lang, "welcome");
      }
      session.state = STATES.STATE;
      return t(session.lang, "ask_state");
    }

    // ---- STATE ----
    case STATES.STATE: {
      if (text.length < 2) return t(session.lang, "ask_state");
      session.answers.state = text;
      session.state = STATES.AGE;
      return t(session.lang, "ask_age");
    }

    // ---- AGE ----
    case STATES.AGE: {
      const age = parseIntStrict(text);
      if (age === null || age < 1 || age > 120) {
        return t(session.lang, "invalid_number");
      }
      session.answers.age = age;
      session.state = STATES.OCCUPATION;
      return t(session.lang, "ask_occupation");
    }

    // ---- OCCUPATION (1-5) ----
    case STATES.OCCUPATION: {
      const choice = parseIntStrict(text);
      if (!choice || !OCCUPATIONS[choice]) {
        return t(session.lang, "invalid_choice");
      }
      session.answers.occupation = OCCUPATIONS[choice];
      session.state = STATES.FAMILY_SIZE;
      return t(session.lang, "ask_family_size");
    }

    // ---- FAMILY_SIZE ----
    case STATES.FAMILY_SIZE: {
      const size = parseIntStrict(text);
      if (size === null || size < 1 || size > 50) {
        return t(session.lang, "invalid_number");
      }
      session.answers.family_size = size;
      session.state = STATES.RATION_CARD;
      return t(session.lang, "ask_ration_card");
    }

    // ---- RATION_CARD (1=Yes, 2=No) ----
    case STATES.RATION_CARD: {
      if (text === "1" || lower === "yes" || lower === "हाँ" || lower === "haan") {
        session.answers.ration_card = true;
      } else if (
        text === "2" ||
        lower === "no" ||
        lower === "नहीं" ||
        lower === "nahi"
      ) {
        session.answers.ration_card = false;
      } else {
        return t(session.lang, "invalid_choice");
      }
      return buildResultsMessage(session); // moves state -> RESULTS
    }

    // ---- RESULTS / DETAIL: user can pick a scheme number ----
    case STATES.RESULTS:
    case STATES.DETAIL: {
      const choice = parseIntStrict(text);
      if (choice && choice >= 1 && choice <= session.results.length) {
        return buildDetailMessage(session, choice);
      }
      return t(session.lang, "invalid_detail");
    }

    default: {
      // Unknown state — recover gracefully.
      const fresh = resetSession(from);
      fresh.state = STATES.LANGUAGE;
      return t(fresh.lang, "welcome");
    }
  }
}

module.exports = {
  handleMessage,
  getSession,
  resetSession,
  sessions,
  STATES,
  OCCUPATIONS,
};

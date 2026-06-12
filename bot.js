/**
 * bot.js
 * Full async conversation state machine for the Haq Se voice/text bot.
 *
 * States:
 *   WELCOME -> MODE -> LANGUAGE -> STATE -> AGE -> OCCUPATION ->
 *   FAMILY -> RATION -> RESULTS -> DETAIL -> CHECKLIST
 *
 * handleMessage(from, incoming) is ASYNC and returns:
 *   { replies: [string, ...], mode: "voice"|"text", lang: "<code>" }
 *
 * The server turns each reply into a WhatsApp voice note (TTS) when mode is
 * "voice", otherwise sends it as text.
 *
 * incoming = {
 *   text:        string,   // typed text OR Whisper transcript
 *   voice:       boolean,  // true if this message came in as a voice note
 *   detectedLang:string,   // Whisper-detected language name (voice only)
 * }
 */

const {
  t,
  LANGUAGES,
  WHISPER_LANG_MAP,
  WELCOME_MSG,
  ASK_MODE,
  ASK_LANGUAGE,
} = require("./translations");
const { matchSchemes, formatINR } = require("./matcher");
const { extractAnswers } = require("./nlp");
const { recordMatch } = require("./followup");

// In-memory session store.
const sessions = new Map();

const STATES = {
  WELCOME: "WELCOME",
  MODE: "MODE",
  LANGUAGE: "LANGUAGE",
  STATE: "STATE",
  AGE: "AGE",
  OCCUPATION: "OCCUPATION",
  FAMILY: "FAMILY",
  RATION: "RATION",
  RESULTS: "RESULTS",
  DETAIL: "DETAIL",
  CHECKLIST: "CHECKLIST",
};

// Question order + which answer field each state collects.
const QUESTION_ORDER = ["state", "age", "occupation", "family_size", "ration_card"];
const FIELD_STATE = {
  state: STATES.STATE,
  age: STATES.AGE,
  occupation: STATES.OCCUPATION,
  family_size: STATES.FAMILY,
  ration_card: STATES.RATION,
};
const ASK_KEY = {
  state: "ask_state",
  age: "ask_age",
  occupation: "ask_occupation",
  family_size: "ask_family",
  ration_card: "ask_ration",
};

const OCCUPATIONS = {
  1: "farmer",
  2: "daily wage worker",
  3: "small business",
  4: "unemployed",
  5: "other",
};

// Loose keyword sets for direct parsing (so a typed word also works).
const OCCUPATION_WORDS = {
  farmer: ["farmer", "kisan", "किसान", "விவசாயி", "రైతు", "കർഷകൻ", "ರೈತ", "কৃষক"],
  "daily wage worker": ["daily", "wage", "mazdoor", "मज़दूर", "मजदूर", "labour", "labor", "கூலி", "కూలీ", "ദിവസ", "ಗೂಲಿ", "মজুর"],
  "small business": ["business", "shop", "vyapar", "व्यापार", "dukan", "வணிகம்", "వ్యాపారం", "വ്യാപാരം", "ವ್ಯಾಪಾರ", "ব্যবসা"],
  unemployed: ["unemployed", "berojgar", "बेरोज़गार", "बेरोजगार", "jobless", "வேலையில்லா", "నిరుద్యోగి", "തൊഴിലില്ലാ", "ನಿರುದ್ಯೋಗಿ", "বেকার"],
  other: ["other", "anya", "अन्य", "மற்ற", "ఇతర", "മറ്റ", "ಇತರ", "অন্য"],
};

const YES_WORDS = ["yes", "y", "1", "haan", "हाँ", "हां", "ha", "ஆம்", "అవును", "അതെ", "ಹೌದು", "হ্যাঁ"];
const NO_WORDS = ["no", "n", "2", "nahi", "नहीं", "இல்லை", "కాదు", "ഇല്ല", "ಇಲ್ಲ", "না"];
const RESTART_WORDS = ["restart", "reset", "shuru karo", "shuru", "फिर से", "दोबारा", "rishtart", "रीसेट", "மீண்டும்", "மறுதொடக்கம்", "మళ్లీ", "വീണ്ടും", "ಮತ್ತೆ", "আবার", "start over"];
const CHECKLIST_WORDS = ["checklist", "documents", "document", "docs", "kagaz", "कागज", "कागज़ात", "papers", "ஆவணம்", "పత్రాలు", "രേഖകൾ", "ದಾಖಲೆ", "নথি"];

function getSession(from) {
  if (!sessions.has(from)) {
    sessions.set(from, {
      state: STATES.WELCOME,
      mode: "text", // until the user chooses
      lang: "en",
      langChosen: false,
      answers: {},
      results: [],
      currentScheme: null, // index of last scheme shown in DETAIL
    });
  }
  return sessions.get(from);
}

function resetSession(from) {
  sessions.delete(from);
  return getSession(from);
}

// ---------- parsing helpers ----------

function normalizeDigits(text) {
  const maps = {
    "०": "0", "१": "1", "२": "2", "३": "3", "४": "4", "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
    "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
  };
  return String(text).replace(/[०-९০-৯]/g, (d) => maps[d] || d);
}

function parseIntStrict(text) {
  const m = normalizeDigits(String(text)).match(/\d+/);
  return m ? parseInt(m[0], 10) : null;
}

function matchOccupation(text) {
  const n = parseIntStrict(text);
  if (n && OCCUPATIONS[n]) return OCCUPATIONS[n];
  const lower = String(text).toLowerCase();
  for (const [occ, words] of Object.entries(OCCUPATION_WORDS)) {
    if (words.some((w) => lower.includes(w.toLowerCase()))) return occ;
  }
  return null;
}

function matchYesNo(text) {
  const lower = String(text).trim().toLowerCase();
  if (YES_WORDS.some((w) => lower === w || lower.includes(w))) return true;
  if (NO_WORDS.some((w) => lower === w || lower.includes(w))) return false;
  return null;
}

function isRestart(text) {
  const lower = String(text).trim().toLowerCase();
  return RESTART_WORDS.some((w) => lower === w || lower.includes(w));
}

function isChecklistRequest(text) {
  const lower = String(text).toLowerCase();
  return CHECKLIST_WORDS.some((w) => lower.includes(w.toLowerCase()));
}

/**
 * parseField — parse a single answer field directly from text.
 * Returns the value, or null if it can't be parsed.
 */
function parseField(field, text) {
  switch (field) {
    case "state": {
      const s = String(text).trim();
      return s.length >= 2 ? s : null;
    }
    case "age": {
      const n = parseIntStrict(text);
      return n != null && n >= 1 && n <= 120 ? n : null;
    }
    case "occupation":
      return matchOccupation(text);
    case "family_size": {
      const n = parseIntStrict(text);
      return n != null && n >= 1 && n <= 50 ? n : null;
    }
    case "ration_card":
      return matchYesNo(text);
    default:
      return null;
  }
}

// Merge NLP-extracted answers, but never overwrite an already-collected one.
function mergeAnswers(session, extracted) {
  for (const field of QUESTION_ORDER) {
    if (session.answers[field] == null && extracted[field] != null) {
      session.answers[field] = extracted[field];
    }
  }
}

// First still-missing question field, or null if all collected.
function nextMissingField(session) {
  return QUESTION_ORDER.find((f) => session.answers[f] == null) || null;
}

// Decide whether a message is rich enough to spend an NLP call on.
function shouldRunNLP(incoming, text) {
  if (incoming.voice) return true; // always parse voice with NLP
  const trimmed = String(text).trim();
  return /\s/.test(trimmed) && trimmed.length > 12; // multi-word typed sentence
}

// ---------- view builders ----------

function buildWho(scheme, lang) {
  const e = scheme.eligibility;
  const parts = [];
  if (e.occupation !== "all") {
    const occ = Array.isArray(e.occupation) ? e.occupation.join(", ") : e.occupation;
    parts.push(occ);
  }
  if (e.min_age != null && e.max_age != null) parts.push(`age ${e.min_age}-${e.max_age}`);
  else if (e.min_age != null && e.min_age > 0) parts.push(`age ${e.min_age}+`);
  else if (e.max_age != null) parts.push(`up to age ${e.max_age}`);
  if (e.requires_ration_card === true) parts.push("ration card holders");
  if (parts.length === 0) return "All Indian citizens";
  return parts.join(", ");
}

function schemeName(scheme, lang) {
  return lang === "hi" && scheme.name_hi ? scheme.name_hi : scheme.name;
}

function buildResults(session) {
  const lang = session.lang;
  const { schemes, total } = matchSchemes(session.answers);
  session.results = schemes;
  session.currentScheme = null;
  session.state = STATES.RESULTS;

  if (schemes.length === 0) {
    return { text: t(lang, "no_results"), schemes };
  }

  const header = t(lang, "results_header", { count: schemes.length, total: formatINR(total) });
  const lines = schemes.map((s, i) => `*${i + 1}.* ${schemeName(s, lang)} — ${s.benefit}`);
  const text = [header, "", lines.join("\n"), t(lang, "results_footer")].join("\n");
  return { text, schemes };
}

function buildDetail(session, index) {
  const lang = session.lang;
  const scheme = session.results[index - 1];
  if (!scheme) return t(lang, "invalid_detail");

  session.currentScheme = index;
  session.state = STATES.DETAIL;

  const desc = lang === "hi" && scheme.description_hi ? scheme.description_hi : scheme.description;
  const docs = lang === "hi" && scheme.documents_hi ? scheme.documents_hi : scheme.documents;
  const applyAt = lang === "hi" && scheme.apply_at_hi ? scheme.apply_at_hi : scheme.apply_at;

  return [
    `📋 *${schemeName(scheme, lang)}*`,
    desc,
    "",
    `${t(lang, "lbl_benefit")}: ${scheme.benefit}`,
    `${t(lang, "lbl_who")}: ${buildWho(scheme, lang)}`,
    `${t(lang, "lbl_docs")}: ${docs.map((d) => `\n   • ${d}`).join("")}`,
    `${t(lang, "lbl_apply")}: ${applyAt}`,
    `${t(lang, "lbl_web")}: ${scheme.apply_url}`,
    t(lang, "detail_footer"),
  ].join("\n");
}

function buildChecklist(session, index) {
  const lang = session.lang;
  const scheme = session.results[index - 1];
  if (!scheme) return t(lang, "invalid_detail");

  session.currentScheme = index;
  session.state = STATES.CHECKLIST;

  const docs = lang === "hi" && scheme.documents_hi ? scheme.documents_hi : scheme.documents;
  const header = t(lang, "checklist_header", { name: schemeName(scheme, lang) });
  const list = docs.map((d, i) => `${i + 1}. ☐ ${d}`).join("\n");
  return [header, "", list, t(lang, "checklist_footer")].join("\n");
}

// Map a spoken/typed scheme name to a 1-based index in the current results.
function findSchemeIndex(session, query) {
  if (!query) return null;
  const q = query.toLowerCase();
  for (let i = 0; i < session.results.length; i++) {
    const s = session.results[i];
    if (s.name.toLowerCase().includes(q) || q.includes(s.id.replace(/_/g, " "))) return i + 1;
    if (s.name_hi && q.includes(s.name_hi)) return i + 1;
  }
  return null;
}

// ---------- main reducer ----------

function reply(session, ...texts) {
  return { replies: texts.filter(Boolean), mode: session.mode, lang: session.lang };
}

/**
 * advance — ask the next missing question, or compute results, packaged as a reply.
 */
function advance(session, from, prefix) {
  const next = nextMissingField(session);
  if (next) {
    session.state = FIELD_STATE[next];
    return reply(session, prefix, t(session.lang, ASK_KEY[next]));
  }
  const { text, schemes } = buildResults(session);
  recordMatch(from, session.lang, schemes); // STEP 7: queue 14-day follow-up
  return reply(session, prefix, text);
}

async function handleMessage(from, incoming = {}) {
  const session = getSession(from);
  const text = (incoming.text || "").trim();
  const cameByVoice = !!incoming.voice;

  // Voice note anywhere -> switch to voice mode.
  if (cameByVoice) {
    session.mode = "voice";
    // Adopt the Whisper-detected language once we have it.
    const detected = WHISPER_LANG_MAP[(incoming.detectedLang || "").toLowerCase()];
    if (detected) {
      session.lang = detected;
      session.langChosen = true;
    }
  }

  // Empty body and not voice -> nudge.
  if (!text && !cameByVoice) {
    return reply(session, WELCOME_MSG, ASK_LANGUAGE);
  }

  // Global restart, in any language/state.
  if (isRestart(text)) {
    const fresh = resetSession(from);
    fresh.state = STATES.LANGUAGE;
    return reply(fresh, t(fresh.lang, "restarted"), WELCOME_MSG, ASK_LANGUAGE);
  }

  switch (session.state) {
    // ---- WELCOME: greet + ask language ----
    case STATES.WELCOME: {
      // If they opened with a voice note, Whisper already detected the
      // language above — skip the menu and go straight to the first question.
      if (cameByVoice && session.langChosen) {
        session.state = STATES.STATE;
        return reply(session, WELCOME_MSG, t(session.lang, "ask_state"));
      }
      session.state = STATES.LANGUAGE;
      return reply(session, WELCOME_MSG, ASK_LANGUAGE);
    }

    // ---- LANGUAGE: pick 1-7 (or auto-detected from a voice note) ----
    case STATES.LANGUAGE: {
      // A voice note here means we already detected the language — proceed.
      if (cameByVoice && session.langChosen) {
        session.state = STATES.STATE;
        return reply(session, t(session.lang, "ask_state"));
      }
      const n = parseIntStrict(text);
      if (n && LANGUAGES[n]) {
        session.lang = LANGUAGES[n].code;
        session.langChosen = true;
        session.state = STATES.STATE;
        return reply(session, t(session.lang, "ask_state"));
      }
      return reply(session, ASK_LANGUAGE);
    }

    // ---- The five questions (with NLP free-form extraction) ----
    case STATES.STATE:
    case STATES.AGE:
    case STATES.OCCUPATION:
    case STATES.FAMILY:
    case STATES.RATION: {
      const expected = QUESTION_ORDER.find((f) => FIELD_STATE[f] === session.state);

      // Free-form? Let GPT-4o-mini pull out everything it can.
      if (shouldRunNLP(incoming, text)) {
        const extracted = await extractAnswers(text);
        mergeAnswers(session, extracted);
      }

      // If the expected field is still missing, parse it directly.
      if (session.answers[expected] == null) {
        const value = parseField(expected, text);
        if (value == null) {
          const invalidKey =
            expected === "age" || expected === "family_size" ? "invalid_number" : "invalid_choice";
          return reply(session, t(session.lang, invalidKey), t(session.lang, ASK_KEY[expected]));
        }
        session.answers[expected] = value;
      }

      return advance(session, from);
    }

    // ---- RESULTS / DETAIL / CHECKLIST ----
    case STATES.RESULTS:
    case STATES.DETAIL:
    case STATES.CHECKLIST: {
      // Document checklist request.
      if (isChecklistRequest(text)) {
        const idx = session.currentScheme;
        if (idx) return reply(session, buildChecklist(session, idx));
        return reply(session, t(session.lang, "invalid_detail"));
      }

      // Direct number pick.
      const n = parseIntStrict(text);
      if (n && n >= 1 && n <= session.results.length) {
        return reply(session, buildDetail(session, n));
      }

      // Spoken / typed scheme name -> try NLP then fuzzy match.
      let query = text;
      if (shouldRunNLP(incoming, text)) {
        const extracted = await extractAnswers(text);
        if (extracted.scheme_query) query = extracted.scheme_query;
      }
      const idx = findSchemeIndex(session, query);
      if (idx) return reply(session, buildDetail(session, idx));

      return reply(session, t(session.lang, "invalid_detail"));
    }

    default: {
      const fresh = resetSession(from);
      fresh.state = STATES.LANGUAGE;
      return reply(fresh, WELCOME_MSG, ASK_LANGUAGE);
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

/**
 * matcher.js
 * Eligibility matching logic.
 *
 * Given a user's answers, return the list of schemes they qualify for,
 * sorted by benefit amount (highest first), plus a total annual benefit.
 */

const fs = require("fs");
const path = require("path");

// Load schemes once at startup.
const SCHEMES = JSON.parse(
  fs.readFileSync(path.join(__dirname, "schemes.json"), "utf8")
);

/**
 * normalizeState — lower-case + trim so "Uttar Pradesh" === "uttar pradesh".
 */
function normalizeState(s) {
  return String(s || "").trim().toLowerCase();
}

/**
 * matchesScheme — does one scheme fit one user's answers?
 *
 * answers = {
 *   state: "Bihar",
 *   age: 35,
 *   occupation: "farmer",        // canonical key, see bot.js OCCUPATIONS
 *   family_size: 5,
 *   ration_card: true,
 * }
 */
function matchesScheme(scheme, answers) {
  const e = scheme.eligibility;

  // --- Occupation ---
  if (e.occupation !== "all") {
    const allowed = Array.isArray(e.occupation) ? e.occupation : [e.occupation];
    if (!allowed.includes(answers.occupation)) return false;
  }

  // --- Age ---
  const age = Number(answers.age);
  if (e.min_age != null && age < e.min_age) return false;
  if (e.max_age != null && age > e.max_age) return false;

  // --- State ---
  if (e.states !== "all") {
    const allowedStates = (Array.isArray(e.states) ? e.states : [e.states]).map(
      normalizeState
    );
    if (!allowedStates.includes(normalizeState(answers.state))) return false;
  }

  // --- Ration card ---
  // Only block if the scheme explicitly REQUIRES a ration card and user has none.
  if (e.requires_ration_card === true && answers.ration_card !== true) {
    return false;
  }

  return true;
}

/**
 * matchSchemes — main entry point.
 * Returns { schemes: [...], total: <number> }.
 * Schemes are sorted by benefit_amount descending so the most valuable
 * appear first in the user's list.
 */
function matchSchemes(answers) {
  const schemes = SCHEMES.filter((s) => matchesScheme(s, answers)).sort(
    (a, b) => b.benefit_amount - a.benefit_amount
  );

  const total = schemes.reduce((sum, s) => sum + (s.benefit_amount || 0), 0);

  return { schemes, total };
}

/**
 * formatINR — 6000 -> "6,000" (Indian digit grouping).
 */
function formatINR(n) {
  const num = Number(n) || 0;
  const str = num.toString();
  // Indian grouping: last 3 digits, then groups of 2.
  const lastThree = str.slice(-3);
  const otherDigits = str.slice(0, -3);
  if (!otherDigits) return lastThree;
  return otherDigits.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree;
}

module.exports = { matchSchemes, matchesScheme, formatINR, SCHEMES };

/**
 * nlp.js
 * GPT-4o-mini helper to extract structured answers from free-form speech/text.
 *
 * extractAnswers("main kisan hoon UP se, 45 saal ka, 6 log hain, ration card hai")
 *   -> { state:"Uttar Pradesh", age:45, occupation:"farmer",
 *        family_size:6, ration_card:true, scheme_query:null }
 *
 * Any field the user didn't mention comes back as null, so the caller can keep
 * asking only the still-missing questions.
 *
 * Degrades gracefully: returns {} if OPENAI_API_KEY is missing or the call
 * fails, so the bot falls back to one-question-at-a-time parsing.
 */

// Prefer FREE Groq (Llama) when GROQ_API_KEY is set, else OpenAI (gpt-4o-mini).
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
      model: "llama-3.3-70b-versatile",
    };
  } else if (process.env.OPENAI_API_KEY) {
    cached = {
      client: new OpenAI({ apiKey: process.env.OPENAI_API_KEY }),
      model: "gpt-4o-mini",
    };
  } else {
    cached = null;
  }
  return cached;
}

const SYSTEM_PROMPT = `You extract welfare-scheme eligibility answers from a user's message.
The user may write in Hindi, English, Tamil, Telugu, Malayalam, Kannada, Bengali, or a mix/transliteration.

Return ONLY a JSON object with these keys (use null when not mentioned):
- "state": full Indian state name in English (e.g. "Uttar Pradesh", "Bihar"), or null
- "age": integer years, or null
- "occupation": one of "farmer" | "daily wage worker" | "small business" | "unemployed" | "other", or null
- "family_size": integer, or null
- "ration_card": true | false | null
- "scheme_query": if the user is asking about a specific scheme by name (e.g. "PM-KISAN", "Ayushman"), the scheme name as a string, else null

Examples:
"main kisan hoon UP se, 45 saal ka hoon, 6 log hain, ration card hai"
-> {"state":"Uttar Pradesh","age":45,"occupation":"farmer","family_size":6,"ration_card":true,"scheme_query":null}

"I am unemployed, 24, from Kerala"
-> {"state":"Kerala","age":24,"occupation":"unemployed","family_size":null,"ration_card":null,"scheme_query":null}

"tell me about PM Awas"
-> {"state":null,"age":null,"occupation":null,"family_size":null,"ration_card":null,"scheme_query":"PM Awas"}`;

async function extractAnswers(text) {
  const provider = getProvider();
  if (!provider || !text || !text.trim()) return {};

  try {
    const completion = await provider.client.chat.completions.create({
      model: provider.model,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: text },
      ],
    });

    const raw = completion.choices?.[0]?.message?.content || "{}";
    const parsed = JSON.parse(raw);

    // Sanitise types.
    const out = {};
    if (parsed.state && typeof parsed.state === "string") out.state = parsed.state.trim();
    if (Number.isFinite(parsed.age)) out.age = Math.round(parsed.age);
    if (
      ["farmer", "daily wage worker", "small business", "unemployed", "other"].includes(
        parsed.occupation
      )
    ) {
      out.occupation = parsed.occupation;
    }
    if (Number.isFinite(parsed.family_size)) out.family_size = Math.round(parsed.family_size);
    if (parsed.ration_card === true || parsed.ration_card === false) {
      out.ration_card = parsed.ration_card;
    }
    if (parsed.scheme_query && typeof parsed.scheme_query === "string") {
      out.scheme_query = parsed.scheme_query.trim();
    }
    return out;
  } catch (err) {
    console.error("[nlp] extraction failed:", err.message);
    return {};
  }
}

module.exports = { extractAnswers };

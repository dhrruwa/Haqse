/**
 * translations.js
 * All user-facing bot strings in English (en) and Hindi (hi).
 *
 * Strings that need runtime values use {placeholders} which are filled in by
 * the `t()` helper below. Hindi is intentionally simple and conversational.
 */

const STRINGS = {
  en: {
    // Language selection (shown to every new user, language-neutral so it lives in both)
    welcome:
      "🙏 Namaste! I am the *Haq Se* bot.\n" +
      "I help you find government schemes (yojanas) you can get.\n\n" +
      "Please choose your language / अपनी भाषा चुनें:\n" +
      "1️⃣ English\n" +
      "2️⃣ हिंदी\n\n" +
      "_Reply with 1 or 2._",

    ask_state:
      "👍 Great! Let's begin.\n\n" +
      "*Question 1 of 5*\nWhich state are you from?\n" +
      "_(e.g. Uttar Pradesh, Bihar, Maharashtra...)_",

    ask_age:
      "*Question 2 of 5*\nHow old are you? (in years)\n" +
      "_Reply with a number, e.g. 35_",

    ask_occupation:
      "*Question 3 of 5*\nWhat is your occupation?\n" +
      "1️⃣ Farmer\n" +
      "2️⃣ Daily wage worker\n" +
      "3️⃣ Small business\n" +
      "4️⃣ Unemployed\n" +
      "5️⃣ Other\n\n" +
      "_Reply with a number (1-5)._",

    ask_family_size:
      "*Question 4 of 5*\nHow many people are in your family?\n" +
      "_Reply with a number, e.g. 5_",

    ask_ration_card:
      "*Question 5 of 5*\nDo you have a ration card?\n" +
      "1️⃣ Yes\n" +
      "2️⃣ No\n\n" +
      "_Reply with 1 (Yes) or 2 (No)._",

    results_header:
      "🎉 You are eligible for *{count} schemes*!\n" +
      "💰 Total estimated benefit: *₹{total}/year*\n\n" +
      "Here is your list 👇",

    results_footer:
      "\n📩 Reply with a *number* (e.g. 1) to get full details of any scheme.\n" +
      "🔄 Type *restart* to start over.",

    no_results:
      "😔 Sorry, we could not find a matching scheme right now.\n" +
      "Many schemes also depend on income and other factors — please visit your nearest CSC (Common Service Centre).\n\n" +
      "🔄 Type *restart* to try again.",

    detail_header: "📋 *{name}*\n{description}\n",
    detail_benefit: "💰 *Benefit:* {benefit}",
    detail_documents: "📄 *Documents needed:*\n{documents}",
    detail_apply_at: "📍 *Where to apply:* {apply_at}",
    detail_apply_url: "🔗 *Online:* {apply_url}",
    detail_footer:
      "\n📩 Reply with another *number* for more details, or type *restart* to start over.",

    invalid_choice:
      "❓ I didn't understand that. Please reply with one of the numbers shown above.",
    invalid_number:
      "❓ Please reply with a valid number (digits only), e.g. 35.",
    invalid_detail:
      "❓ That scheme number is not in your list. Please reply with a number from your results, or type *restart*.",
    voice_note:
      "🎤 Sorry, I can't listen to voice notes yet.\nPlease type your answer as a number or word.",
    restarted: "🔄 No problem, let's start again!",
  },

  hi: {
    welcome:
      "🙏 नमस्ते! मैं *हक़ से* बॉट हूँ।\n" +
      "मैं आपको बताऊंगा कि आप कौन सी सरकारी योजनाओं के लिए पात्र हैं।\n\n" +
      "Please choose your language / अपनी भाषा चुनें:\n" +
      "1️⃣ English\n" +
      "2️⃣ हिंदी\n\n" +
      "_1 या 2 भेजें।_",

    ask_state:
      "👍 बढ़िया! चलिए शुरू करते हैं।\n\n" +
      "*सवाल 1 / 5*\nआप किस राज्य से हैं?\n" +
      "_(जैसे उत्तर प्रदेश, बिहार, महाराष्ट्र...)_",

    ask_age:
      "*सवाल 2 / 5*\nआपकी उम्र कितनी है? (साल में)\n" +
      "_एक नंबर भेजें, जैसे 35_",

    ask_occupation:
      "*सवाल 3 / 5*\nआप क्या काम करते हैं?\n" +
      "1️⃣ किसान\n" +
      "2️⃣ दिहाड़ी मज़दूर\n" +
      "3️⃣ छोटा व्यापार\n" +
      "4️⃣ बेरोज़गार\n" +
      "5️⃣ अन्य\n\n" +
      "_एक नंबर भेजें (1-5)।_",

    ask_family_size:
      "*सवाल 4 / 5*\nआपके परिवार में कितने लोग हैं?\n" +
      "_एक नंबर भेजें, जैसे 5_",

    ask_ration_card:
      "*सवाल 5 / 5*\nक्या आपके पास राशन कार्ड है?\n" +
      "1️⃣ हाँ\n" +
      "2️⃣ नहीं\n\n" +
      "_1 (हाँ) या 2 (नहीं) भेजें।_",

    results_header:
      "🎉 आप *{count} योजनाओं* के लिए पात्र हैं!\n" +
      "💰 कुल अनुमानित लाभ: *₹{total}/वर्ष*\n\n" +
      "आपकी सूची नीचे है 👇",

    results_footer:
      "\n📩 किसी भी योजना की पूरी जानकारी के लिए उसका *नंबर* भेजें (जैसे 1)।\n" +
      "🔄 फिर से शुरू करने के लिए *restart* लिखें।",

    no_results:
      "😔 माफ़ कीजिए, अभी कोई मिलती-जुलती योजना नहीं मिली।\n" +
      "कई योजनाएँ आय और दूसरी बातों पर भी निर्भर करती हैं — कृपया अपने नज़दीकी CSC (कॉमन सर्विस सेंटर) जाएँ।\n\n" +
      "🔄 दोबारा कोशिश करने के लिए *restart* लिखें।",

    detail_header: "📋 *{name}*\n{description}\n",
    detail_benefit: "💰 *लाभ:* {benefit}",
    detail_documents: "📄 *ज़रूरी कागज़ात:*\n{documents}",
    detail_apply_at: "📍 *कहाँ आवेदन करें:* {apply_at}",
    detail_apply_url: "🔗 *ऑनलाइन:* {apply_url}",
    detail_footer:
      "\n📩 और जानकारी के लिए दूसरा *नंबर* भेजें, या फिर से शुरू करने के लिए *restart* लिखें।",

    invalid_choice:
      "❓ मैं समझ नहीं पाया। कृपया ऊपर दिए नंबरों में से कोई एक भेजें।",
    invalid_number: "❓ कृपया सही नंबर भेजें (सिर्फ़ अंक), जैसे 35।",
    invalid_detail:
      "❓ यह योजना नंबर आपकी सूची में नहीं है। कृपया अपने परिणामों में से कोई नंबर भेजें, या *restart* लिखें।",
    voice_note:
      "🎤 माफ़ कीजिए, मैं अभी वॉइस नोट नहीं सुन सकता।\nकृपया अपना जवाब नंबर या शब्द में टाइप करें।",
    invalid_detail_short: "",
    restarted: "🔄 कोई बात नहीं, चलिए फिर से शुरू करते हैं!",
  },
};

/**
 * t(lang, key, vars) — fetch a string and fill {placeholders}.
 * Falls back to English if the key is missing in the chosen language.
 */
function t(lang, key, vars = {}) {
  const pack = STRINGS[lang] || STRINGS.en;
  let str = pack[key] != null ? pack[key] : STRINGS.en[key];
  if (str == null) return key; // last-resort: surface the key instead of crashing
  for (const [k, v] of Object.entries(vars)) {
    str = str.split(`{${k}}`).join(String(v));
  }
  return str;
}

module.exports = { STRINGS, t };

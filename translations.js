/**
 * translations.js
 * All bot strings.
 *
 * Pre-language screens (welcome / mode / language menu) are shown BEFORE we
 * know the user's language, so they are single bilingual constants.
 *
 * Everything from the first question onward is per-language for all 7
 * supported languages: hi, en, ta, te, ml, kn, bn.
 *
 * Scheme names stay as proper nouns (English/Hindi already in schemes.json);
 * only the conversational "chrome" is localised here.
 */

// Language code -> human label (used in the text menu).
const LANGUAGES = {
  1: { code: "hi", label: "हिंदी (Hindi)" },
  2: { code: "en", label: "English" },
  3: { code: "ta", label: "தமிழ் (Tamil)" },
  4: { code: "te", label: "తెలుగు (Telugu)" },
  5: { code: "ml", label: "മലയാളം (Malayalam)" },
  6: { code: "kn", label: "ಕನ್ನಡ (Kannada)" },
  7: { code: "bn", label: "বাংলা (Bengali)" },
};

// Whisper returns full language names (or ISO codes) — map both to our codes.
const WHISPER_LANG_MAP = {
  hindi: "hi", hi: "hi",
  english: "en", en: "en",
  tamil: "ta", ta: "ta",
  telugu: "te", te: "te",
  malayalam: "ml", ml: "ml",
  kannada: "kn", kn: "kn",
  bengali: "bn", bn: "bn",
};

// ---- Pre-language screens (bilingual, language-neutral) ----
const WELCOME_MSG =
  "🙏 नमस्ते! Namaste! मैं *हक़ से* बॉट हूँ / I am the *Haq Se* bot.\n" +
  "मैं आपको सरकारी योजनाएँ ढूँढने में मदद करूँगा / I help you find government schemes you qualify for.";

const ASK_MODE =
  "🎙️💬 आप कैसे बात करना चाहते हैं? / How do you want to chat?\n\n" +
  "1️⃣ Voice 🎙️ (आवाज़ में)\n" +
  "2️⃣ Text 💬 (लिखकर)\n\n" +
  "_Reply 1 or 2 — or just send a voice note any time._";

const ASK_LANGUAGE =
  "🌐 अपनी भाषा चुनें / Choose your language:\n\n" +
  "1️⃣ हिंदी\n2️⃣ English\n3️⃣ தமிழ்\n4️⃣ తెలుగు\n" +
  "5️⃣ മലയാളം\n6️⃣ ಕನ್ನಡ\n7️⃣ বাংলা\n\n" +
  "_Reply with a number 1-7._";

// ---- Per-language strings ----
const STRINGS = {
  en: {
    ask_state: "📍 *Question 1 of 5*\nWhich state are you from?",
    ask_age: "🎂 *Question 2 of 5*\nHow old are you? (in years)",
    ask_occupation:
      "💼 *Question 3 of 5*\nWhat is your occupation?\n" +
      "1️⃣ Farmer\n2️⃣ Daily wage worker\n3️⃣ Small business\n4️⃣ Unemployed\n5️⃣ Other",
    ask_family: "👨‍👩‍👧 *Question 4 of 5*\nHow many people are in your family?",
    ask_ration: "🪪 *Question 5 of 5*\nDo you have a ration card? (Yes / No)",
    results_header:
      "🎉 You qualify for *{count} schemes*!\n💰 Total benefit: *₹{total}/year*",
    results_footer:
      "\n📩 Reply with a *number* to know more about a scheme.\n🔄 Type *restart* to start over.",
    no_results:
      "😔 No matching scheme found right now. Many also depend on income — please visit your nearest CSC.\n🔄 Type *restart* to try again.",
    lbl_benefit: "💰 What you get",
    lbl_who: "✅ Who qualifies",
    lbl_docs: "📄 Documents needed",
    lbl_apply: "📍 Where to apply",
    lbl_web: "🔗 Website",
    detail_footer:
      "\n📄 Type *checklist* for the document list.\n📩 Reply another number, or *restart*.",
    checklist_header: "📋 *Document checklist — {name}*",
    checklist_footer: "\n💡 Take these to your nearest CSC or the office above.",
    invalid_choice: "❓ Please reply with one of the numbers shown above.",
    invalid_number: "❓ Please reply with a number, e.g. 35.",
    invalid_detail: "❓ That isn't in your list. Reply a number from your results, or *restart*.",
    voice_unclear: "🎤 Sorry, I couldn't understand that voice note. Please try again or type your answer.",
    restarted: "🔄 No problem, let's start again!",
    followup: "🙏 Namaste! 14 days ago you matched *{scheme}*. Did you apply?\nReply *YES* / *NO* / *NEED HELP*",
    followup_help: "📍 Find your nearest Common Service Centre here:\nhttps://locator.csccloud.in",
  },

  hi: {
    ask_state: "📍 *सवाल 1/5*\nआप किस राज्य से हैं?",
    ask_age: "🎂 *सवाल 2/5*\nआपकी उम्र कितनी है? (साल में)",
    ask_occupation:
      "💼 *सवाल 3/5*\nआप क्या काम करते हैं?\n" +
      "1️⃣ किसान\n2️⃣ दिहाड़ी मज़दूर\n3️⃣ छोटा व्यापार\n4️⃣ बेरोज़गार\n5️⃣ अन्य",
    ask_family: "👨‍👩‍👧 *सवाल 4/5*\nआपके परिवार में कितने लोग हैं?",
    ask_ration: "🪪 *सवाल 5/5*\nक्या आपके पास राशन कार्ड है? (हाँ / नहीं)",
    results_header:
      "🎉 आप *{count} योजनाओं* के लिए पात्र हैं!\n💰 कुल लाभ: *₹{total}/वर्ष*",
    results_footer:
      "\n📩 किसी योजना के बारे में जानने के लिए उसका *नंबर* भेजें।\n🔄 फिर से शुरू करने के लिए *restart* लिखें।",
    no_results:
      "😔 अभी कोई योजना नहीं मिली। कई योजनाएँ आय पर भी निर्भर करती हैं — कृपया नज़दीकी CSC जाएँ।\n🔄 दोबारा कोशिश के लिए *restart* लिखें।",
    lbl_benefit: "💰 आपको क्या मिलेगा",
    lbl_who: "✅ कौन पात्र है",
    lbl_docs: "📄 ज़रूरी कागज़ात",
    lbl_apply: "📍 कहाँ आवेदन करें",
    lbl_web: "🔗 वेबसाइट",
    detail_footer:
      "\n📄 कागज़ातों की सूची के लिए *checklist* लिखें।\n📩 दूसरा नंबर भेजें, या *restart*।",
    checklist_header: "📋 *कागज़ातों की सूची — {name}*",
    checklist_footer: "\n💡 इन्हें अपने नज़दीकी CSC या ऊपर बताए दफ़्तर ले जाएँ।",
    invalid_choice: "❓ कृपया ऊपर दिए नंबरों में से एक भेजें।",
    invalid_number: "❓ कृपया एक नंबर भेजें, जैसे 35।",
    invalid_detail: "❓ यह आपकी सूची में नहीं है। परिणामों में से नंबर भेजें, या *restart*।",
    voice_unclear: "🎤 माफ़ कीजिए, आवाज़ समझ नहीं आई। फिर से बोलें या लिखकर भेजें।",
    restarted: "🔄 कोई बात नहीं, चलिए फिर से शुरू करते हैं!",
    followup: "🙏 नमस्ते! 14 दिन पहले आपको *{scheme}* मिली थी। क्या आपने आवेदन किया?\n*YES* / *NO* / *NEED HELP* भेजें।",
    followup_help: "📍 अपना नज़दीकी कॉमन सर्विस सेंटर यहाँ खोजें:\nhttps://locator.csccloud.in",
  },

  ta: {
    ask_state: "📍 *கேள்வி 1/5*\nநீங்கள் எந்த மாநிலத்தைச் சேர்ந்தவர்?",
    ask_age: "🎂 *கேள்வி 2/5*\nஉங்கள் வயது என்ன? (ஆண்டுகளில்)",
    ask_occupation:
      "💼 *கேள்வி 3/5*\nஉங்கள் தொழில் என்ன?\n" +
      "1️⃣ விவசாயி\n2️⃣ தினக்கூலி\n3️⃣ சிறு வணிகம்\n4️⃣ வேலையில்லாதவர்\n5️⃣ மற்றவை",
    ask_family: "👨‍👩‍👧 *கேள்வி 4/5*\nஉங்கள் குடும்பத்தில் எத்தனை பேர்?",
    ask_ration: "🪪 *கேள்வி 5/5*\nஉங்களிடம் ரேஷன் கார்டு உள்ளதா? (ஆம் / இல்லை)",
    results_header:
      "🎉 நீங்கள் *{count} திட்டங்களுக்கு* தகுதியானவர்!\n💰 மொத்த பலன்: *₹{total}/ஆண்டு*",
    results_footer:
      "\n📩 ஒரு திட்டத்தைப் பற்றி அறிய அதன் *எண்ணை* அனுப்பவும்.\n🔄 மீண்டும் தொடங்க *restart* என தட்டச்சு செய்யவும்.",
    no_results:
      "😔 இப்போது பொருந்தும் திட்டம் இல்லை. பல திட்டங்கள் வருமானத்தைச் சார்ந்தவை — அருகிலுள்ள CSC-ஐ அணுகவும்.\n🔄 *restart* என தட்டச்சு செய்யவும்.",
    lbl_benefit: "💰 உங்களுக்கு கிடைப்பது",
    lbl_who: "✅ யார் தகுதியானவர்",
    lbl_docs: "📄 தேவையான ஆவணங்கள்",
    lbl_apply: "📍 எங்கே விண்ணப்பிப்பது",
    lbl_web: "🔗 இணையதளம்",
    detail_footer:
      "\n📄 ஆவணப் பட்டியலுக்கு *checklist* என தட்டச்சு செய்யவும்.\n📩 மற்றொரு எண், அல்லது *restart*.",
    checklist_header: "📋 *ஆவணப் பட்டியல் — {name}*",
    checklist_footer: "\n💡 இவற்றை அருகிலுள்ள CSC அல்லது மேலே உள்ள அலுவலகத்திற்கு எடுத்துச் செல்லவும்.",
    invalid_choice: "❓ மேலே உள்ள எண்களில் ஒன்றை அனுப்பவும்.",
    invalid_number: "❓ ஒரு எண்ணை அனுப்பவும், எ.கா. 35.",
    invalid_detail: "❓ அது உங்கள் பட்டியலில் இல்லை. முடிவுகளில் ஒரு எண், அல்லது *restart*.",
    voice_unclear: "🎤 மன்னிக்கவும், குரல் புரியவில்லை. மீண்டும் பேசவும் அல்லது தட்டச்சு செய்யவும்.",
    restarted: "🔄 பரவாயில்லை, மீண்டும் தொடங்குவோம்!",
    followup: "🙏 வணக்கம்! 14 நாட்களுக்கு முன் உங்களுக்கு *{scheme}* கிடைத்தது. விண்ணப்பித்தீர்களா?\n*YES* / *NO* / *NEED HELP* அனுப்பவும்.",
    followup_help: "📍 அருகிலுள்ள CSC-ஐ இங்கே கண்டறியவும்:\nhttps://locator.csccloud.in",
  },

  te: {
    ask_state: "📍 *ప్రశ్న 1/5*\nమీరు ఏ రాష్ట్రం నుండి వచ్చారు?",
    ask_age: "🎂 *ప్రశ్న 2/5*\nమీ వయసు ఎంత? (సంవత్సరాలలో)",
    ask_occupation:
      "💼 *ప్రశ్న 3/5*\nమీ వృత్తి ఏమిటి?\n" +
      "1️⃣ రైతు\n2️⃣ దినసరి కూలీ\n3️⃣ చిన్న వ్యాపారం\n4️⃣ నిరుద్యోగి\n5️⃣ ఇతర",
    ask_family: "👨‍👩‍👧 *ప్రశ్న 4/5*\nమీ కుటుంబంలో ఎంత మంది ఉన్నారు?",
    ask_ration: "🪪 *ప్రశ్న 5/5*\nమీకు రేషన్ కార్డు ఉందా? (అవును / కాదు)",
    results_header:
      "🎉 మీరు *{count} పథకాలకు* అర్హులు!\n💰 మొత్తం ప్రయోజనం: *₹{total}/సంవత్సరం*",
    results_footer:
      "\n📩 ఒక పథకం గురించి తెలుసుకోవడానికి దాని *నంబర్* పంపండి.\n🔄 మళ్లీ ప్రారంభించడానికి *restart* టైప్ చేయండి.",
    no_results:
      "😔 ప్రస్తుతం సరిపోలే పథకం లేదు. చాలావి ఆదాయంపై ఆధారపడతాయి — సమీప CSC-ని సందర్శించండి.\n🔄 *restart* టైప్ చేయండి.",
    lbl_benefit: "💰 మీకు లభించేది",
    lbl_who: "✅ ఎవరు అర్హులు",
    lbl_docs: "📄 అవసరమైన పత్రాలు",
    lbl_apply: "📍 ఎక్కడ దరఖాస్తు చేయాలి",
    lbl_web: "🔗 వెబ్‌సైట్",
    detail_footer:
      "\n📄 పత్రాల జాబితా కోసం *checklist* టైప్ చేయండి.\n📩 మరో నంబర్, లేదా *restart*.",
    checklist_header: "📋 *పత్రాల జాబితా — {name}*",
    checklist_footer: "\n💡 వీటిని సమీప CSC లేదా పైన ఉన్న కార్యాలయానికి తీసుకెళ్లండి.",
    invalid_choice: "❓ పైన ఉన్న నంబర్లలో ఒకటి పంపండి.",
    invalid_number: "❓ ఒక నంబర్ పంపండి, ఉదా. 35.",
    invalid_detail: "❓ అది మీ జాబితాలో లేదు. ఫలితాల్లో ఒక నంబర్, లేదా *restart*.",
    voice_unclear: "🎤 క్షమించండి, వాయిస్ అర్థం కాలేదు. మళ్లీ మాట్లాడండి లేదా టైప్ చేయండి.",
    restarted: "🔄 ఫర్వాలేదు, మళ్లీ ప్రారంభిద్దాం!",
    followup: "🙏 నమస్తే! 14 రోజుల క్రితం మీకు *{scheme}* లభించింది. దరఖాస్తు చేశారా?\n*YES* / *NO* / *NEED HELP* పంపండి.",
    followup_help: "📍 మీ సమీప CSC-ని ఇక్కడ కనుగొనండి:\nhttps://locator.csccloud.in",
  },

  ml: {
    ask_state: "📍 *ചോദ്യം 1/5*\nനിങ്ങൾ ഏത് സംസ്ഥാനത്തു നിന്നാണ്?",
    ask_age: "🎂 *ചോദ്യം 2/5*\nനിങ്ങളുടെ പ്രായം എത്ര? (വർഷത്തിൽ)",
    ask_occupation:
      "💼 *ചോദ്യം 3/5*\nനിങ്ങളുടെ തൊഴിൽ എന്താണ്?\n" +
      "1️⃣ കർഷകൻ\n2️⃣ ദിവസക്കൂലിക്കാരൻ\n3️⃣ ചെറുകിട വ്യാപാരം\n4️⃣ തൊഴിലില്ലാത്തവൻ\n5️⃣ മറ്റുള്ളവ",
    ask_family: "👨‍👩‍👧 *ചോദ്യം 4/5*\nനിങ്ങളുടെ കുടുംബത്തിൽ എത്ര പേരുണ്ട്?",
    ask_ration: "🪪 *ചോദ്യം 5/5*\nനിങ്ങൾക്ക് റേഷൻ കാർഡ് ഉണ്ടോ? (അതെ / ഇല്ല)",
    results_header:
      "🎉 നിങ്ങൾ *{count} പദ്ധതികൾക്ക്* യോഗ്യനാണ്!\n💰 ആകെ ആനുകൂല്യം: *₹{total}/വർഷം*",
    results_footer:
      "\n📩 ഒരു പദ്ധതിയെക്കുറിച്ച് അറിയാൻ അതിന്റെ *നമ്പർ* അയയ്ക്കുക.\n🔄 വീണ്ടും തുടങ്ങാൻ *restart* ടൈപ്പ് ചെയ്യുക.",
    no_results:
      "😔 ഇപ്പോൾ യോജിച്ച പദ്ധതിയില്ല. പലതും വരുമാനത്തെ ആശ്രയിക്കുന്നു — അടുത്തുള്ള CSC സന്ദർശിക്കുക.\n🔄 *restart* ടൈപ്പ് ചെയ്യുക.",
    lbl_benefit: "💰 നിങ്ങൾക്ക് ലഭിക്കുന്നത്",
    lbl_who: "✅ ആർക്കാണ് യോഗ്യത",
    lbl_docs: "📄 ആവശ്യമായ രേഖകൾ",
    lbl_apply: "📍 എവിടെ അപേക്ഷിക്കണം",
    lbl_web: "🔗 വെബ്സൈറ്റ്",
    detail_footer:
      "\n📄 രേഖകളുടെ പട്ടികയ്ക്ക് *checklist* ടൈപ്പ് ചെയ്യുക.\n📩 മറ്റൊരു നമ്പർ, അല്ലെങ്കിൽ *restart*.",
    checklist_header: "📋 *രേഖകളുടെ പട്ടിക — {name}*",
    checklist_footer: "\n💡 ഇവ അടുത്തുള്ള CSC-യിലോ മുകളിലെ ഓഫീസിലോ കൊണ്ടുപോകുക.",
    invalid_choice: "❓ മുകളിലെ നമ്പറുകളിൽ ഒന്ന് അയയ്ക്കുക.",
    invalid_number: "❓ ഒരു നമ്പർ അയയ്ക്കുക, ഉദാ. 35.",
    invalid_detail: "❓ അത് നിങ്ങളുടെ പട്ടികയിലില്ല. ഫലങ്ങളിൽ നിന്ന് ഒരു നമ്പർ, അല്ലെങ്കിൽ *restart*.",
    voice_unclear: "🎤 ക്ഷമിക്കണം, ശബ്ദം മനസ്സിലായില്ല. വീണ്ടും പറയുക അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യുക.",
    restarted: "🔄 കുഴപ്പമില്ല, വീണ്ടും തുടങ്ങാം!",
    followup: "🙏 നമസ്കാരം! 14 ദിവസം മുമ്പ് നിങ്ങൾക്ക് *{scheme}* ലഭിച്ചു. അപേക്ഷിച്ചോ?\n*YES* / *NO* / *NEED HELP* അയയ്ക്കുക.",
    followup_help: "📍 അടുത്തുള്ള CSC ഇവിടെ കണ്ടെത്തുക:\nhttps://locator.csccloud.in",
  },

  kn: {
    ask_state: "📍 *ಪ್ರಶ್ನೆ 1/5*\nನೀವು ಯಾವ ರಾಜ್ಯದವರು?",
    ask_age: "🎂 *ಪ್ರಶ್ನೆ 2/5*\nನಿಮ್ಮ ವಯಸ್ಸು ಎಷ್ಟು? (ವರ್ಷಗಳಲ್ಲಿ)",
    ask_occupation:
      "💼 *ಪ್ರಶ್ನೆ 3/5*\nನಿಮ್ಮ ಉದ್ಯೋಗ ಯಾವುದು?\n" +
      "1️⃣ ರೈತ\n2️⃣ ದಿನಗೂಲಿ ಕಾರ್ಮಿಕ\n3️⃣ ಸಣ್ಣ ವ್ಯಾಪಾರ\n4️⃣ ನಿರುದ್ಯೋಗಿ\n5️⃣ ಇತರೆ",
    ask_family: "👨‍👩‍👧 *ಪ್ರಶ್ನೆ 4/5*\nನಿಮ್ಮ ಕುಟುಂಬದಲ್ಲಿ ಎಷ್ಟು ಜನರಿದ್ದಾರೆ?",
    ask_ration: "🪪 *ಪ್ರಶ್ನೆ 5/5*\nನಿಮ್ಮ ಬಳಿ ರೇಷನ್ ಕಾರ್ಡ್ ಇದೆಯೇ? (ಹೌದು / ಇಲ್ಲ)",
    results_header:
      "🎉 ನೀವು *{count} ಯೋಜನೆಗಳಿಗೆ* ಅರ್ಹರು!\n💰 ಒಟ್ಟು ಲಾಭ: *₹{total}/ವರ್ಷ*",
    results_footer:
      "\n📩 ಒಂದು ಯೋಜನೆಯ ಬಗ್ಗೆ ತಿಳಿಯಲು ಅದರ *ಸಂಖ್ಯೆ* ಕಳುಹಿಸಿ.\n🔄 ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಲು *restart* ಟೈಪ್ ಮಾಡಿ.",
    no_results:
      "😔 ಸದ್ಯಕ್ಕೆ ಹೊಂದುವ ಯೋಜನೆ ಇಲ್ಲ. ಹಲವು ಆದಾಯವನ್ನು ಅವಲಂಬಿಸಿವೆ — ಹತ್ತಿರದ CSC ಗೆ ಭೇಟಿ ನೀಡಿ.\n🔄 *restart* ಟೈಪ್ ಮಾಡಿ.",
    lbl_benefit: "💰 ನಿಮಗೆ ಸಿಗುವುದು",
    lbl_who: "✅ ಯಾರು ಅರ್ಹರು",
    lbl_docs: "📄 ಬೇಕಾದ ದಾಖಲೆಗಳು",
    lbl_apply: "📍 ಎಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಬೇಕು",
    lbl_web: "🔗 ವೆಬ್‌ಸೈಟ್",
    detail_footer:
      "\n📄 ದಾಖಲೆ ಪಟ್ಟಿಗೆ *checklist* ಟೈಪ್ ಮಾಡಿ.\n📩 ಇನ್ನೊಂದು ಸಂಖ್ಯೆ, ಅಥವಾ *restart*.",
    checklist_header: "📋 *ದಾಖಲೆ ಪಟ್ಟಿ — {name}*",
    checklist_footer: "\n💡 ಇವುಗಳನ್ನು ಹತ್ತಿರದ CSC ಅಥವಾ ಮೇಲಿನ ಕಚೇರಿಗೆ ಒಯ್ಯಿರಿ.",
    invalid_choice: "❓ ಮೇಲಿನ ಸಂಖ್ಯೆಗಳಲ್ಲಿ ಒಂದನ್ನು ಕಳುಹಿಸಿ.",
    invalid_number: "❓ ಒಂದು ಸಂಖ್ಯೆ ಕಳುಹಿಸಿ, ಉದಾ. 35.",
    invalid_detail: "❓ ಅದು ನಿಮ್ಮ ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ. ಫಲಿತಾಂಶಗಳಿಂದ ಒಂದು ಸಂಖ್ಯೆ, ಅಥವಾ *restart*.",
    voice_unclear: "🎤 ಕ್ಷಮಿಸಿ, ಧ್ವನಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.",
    restarted: "🔄 ಪರವಾಗಿಲ್ಲ, ಮತ್ತೆ ಪ್ರಾರಂಭಿಸೋಣ!",
    followup: "🙏 ನಮಸ್ಕಾರ! 14 ದಿನಗಳ ಹಿಂದೆ ನಿಮಗೆ *{scheme}* ಸಿಕ್ಕಿತ್ತು. ಅರ್ಜಿ ಸಲ್ಲಿಸಿದಿರಾ?\n*YES* / *NO* / *NEED HELP* ಕಳುಹಿಸಿ.",
    followup_help: "📍 ನಿಮ್ಮ ಹತ್ತಿರದ CSC ಅನ್ನು ಇಲ್ಲಿ ಹುಡುಕಿ:\nhttps://locator.csccloud.in",
  },

  bn: {
    ask_state: "📍 *প্রশ্ন ১/৫*\nআপনি কোন রাজ্য থেকে এসেছেন?",
    ask_age: "🎂 *প্রশ্ন ২/৫*\nআপনার বয়স কত? (বছরে)",
    ask_occupation:
      "💼 *প্রশ্ন ৩/৫*\nআপনার পেশা কী?\n" +
      "1️⃣ কৃষক\n2️⃣ দিনমজুর\n3️⃣ ছোট ব্যবসা\n4️⃣ বেকার\n5️⃣ অন্যান্য",
    ask_family: "👨‍👩‍👧 *প্রশ্ন ৪/৫*\nআপনার পরিবারে কতজন সদস্য?",
    ask_ration: "🪪 *প্রশ্ন ৫/৫*\nআপনার কি রেশন কার্ড আছে? (হ্যাঁ / না)",
    results_header:
      "🎉 আপনি *{count}টি প্রকল্পের* জন্য যোগ্য!\n💰 মোট সুবিধা: *₹{total}/বছর*",
    results_footer:
      "\n📩 কোনো প্রকল্প সম্পর্কে জানতে তার *নম্বর* পাঠান।\n🔄 আবার শুরু করতে *restart* টাইপ করুন।",
    no_results:
      "😔 এখন কোনো মিলযুক্ত প্রকল্প নেই। অনেকগুলো আয়ের উপর নির্ভর করে — নিকটস্থ CSC-তে যান।\n🔄 *restart* টাইপ করুন।",
    lbl_benefit: "💰 আপনি যা পাবেন",
    lbl_who: "✅ কে যোগ্য",
    lbl_docs: "📄 প্রয়োজনীয় নথি",
    lbl_apply: "📍 কোথায় আবেদন করবেন",
    lbl_web: "🔗 ওয়েবসাইট",
    detail_footer:
      "\n📄 নথির তালিকার জন্য *checklist* টাইপ করুন।\n📩 আরেকটি নম্বর, বা *restart*।",
    checklist_header: "📋 *নথির তালিকা — {name}*",
    checklist_footer: "\n💡 এগুলো নিকটস্থ CSC বা উপরের অফিসে নিয়ে যান।",
    invalid_choice: "❓ উপরের নম্বরগুলোর একটি পাঠান।",
    invalid_number: "❓ একটি নম্বর পাঠান, যেমন ৩৫।",
    invalid_detail: "❓ এটি আপনার তালিকায় নেই। ফলাফল থেকে একটি নম্বর, বা *restart*।",
    voice_unclear: "🎤 দুঃখিত, ভয়েসটি বুঝতে পারিনি। আবার বলুন বা টাইপ করুন।",
    restarted: "🔄 কোনো সমস্যা নেই, আবার শুরু করি!",
    followup: "🙏 নমস্কার! ১৪ দিন আগে আপনি *{scheme}* পেয়েছিলেন। আবেদন করেছেন কি?\n*YES* / *NO* / *NEED HELP* পাঠান।",
    followup_help: "📍 আপনার নিকটস্থ CSC এখানে খুঁজুন:\nhttps://locator.csccloud.in",
  },
};

/**
 * t(lang, key, vars) — fetch + interpolate, falling back to English.
 */
function t(lang, key, vars = {}) {
  const pack = STRINGS[lang] || STRINGS.en;
  let str = pack[key] != null ? pack[key] : STRINGS.en[key];
  if (str == null) return key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.split(`{${k}}`).join(String(v));
  }
  return str;
}

module.exports = {
  STRINGS,
  LANGUAGES,
  WHISPER_LANG_MAP,
  WELCOME_MSG,
  ASK_MODE,
  ASK_LANGUAGE,
  t,
};

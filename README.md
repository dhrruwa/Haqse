# 🪪 Haq Se — Voice + Text WhatsApp Welfare Bot

**Haq Se** ("By Right") helps Indian citizens discover government welfare
schemes they qualify for — over WhatsApp, by **voice or text**, in **7 languages**
(Hindi, English, Tamil, Telugu, Malayalam, Kannada, Bengali).

- 🎙️ **Voice mode** — speak your answers; bot replies with voice notes
  (OpenAI Whisper for speech-to-text, OpenAI TTS for replies).
- 💬 **Text mode** — pick a language and type.
- 🤖 **Natural language** — say *"I'm a farmer from Bihar, 45, 6 in family, have a ration card"*
  and GPT-4o-mini fills in all 5 answers at once.
- 🎯 Matches against **20 real central schemes**, shows total ₹ benefit.
- 📋 Deep-dive + document checklist per scheme.
- 🔔 **14-day follow-up**: *"Did you apply? YES / NO / NEED HELP"* → CSC locator.

---

## 👀 How to See It Running

### Option A — Quick local test (NO API keys, NO WhatsApp)
The bot **degrades gracefully**: with no `OPENAI_API_KEY` it runs in text mode
and voice/NLP simply turn off. You can drive the whole conversation from your
terminal:

```bash
cd haqse
npm install
npm start          # in one terminal
```

In another terminal, simulate WhatsApp messages by POSTing like Twilio does:

```bash
# Welcome + mode prompt
curl -s -X POST http://localhost:3000/webhook \
  --data-urlencode 'From=whatsapp:+910000000000' --data-urlencode 'Body=hi'

# Pick text mode (2), then English (2), then answer the 5 questions...
curl -s -X POST http://localhost:3000/webhook \
  --data-urlencode 'From=whatsapp:+910000000000' --data-urlencode 'Body=2'
```

Each call returns TwiML XML — the `<Message>` text is what WhatsApp would show.
Keep the same `From=` to stay in one session. Health check:

```bash
curl http://localhost:3000/health
# {"status":"ok","service":"haqse","voice":false,...}
```

> 💡 There's also a scripted end-to-end demo: `node demo.js` plays a full
> text-mode conversation in your terminal.

### Option B — Real WhatsApp (voice + text)
Follow the **Twilio Sandbox** + **ngrok** steps below. This is the full
experience: send a voice note and get a spoken reply back.

---

## 🔧 Setup for Real WhatsApp

### 1. Install & configure
```bash
cd haqse
npm install
cp .env.example .env     # then edit .env
```

Fill in `.env`:
| Var | Where to get it |
|-----|-----------------|
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` | [Twilio Console](https://console.twilio.com) |
| `TWILIO_WHATSAPP_FROM` | Sandbox number, e.g. `whatsapp:+14155238886` |
| `OPENAI_API_KEY` | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) — enables voice & NLP |
| `BASE_URL` | Your public URL (ngrok / Render / Railway), **no trailing slash** |

### 2. Start the server + a public tunnel
```bash
npm start                # terminal 1
ngrok http 3000          # terminal 2  -> copy the https URL
```
Put the ngrok https URL into `.env` as `BASE_URL` and restart `npm start`
(voice notes need a public URL to host the audio files).

### 3. Connect the Twilio WhatsApp Sandbox
1. Twilio Console → **Messaging → Try it out → Send a WhatsApp message**.
2. From your phone, send the `join <two-words>` code to the sandbox number.
3. In **Sandbox Settings → "When a message comes in"**, paste:
   `https://YOUR-NGROK-URL.ngrok-free.app/webhook` (POST). Save.

### 4. Chat 🎉
Message the sandbox number on WhatsApp. Try a **voice note** — the bot detects
your language and replies with a voice note in the same language.

> Once your URL is stable, set `VALIDATE_TWILIO_SIGNATURE=true` to reject any
> request not genuinely from Twilio.

---

## 🗂️ Project Files

```
haqse/
├── server.js        Express + Twilio webhook + STT/TTS wiring + jobs
├── bot.js           Async state machine (WELCOME→MODE→LANG→Q1-5→RESULTS→DETAIL→CHECKLIST)
├── matcher.js       Eligibility engine
├── schemes.json     20 government schemes + eligibility rules
├── translations.js  All messages in 7 languages
├── tts.js           OpenAI TTS  (text → mp3 → public URL)
├── stt.js           OpenAI Whisper (audio URL → text + detected language)
├── nlp.js           GPT-4o-mini free-form answer extraction
├── followup.js      14-day follow-up queue (followups.json)
├── demo.js          Terminal demo of a full conversation (no keys needed)
├── public/audio/    Generated voice notes (auto-cleaned hourly)
├── render.yaml      One-click Render deploy
└── railway.json     Railway deploy config
```

---

## 🔄 Conversation Flow

1. **Welcome** → ask **Voice 🎙️ or Text 💬**
2. **Language** — 7-option menu (text mode) / auto-detected by Whisper (voice mode)
3. **5 questions** — state, age, occupation, family size, ration card
   (or answer them all in one free-form sentence — GPT parses it)
4. **Results** — matched schemes + benefits + total ₹/year
5. **Deep dive** — reply a number / speak a scheme name → full details
6. **Checklist** — say *"checklist"* → clean document list
7. **Follow-up** — after 14 days: *"Did you apply? YES / NO / NEED HELP"*

Type/say **restart**, **reset**, or **shuru karo** anytime to start over.

---

## ☁️ Deploy (Free Tier)

### Render
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)
Push to GitHub → New → Blueprint (auto-reads `render.yaml`) → add `TWILIO_*`,
`OPENAI_API_KEY`, and `BASE_URL` (your `https://APP.onrender.com`). Webhook =
`https://APP.onrender.com/webhook`.

### Railway
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new)
New Project → Deploy from GitHub → add the env vars → set `BASE_URL` to your
Railway domain. Webhook = `https://APP.up.railway.app/webhook`.

---

## ⚙️ Notes & Costs
- **Without `OPENAI_API_KEY`**: text mode only; voice notes get a polite
  "please type" fallback. Everything else works.
- **With it**: Whisper (~$0.006/min), TTS (~$15/1M chars), GPT-4o-mini
  (fractions of a cent per parse). Audio files auto-delete after 1 hour.
- Scheme names stay as proper nouns; the 7-language support covers the bot's
  conversational text. Benefit amounts are simplified MVP estimates — always
  confirm at an official CSC or scheme portal.

## 📝 License
MIT — built for civic good.

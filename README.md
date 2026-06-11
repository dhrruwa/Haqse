# 🪪 Haq Se — WhatsApp Welfare Scheme Bot

**Haq Se** ("By Right") is a WhatsApp bot that helps Indian citizens discover
the government welfare schemes (sarkari yojanas) they qualify for — in **Hindi
or English** — by answering just **5 simple questions**.

It runs on Node.js + Express, uses the **Twilio WhatsApp Sandbox**, and matches
answers against a curated database of **20 real central-government schemes**.

---

## ✨ Features

- 🌐 **Bilingual** — fully conversational Hindi + English
- 💬 **5-question flow** — state, age, occupation, family size, ration card
- 🎯 **Eligibility matcher** — filters 20 schemes by every answer
- 💰 **Benefit totals** — shows total estimated annual benefit in ₹
- 📋 **On-demand details** — reply with a number for documents + where to apply
- 🎤 **Graceful fallbacks** — handles voice notes & invalid input
- 🔄 **Restart anytime** — type `restart`
- ❤️ **Zero database** — schemes live in a single `schemes.json`

---

## 🗂️ Project Structure

```
haqse/
├── server.js          # Express server + Twilio webhook handler
├── bot.js             # Conversation state machine
├── matcher.js         # Eligibility matching logic
├── schemes.json       # 20 schemes with eligibility rules
├── translations.js    # Hindi + English strings
├── .env.example       # Copy to .env and fill credentials
├── render.yaml        # One-click Render deploy
├── railway.json       # Railway deploy config
└── package.json
```

---

## 🚀 Quick Start (Local)

### 1. Install

```bash
cd haqse
npm install
```

### 2. Configure

```bash
cp .env.example .env
# then edit .env with your Twilio credentials
```

### 3. Run

```bash
npm start
# 🚀 Haq Se bot listening on port 3000
```

Check health:

```bash
curl http://localhost:3000/health
# {"status":"ok","service":"haqse",...}
```

---

## 📱 Twilio WhatsApp Sandbox Setup

You need a (free) Twilio account: <https://www.twilio.com/try-twilio>

### Step 1 — Get your credentials
1. Go to the [Twilio Console](https://console.twilio.com).
2. Copy your **Account SID** and **Auth Token**.
3. Paste them into `.env` as `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN`.

### Step 2 — Activate the WhatsApp Sandbox
1. In the Console, go to **Messaging → Try it out → Send a WhatsApp message**.
2. You'll see a sandbox number (usually **+1 415 523 8886**) and a **join code**
   like `join <two-words>`.
3. From your phone's WhatsApp, send that `join <two-words>` message to the
   sandbox number. You're now connected.

### Step 3 — Expose your local server (for testing)
Twilio needs a public URL to reach your webhook. Use [ngrok](https://ngrok.com):

```bash
ngrok http 3000
```

Copy the `https://....ngrok-free.app` URL it gives you.

### Step 4 — Point the webhook at your server
1. Back in **Messaging → Try it out → WhatsApp Sandbox Settings**.
2. In **"When a message comes in"**, paste:
   ```
   https://YOUR-NGROK-URL.ngrok-free.app/webhook
   ```
   Method: **POST**.
3. Click **Save**.

### Step 5 — Chat! 🎉
Send any message (e.g. "hi") to the sandbox number on WhatsApp.
The bot replies asking you to choose a language, then walks you through the
5 questions and shows your matching schemes.

> 💡 Once your deployment URL is stable, set `VALIDATE_TWILIO_SIGNATURE=true`
> in your env to reject any request not genuinely from Twilio.

---

## ☁️ One-Click Deploy (Free Tier)

### Deploy to Render

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)

1. Push this repo to GitHub.
2. Click the button (or **New → Blueprint** in Render) and select your repo —
   `render.yaml` is auto-detected.
3. Add your `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` as environment
   variables when prompted.
4. After deploy, your webhook URL is:
   `https://YOUR-APP.onrender.com/webhook` — paste it into the Twilio Sandbox
   settings (Step 4 above).

### Deploy to Railway

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new)

1. Push this repo to GitHub.
2. In Railway: **New Project → Deploy from GitHub repo** and pick this repo.
3. Add the three Twilio env vars under **Variables**.
4. Railway gives you a public domain — your webhook is
   `https://YOUR-APP.up.railway.app/webhook`. Paste it into Twilio.

> Both free tiers may sleep when idle; the first message after a nap can take a
> few seconds to wake the server.

---

## 🧩 How Matching Works

Each scheme in `schemes.json` carries an `eligibility` block:

```json
"eligibility": {
  "occupation": ["farmer"],      // array of allowed occupations, or "all"
  "min_age": 18,                  // inclusive, or null
  "max_age": null,                // inclusive, or null
  "states": "all",                // array of state names, or "all"
  "requires_ration_card": false   // true = user MUST have a ration card
}
```

`matcher.js` keeps a scheme only if **all** criteria pass, sorts results by
benefit amount (highest first), and sums `benefit_amount` for the total.

The 5 occupation options map to canonical keys:
`farmer`, `daily wage worker`, `small business`, `unemployed`, `other`.

---

## 📚 Schemes Included (20)

PM-KISAN · PM Ujjwala Yojana · PM Awas Yojana (Gramin) · PM Matru Vandana
Yojana · Ayushman Bharat (PM-JAY) · PM Shram Yogi Maandhan · PM Jan Dhan
Yojana · Old Age Pension (NSAP) · Widow Pension · PM SVANidhi · MUDRA Loan ·
Sukanya Samriddhi Yojana · Free Ration (PMGKAY) · Skill India / PMKVY · PM
Garib Kalyan Rozgar Abhiyaan · MGNREGS · Beti Bachao Beti Padhao · PM Kaushal
Vikas Yojana · Atal Pension Yojana · PM Jeevan Jyoti Bima Yojana

> ⚠️ Benefit amounts and eligibility are simplified for MVP guidance only.
> Many schemes also depend on income/BPL status — always confirm at an official
> CSC or the scheme's portal.

---

## 🛠️ Endpoints

| Method | Path       | Purpose                          |
|--------|------------|----------------------------------|
| GET    | `/health`  | Health check (returns JSON)      |
| POST   | `/webhook` | Twilio WhatsApp incoming message |

---

## 📝 License

MIT — built for civic good. Use it, fork it, improve it.

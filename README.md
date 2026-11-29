# ApoMind AI Mentor 🎙️ × Wispr Flow

**A voice-first expert AI faculty for pharmacy entrance exams — GPAT, NIPER, Drug Inspector and Pharmacist.**
Students speak their doubt in **Gujarati, English or a mix** using **Wispr Flow**, and ApoMind AI answers **only from ApoMind's own verified notes**, with the exact PDF and page as the source.

> Built by **ApoMind Edutech Pvt Ltd**, Ahmedabad (DPIIT-recognised, incubated at AIC-LMCP) for the Scaler × Wispr Flow challenge.
> This is a **prototype (proof of concept)**: web-based, Gujarati-first, for students in Gujarat. Mobile apps and more Indian languages come next.

![ApoMind × Wispr Flow opening screen](docs/images/splash.jpg)

---

## Contents

1. [What it does](#what-it-does)
2. [Quick start (5 minutes)](#quick-start-5-minutes)
3. [Step 1 — Set up Wispr Flow](#step-1--set-up-wispr-flow)
4. [Step 2 — Upload your PDFs](#step-2--upload-your-pdfs)
5. [Step 3 — Ask a doubt by voice](#step-3--ask-a-doubt-by-voice)
6. [How the tool works](#how-the-tool-works)
7. [Project structure](#project-structure)
8. [Configuration (.env)](#configuration-env)
9. [Knowledge base JSON format](#knowledge-base-json-format)
10. [Troubleshooting](#troubleshooting)
11. [Limitations & roadmap](#limitations--roadmap)

More detail: [How it works](docs/HOW_IT_WORKS.md) · [Wispr Flow setup](docs/WISPR_FLOW_SETUP.md) · [Uploading PDFs](docs/UPLOADING_PDFS.md)

---

## What it does

| | |
|---|---|
| 🎙️ **Voice first** | Students hold their Wispr Flow key and speak. Wispr Flow types the words into the app — no typing of long drug names. |
| 🗣️ **Gujarati + English** | Questions can be Gujarati (script or English letters), English, Hindi or a mix, e.g. *"Paracetamol nu mechanism of action samjavo"*. |
| 📚 **Answers only from ApoMind notes** | Upload subject PDFs once. Every answer is written from those notes, never invented. If a topic isn't in the notes, it says so. |
| 🔎 **Sources shown** | Each answer cites the PDF and page it came from. |
| 🖍️ **Exam-ready format** | One-line summary, numbered points, key exam terms highlighted. |
| 🌐 **ગુજરાતી toggle** | Answers come in English by default; one tap converts them to Gujarati (technical terms stay in English). |
| 🔊 **Listen** | The answer can be read aloud. |

![Ask screen with an answer](docs/images/ask.png)

---

## Quick start (5 minutes)

### What you need

- **Node.js 18 or newer** — download from <https://nodejs.org> (choose "LTS"). Check with `node -v`.
- **An AI API key** (one of): Google Gemini, OpenAI or Anthropic Claude. See [Configuration](#configuration-env).
- **Wispr Flow** installed on your computer — <https://wisprflow.ai> (for voice input).
- **Google Chrome, Edge or any modern browser.**

> No `npm install` is needed — the project has **zero dependencies**.

### Run it

```bash
# 1. Download the code
git clone https://github.com/yashgadani/ApomindAI-x-WisprFlow.git
cd ApomindAI-x-WisprFlow

# 2. Create your settings file
cp .env.example .env          # Windows (Command Prompt): copy .env.example .env

# 3. Open .env in any text editor and paste your API key (see below)

# 4. Start the app
npm start
```

You'll see:

```
  ApoMind AI Mentor is running → http://localhost:3000
  AI provider: gemini (gemini-2.5-flash) ✓
```

Open **<http://localhost:3000>** in your browser. Keep the terminal window open while you use the app; press `Ctrl + C` to stop it.

### Or run with Docker (one command)

Needs [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose).

```bash
git clone https://github.com/yashgadani/ApomindAI-x-WisprFlow.git
cd ApomindAI-x-WisprFlow
docker compose up --build
```

Open **<http://localhost:3000>**. Stop with `Ctrl + C` (or `docker compose down`).

- **No keys needed to start.** Without a key the app opens normally, PDF upload and note search work, and a yellow **"AI key not set"** message appears for written answers.
- **To enable answers:** `cp .env.example .env`, add one API key, then `docker compose up --build` again. Docker Compose reads `.env` automatically; it's optional.

> **Didn't download with git?** On GitHub click **Code → Download ZIP**, unzip it, open a terminal in the unzipped folder and continue from step 2.

---

## Step 1 — Set up Wispr Flow

1. Install Wispr Flow from <https://wisprflow.ai> and sign in.
2. Open **Wispr Flow → Settings → Languages** and select **Gujarati** and **English**. **Turn off Hindi/Hinglish** — otherwise Wispr Flow may guess Hindi when you speak Gujarati.
3. Open **Settings → Dictionary** and add the pharma words you use most (paracetamol, metformin, beta blocker, bioavailability, prostaglandins…). This improves recognition of drug names.
4. Note your **dictation hotkey** (shown in Wispr Flow settings). You'll hold it to speak.

Full guide with tips: [docs/WISPR_FLOW_SETUP.md](docs/WISPR_FLOW_SETUP.md)

---

## Step 2 — Upload your PDFs

![Notes library](docs/images/notes.png)

1. In the app, click **Manage notes →** (on the Ask screen).
2. **Drag and drop** your PDFs into the box, or click it and select several PDFs at once.
3. Wait while each PDF is read page by page (a progress bar shows this). Large textbooks can take a minute.
4. Your PDFs appear in **Your PDFs** with their page and passage counts.
5. Click **← Back to asking**.

**Just want to try it?** Click **Load sample notes** — four demo topics (paracetamol, metformin, beta blockers, bioavailability) load instantly.

**Keep your notes:**
- Notes are saved automatically in this browser.
- Click **Export JSON** to download the whole knowledge base as `apomind_knowledge_base.json` (back it up or share it with your team).
- Click **Import JSON** on any computer to load it back — no need to re-upload PDFs. A sample file is in [`sample-data/sample_knowledge_base.json`](sample-data/sample_knowledge_base.json).

> **Text PDFs only for now.** Scanned (image) PDFs have no selectable text, so the app shows "no readable text". Those need OCR, which is on the roadmap. Test: if you can select and copy text in the PDF, it will work.

Full guide: [docs/UPLOADING_PDFS.md](docs/UPLOADING_PDFS.md)

---

## Step 3 — Ask a doubt by voice

1. On the Ask screen, **click inside the big question box** (the cursor must blink there).
2. **Hold your Wispr Flow key** and speak, e.g. *"Paracetamol nu mechanism of action samjavo"*.
3. **Release the key.** Wispr Flow types your words into the box, and the app asks automatically 1.5 seconds later (or press **Enter** / click **Ask ApoMind AI**).
4. Your question appears as a bubble, and ApoMind AI's answer appears below it with:
   - highlighted key terms and numbered points,
   - **Sources** (PDF + page),
   - **English | ગુજરાતી** toggle and **▶ Listen**.
5. Ask the next question the same way — new answers stack on top.

No Wispr Flow? You can also type the question and press Enter.

---

## How the tool works

```mermaid
flowchart LR
    A[🎙️ Student speaks<br/>Gujarati / English / mix] --> B[Wispr Flow<br/>types the text]
    B --> C[Pharma cleanup<br/>પેરાસિટામોલ → paracetamol]
    C --> D[AI converts question<br/>to clear English + keywords]
    D --> E[Search ApoMind notes<br/>JSON knowledge base]
    E --> F[AI writes answer<br/>ONLY from matching passages]
    F --> G[Answer in English<br/>+ sources + ગુજરાતી option]
```

1. **Voice → text (Wispr Flow).** Wispr Flow turns speech into text and types it into the question box.
2. **Pharma cleanup.** A built-in dictionary fixes drug names written in Gujarati script or misheard (e.g. *પેરાસિટામોલ* or *para seta mol* → *paracetamol*).
3. **Understand in English.** The AI rewrites the question as clear English and picks search keywords. The notes are in English, so this makes Gujarati and mixed questions searchable.
4. **Search the notes (retrieval).** The app searches every passage of your uploaded PDFs (BM25 keyword ranking) and picks the top 5.
5. **Grounded answer (generation).** The AI gets only those 5 passages and must answer from them — or reply "not found". It adds citation numbers like [1].
6. **Show.** English answer with highlights and sources; one tap translates to Gujarati.

This is **Retrieval-Augmented Generation (RAG)**. Deep dive: [docs/HOW_IT_WORKS.md](docs/HOW_IT_WORKS.md)

---

## Project structure

```
apomind-ai-mentor/
├── Dockerfile                 # Container image (Node 20, no dependencies)
├── docker-compose.yml         # One-command start: docker compose up --build → http://localhost:3000
├── server.js                  # Local server: serves the app + calls the AI provider (keeps your key safe)
├── package.json               # "npm start" → node server.js (no dependencies)
├── .env.example               # Copy to .env and add your API key
├── .gitignore                 # Keeps .env (your keys) out of GitHub
├── public/
│   ├── index.html             # App layout: splash, Ask screen, Notes screen
│   ├── styles.css             # Design (light + dark mode, mobile friendly)
│   ├── app.js                 # PDF reading, JSON knowledge base, search, voice flow, answers
│   └── assets/apomind-logo.png
├── sample-data/
│   └── sample_knowledge_base.json   # Demo notes you can import
└── docs/
    ├── HOW_IT_WORKS.md        # Technical pipeline in detail
    ├── WISPR_FLOW_SETUP.md    # Wispr Flow setup and tips
    ├── UPLOADING_PDFS.md      # PDF upload, export/import, limits
    └── images/                # Screenshots used in this README
```

---

## Configuration (.env)

Open `.env` and choose **one** provider:

| Provider | `AI_PROVIDER` | Key variable | Default model | Get a key |
|---|---|---|---|---|
| Google Gemini | `gemini` | `GEMINI_API_KEY` | `gemini-2.5-flash` | <https://aistudio.google.com/apikey> |
| OpenAI | `openai` | `OPENAI_API_KEY` | `gpt-4o-mini` | <https://platform.openai.com/api-keys> |
| Anthropic Claude | `anthropic` | `ANTHROPIC_API_KEY` | `claude-haiku-5-5` | <https://console.anthropic.com> |

Example `.env` for Gemini:

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=paste_your_key_here
GEMINI_MODEL=gemini-2.5-flash
PORT=3000
```

- Change the `*_MODEL` value to use a different model from that provider (check the provider's current model list if a default is retired).
- Restart the server (`Ctrl + C`, then `npm start`) after editing `.env`.
- **Never commit `.env`** — it's already in `.gitignore`. Your key stays on the server and is never sent to the browser.
- Without a key the app still runs: upload and search work, but written answers are switched off (a banner tells you).

---

## Knowledge base JSON format

Everything you upload becomes one JSON file:

```json
{
  "version": 1,
  "updatedAt": "2026-11-29T13:12:11.031Z",
  "files": [
    { "name": "Pharmacology Unit 3.pdf", "pages": 120, "chunks": 310, "emptyPages": 2 }
  ],
  "chunks": [
    { "id": "Pharmacology Unit 3.pdf#p42#0", "file": "Pharmacology Unit 3.pdf", "page": 42,
      "text": "Paracetamol inhibits cyclooxygenase (COX) mainly in the CNS..." }
  ]
}
```

- Each page is split into passages ("chunks") of about 900 characters with a 150-character overlap, so sentences at the edges aren't lost.
- `page` is used for the source citation shown with each answer.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `npm: command not found` / `node: command not found` | Install Node.js 18+ from <https://nodejs.org> and reopen the terminal. |
| `EADDRINUSE: address already in use` | Port 3000 is busy. Set `PORT=3001` in `.env` and open <http://localhost:3001>. |
| Yellow banner: "AI key not set" | Add your key to `.env` (not `.env.example`) and restart the server (or `docker compose up --build`). |
| Yellow banner: "The local server isn't running" | You opened `index.html` directly. Run `npm start` and use <http://localhost:3000>. |
| "The AI provider rejected the API key" | Check the key is correct, active and has credit; check `AI_PROVIDER` matches the key. |
| Model not found error in the terminal | The default model may be retired — set a current model name in `.env` (e.g. `GEMINI_MODEL`). |
| PDF shows "no readable text" | It's a scanned PDF. Use a text PDF, or OCR it first (e.g. Adobe Acrobat → "Recognize text"). |
| "The PDF reader didn't load" | The PDF reader loads from the internet (cdnjs). Check your connection and reload. |
| Wispr Flow types Hindi instead of Gujarati | In Wispr Flow settings keep only Gujarati + English; start your sentence with a Gujarati word ("Mane samjavo…"). The app still understands Hindi, since every question is converted to English. |
| Wispr Flow text doesn't appear | Click inside the question box first so the cursor blinks there, then hold the key. |
| Answer says "not in the uploaded notes" | Upload the PDF that covers that topic, or rephrase using the textbook term. |
| Notes disappeared | Notes are saved per browser. Use **Export JSON** to back up and **Import JSON** to restore. |
| Listen has no Gujarati voice | Gujarati read-aloud depends on your computer's installed voices; English always works. |

---

## Limitations & roadmap

**Prototype limits**
- Text PDFs only (no OCR yet).
- Keyword search (BM25); semantic/vector search comes next.
- Knowledge base lives in one browser (export/import JSON to move it).
- Gujarati-first; other languages after the pilot.

**Next steps**
1. Pilot with ApoMind students in Gujarat (TRL 4 → TRL 6).
2. Vector search (embeddings) + hybrid ranking; OCR for scanned books.
3. Adaptive MCQ practice and weak-topic tracking.
4. Android/iOS apps.
5. Pan-India: Hindi, Marathi, Tamil, Telugu, Bengali and more.

---

## Credits

- **ApoMind Edutech Pvt Ltd**, Ahmedabad, Gujarat — <https://www.apomind.com>
- Voice input: **Wispr Flow**
- PDF reading: [PDF.js](https://mozilla.github.io/pdf.js/) by Mozilla
- AI: Google Gemini / OpenAI / Anthropic Claude (your choice)

> ⚠️ For exam preparation only. Not medical advice.

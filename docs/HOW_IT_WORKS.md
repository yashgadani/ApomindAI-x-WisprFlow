# How ApoMind AI Mentor works

This document explains the full pipeline for developers. For setup, see the main [README](../README.md).

## Architecture

```mermaid
flowchart TB
    subgraph Browser["Browser (public/)"]
        UI[index.html + styles.css]
        APP[app.js]
        PDF[PDF.js<br/>text extraction]
        KB[(JSON knowledge base<br/>IndexedDB)]
        SEARCH[BM25 search]
    end
    subgraph Server["Local server (server.js)"]
        API["/api/llm"]
        HEALTH["/api/health"]
    end
    WF[Wispr Flow<br/>speech → text] -->|types into textarea| UI
    UI --> APP
    APP --> PDF --> KB
    APP --> SEARCH --> KB
    APP -->|prompt| API -->|API key from .env| LLM[(Gemini / OpenAI / Claude)]
    APP --> HEALTH
```

- **No database, no build step, no npm packages.** The browser does PDF reading, storage and search; the server only serves files and forwards AI calls so the API key never reaches the browser.

## 1. Building the knowledge base (Notes screen)

| Step | What happens | Code (`public/app.js`) |
|---|---|---|
| Upload | PDFs are read in the browser with PDF.js; text is extracted page by page | `addPdfs()`, `readPdf()` |
| Chunk | Each page is split into ~900-character passages with 150-character overlap, breaking at sentence ends where possible | `chunkPage()` |
| Store | Files + passages are saved as one JSON object in the browser's IndexedDB | `saveKb()`, `loadKb()` |
| Index | An in-memory BM25 index (term frequencies, document frequencies, average length) is rebuilt whenever notes change | `buildIndex()` |
| Export / Import | The JSON can be downloaded and re-imported anywhere | Export / Import buttons |

## 2. Answering a question (Ask screen)

```mermaid
sequenceDiagram
    participant S as Student
    participant W as Wispr Flow
    participant A as app.js
    participant L as AI (via server.js)
    S->>W: Holds key, speaks Gujarati/English
    W->>A: Types text into the question box
    A->>A: Auto-ask 1.5 s after typing stops
    A->>A: Pharma cleanup (lexicon)
    A->>L: Convert to English + keywords (JSON)
    L-->>A: {english_question, keywords}
    A->>A: BM25 search → top 5 passages
    A->>L: Answer ONLY from these passages (or NOT_FOUND)
    L-->>A: Answer with [1] [2] citations
    A->>S: Formatted answer + sources + ગુજરાતી / Listen
```

### 2.1 Pharma cleanup
`pharmaClean()` replaces Gujarati-script and phonetic spellings with the English term using the `LEXICON` table (e.g. `પેરાસિટામોલ`, `para seta mol` → `paracetamol`). Add more drugs to `LEXICON` at the top of `app.js`.

### 2.2 Understand in English
The cleaned text goes to the AI with a request to return JSON `{english_question, keywords[]}`. This makes Gujarati, Hindi or mixed questions searchable against English notes. If the AI step fails, the app falls back to the cleaned text.

### 2.3 Retrieval (BM25)
`tokens()` lowercases, removes stop words and lightly stems words. `search()` scores every passage with BM25 (k1 = 1.5, b = 0.75) using the English question plus keywords (keywords counted twice) and returns the top 5.

### 2.4 Grounded generation
The answer prompt contains only the top passages, numbered `[1]…[5]`, with strict rules:
- answer only from the passages; otherwise reply exactly `NOT_FOUND`;
- one summary sentence + 3–6 numbered points, 80–150 words;
- wrap the 3–6 key exam terms in `**…**` (rendered as highlights);
- add citation markers like `[1]`.

### 2.5 Display
`renderAnswer()` turns the text into paragraphs, numbered lists, highlights (`<mark>`) and citation badges. `renderSources()` shows only the passages actually cited. The **ગુજરાતી** button asks the AI to translate while keeping terms, structure and citations. **Listen** uses the browser's built-in speech synthesis.

## 3. Safety and honesty rules
- The AI never sees anything except the retrieved passages, so it can't answer from outside knowledge.
- No match → "This topic isn't in the uploaded notes yet."
- API keys stay in `.env` on the server.
- The footer states it is a prototype for exam preparation, not medical advice.

## 4. Extending
| Want to… | Change |
|---|---|
| Add drug-name corrections | `LEXICON` in `app.js` |
| Change answer style/length | the answer `prompt` in `ask()` |
| Use another AI provider/model | `.env` (`AI_PROVIDER`, `*_MODEL`) or add a branch in `callAI()` in `server.js` |
| Change passage size | `size` / `overlap` in `chunkPage()` |
| Return more passages | `search(..., 5)` in `ask()` |
| Add vector search | compute embeddings per chunk at upload time, store in the JSON, combine with BM25 scores |

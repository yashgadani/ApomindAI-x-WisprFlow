# Wispr Flow setup for ApoMind AI Mentor

ApoMind AI Mentor uses **Wispr Flow** as its voice input. Wispr Flow turns your speech into text and types it into whatever box is active on your screen — here, the app's question box. The app has no speech recognition of its own, so Wispr Flow's settings decide recognition quality.

## 1. Install
1. Download Wispr Flow from <https://wisprflow.ai> (Mac or Windows) and sign in.
2. Allow microphone and accessibility permissions when asked (needed to type into other apps).

## 2. Languages (most important)
1. Open **Settings → Languages**.
2. Select **Gujarati** and **English**.
3. **Remove Hindi and Hinglish.** Gujarati and Hindi sound similar; if Hindi is enabled, Wispr Flow may type Hindi when you speak Gujarati.

> Wispr Flow notes that languages other than English are not yet as reliable as English, and works best with one language per dictation. Speaking full sentences helps it detect the language.

## 3. Dictionary (better drug names)
Open **Settings → Dictionary** and add the terms students say most, for example:

```
paracetamol, aspirin, ibuprofen, metformin, insulin, atenolol, propranolol,
beta blocker, penicillin, amoxicillin, bioavailability, pharmacokinetics,
prostaglandins, cyclooxygenase, mechanism of action, side effects,
GPAT, NIPER, Lipinski rule of five, Henderson-Hasselbalch
```

## 4. Using it in the app
1. Open the app (<http://localhost:3000>) and **click inside the question box**.
2. **Hold your Wispr Flow hotkey**, speak, release.
3. The app asks automatically 1.5 seconds after the text stops changing (or press Enter).

## 5. Tips for best results
- Start with a clearly Gujarati word: *"Mane samjavo, paracetamol nu mechanism…"* — endings like **nu, chhe, samjavo** help Wispr Flow lock onto Gujarati.
- Speak one complete question at a time.
- Say drug names clearly; the app also fixes common misspellings automatically.
- If Wispr Flow types Hindi anyway, the app still works: every question is converted to English before searching.

## 6. Test before a demo
Dictate these into Notepad (or the app) and check the text:

| Say | Expect |
|---|---|
| Paracetamol nu mechanism of action samjavo | Gujarati/English mix with "paracetamol" spelled correctly |
| Metformin diabetes ma kevi rite kaam kare chhe | "metformin" and "diabetes" correct |
| Beta blocker na side effects shu chhe | "beta blocker" correct |
| What is bioavailability? | English |

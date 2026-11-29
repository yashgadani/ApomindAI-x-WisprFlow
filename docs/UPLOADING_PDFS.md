# Uploading PDFs and managing the knowledge base

## Upload
1. Start the app (`npm start`) and open <http://localhost:3000>.
2. On the Ask screen, click **Manage notes →** (or **Add notes →** if you have none yet).
3. Drag PDFs onto the **Drop PDFs here** box, or click it and choose several PDFs at once.
4. A progress bar shows "Reading *file* · page X of Y". Each page is converted to text and split into searchable passages.
5. When done, each PDF appears under **Your PDFs** with its page and passage count. Click **← Back to asking**.

Uploading a PDF with the same file name again replaces the old version.

## Which PDFs work
| Works ✅ | Doesn't work yet ❌ |
|---|---|
| PDFs where you can select/copy text (made from Word, PowerPoint, typed notes) | Scanned books or phone photos saved as PDF (images only) |
| English notes (best search results) | Password-protected PDFs |
| Large textbooks (they just take longer to read) | |

**Quick test:** open the PDF, try to select a sentence. If you can copy it, the app can read it.
**Scanned PDF?** Run OCR first (Adobe Acrobat → *Scan & OCR → Recognize text*, or a free OCR tool), then upload the new PDF.

## Tips for better answers
- Upload subject-wise PDFs with clear file names (e.g. `Pharmacology - Analgesics.pdf`) — the name appears in the sources.
- Prefer concise notes and question banks over very long textbooks for sharper answers.
- If an answer says "not in the uploaded notes", add the PDF that covers that topic.

## Save, back up and share
- Notes are **saved automatically in this browser** (IndexedDB). They stay after you close the tab, but only in this browser on this computer.
- **Export JSON** downloads everything as `apomind_knowledge_base.json`.
- **Import JSON** loads a knowledge base file — use it on another computer or browser, or to share notes with your team without re-uploading PDFs.
- **Clear all** removes everything (click twice to confirm). Export first if you want a backup.
- Try [`sample-data/sample_knowledge_base.json`](../sample-data/sample_knowledge_base.json) with Import JSON, or click **Load sample notes**.

> The exported JSON contains the full text of your PDFs. Don't commit it to a public GitHub repository if your notes are private (it's in `.gitignore` by default).

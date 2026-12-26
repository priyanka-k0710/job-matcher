# Advanced Job Matcher — review guide

The original Job Matcher applied Java/Spring Boot, React and a deterministic TF-IDF cosine-similarity + recognized-skill overlap matcher. The enhanced version adds document import, score explanation, an evidence-oriented improvement plan and a responsive UI. The portfolio improvements were implemented with AI-assisted development (ChatGPT/Codex) in December 2026. The [original implementation](https://github.com/priyanka-k0710/job-matcher/tree/6381e2fb416a7f54437fca064c71b93c13a642f2) remains available in the Git history. The verified enhanced version is now the main project.

**[Live demo](https://job-matcher-mirai-demo.onrender.com/)**.

## Demo sequence (synthetic sample only)

1. Click **Load sample data**, then **Analyze match**. No personal data is necessary.
2. Inspect the score: 60 possible points come from TF-IDF cosine similarity and 40 from recognized job-skill overlap. The original formula and classifications are unchanged. Components are independently rounded.
3. The matched skill chips show resume occurrence counts; gaps are recognized job terms not found in the resume. The improvement plan ranks them by mentions in the job description. A mention count is not a determination that a skill is mandatory; exact-token matching and a finite vocabulary cannot infer unlisted skills or semantic meaning.
4. Try **Import resume** with a synthetic PDF, DOCX, or TXT file and review/edit the extracted text. No file is submitted to the server; only the editable comparison text is sent on Analyze match. The matcher does not persist input or report data. The public demo should not receive sensitive personal details or confidential documents.
5. Expand keyword evidence to see TF-IDF values. **Download report** creates a local text summary without including original resumes or job descriptions.

## File and processing limits

- PDF (text-based, unlocked; no OCR), regular non-macro DOCX, and UTF-8/UTF-16 plain TXT; maximum 3 MiB file size.
- PDF text extraction uses PDF.js with its packaged worker. At most 20 pages. DOCX extraction uses fflate and browser XML parsing; at most 256 entries, 12 MiB declared total uncompressed archive and 2 MiB per required XML entry. Only the document text and content-types XML are decompressed, never embedded code or images.
- Corrupt, encrypted, unsupported or unreadable documents are rejected. Imported text is editable; extraction may omit layout, image contents and complex styling. The current comparison uses an exact-token heuristic, not embeddings or generative AI. The backend rejects inputs longer than 30,000 characters each, in addition to the UI limits.
- The score is not a prediction of candidate competence, hiring likelihood, semantic fit, or an ATS score. Recommendations are deterministic practice suggestions; mention only experience the user genuinely has.

## Hosting

Existing Dockerfile and free Render deployment packaging are unchanged. `npm ci` builds the React frontend and local extraction libraries; the Java service serves frontend assets and `/api/health` and `/api/match` from the same origin. There is no new hosted service, database, model API, key or fee. The existing Render service runs the tested advanced application from `mirai-demo`; `main` contains the same application and updated documentation. The original commits remain available for historical comparison.

## Local checks

`cd frontend && npm ci && npm run lint && npm run build`; bundle `frontend/dist` into Spring Boot `src/main/resources/static` (the Dockerfile performs this), then `cd backend/jobmatcher && ./mvnw clean package` (Windows: `mvnw.cmd`). For CI/Linux use `bash mvnw clean package` if the executable bit is absent. Run the built JAR and open localhost:8081. The tests cover the original API, exact and partial score values, blank/oversized request validation, evidence counts, priority order and no-recognized-skill behavior. Browser import smoke checks use synthetic documents only.

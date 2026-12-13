# Klinika Notes

Single-page tool for clinicians: type or dictate a visit note, get a chart entry, referral letter and patient instructions (English, Tagalog, Bisaya, Taglish). A Prescription tab formats a prescription from drugs the doctor enters.

- `index.html` is the whole app (HTML, CSS, JS in one file).
- The AI drafting uses Claude's artifact runtime (`claude.use("sample")`), so it only works when published as a Claude artifact. A standalone version needs a small backend that holds its own AI key.
- Never commit real patient data. Drafts are for the doctor to review.

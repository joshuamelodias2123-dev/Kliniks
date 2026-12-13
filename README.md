# Klinika Notes

Single-page tool for clinicians: type or dictate a visit note, get a chart entry, referral letter and patient instructions (English, Tagalog, Bisaya, Taglish). A Prescription tab formats a prescription from drugs the doctor enters. All output is a draft for the doctor to review.

## Files
- `index.html` is the whole app (HTML, CSS, JS in one file).
- `api/generate.js` is a small server function that calls the Anthropic API. The AI key stays on the server.

## Two ways it runs
1. **As a Claude artifact:** the page uses Claude's built-in runtime. No server needed.
2. **Standalone (this repo on Vercel):** the page asks for an access code, then calls `/api/generate`.

## Deploy on Vercel
1. Get an API key at console.anthropic.com (add a few dollars of credit).
2. In Vercel: Add New > Project > import this repo. No build settings needed.
3. In Project Settings > Environment Variables add:
   - `ANTHROPIC_API_KEY` = your key
   - `ACCESS_CODES` = one or more codes separated by commas, e.g. `prince-7391,tester-2288`
   - `CLAUDE_MODEL` (optional) = defaults to `claude-sonnet-5-5`
4. Redeploy. Give each doctor their own access code. Remove a code from `ACCESS_CODES` to cut off access.

Never put the key or codes in the repo. This repo is public.

## Privacy
- Visit-note text is sent to the Anthropic API to be drafted. The server does not log or store it.
- Doctors should enter age, sex and initials only, never a full name, address or ID number.
- Patient fields on the Prescription tab stay in the browser and are never sent anywhere.
- Before real patients are involved, review the Philippine Data Privacy Act requirements.

## Next steps
Per-doctor accounts, a monthly subscription (PayMongo), and a custom domain.

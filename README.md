# StartupConnect

Indian startup discovery and personalised founder outreach MVP built with React, Vite, and JavaScript.

## Key Features
- **Dashboard**: Tracks total curated startups, rule-based matched startups, bookmarked founders, saved email drafts, recommended startups, and recent outreach activity.
- **Startup Discovery**: 18 real Indian startups with search by name/tag, industry/location/verification filters, official source links, and explicit separation of verified core data from unverified items (such as live hiring status).
- **Transparent Rule-Based Matching**: Deterministic scoring (0–100%) across skills (45 pts), sector interests (25 pts), project/experience keywords (20 pts), and education/hub fit (10 pts), with full score breakdowns.
- **Founder Directory**: 32 publicly documented founders with source references, public LinkedIn or search verification links, bookmarking, and zero invented email addresses.
- **Personalised Email Writer**: Editable cold-email templates personalised strictly from saved user profile data, with copy-to-clipboard, local draft saving, and self-only test-send to the user's verified email via `mailto:`.
- **Outreach Tracker**: Status pipeline (`draft`, `test-sent`, `contacted`, `replied`), manual status updates, editable notes, and outreach metrics persisted in `localStorage`.
- - **Profile & Honest CV Intake**: Client-side `.pdf`, `.docx`, `.txt`, and `.md` upload, plus pasted-text extraction using PDF.js and Mammoth. No paid APIs; scanned/image-only PDFs are not supported by OCR.

## Local Development
```bash
npm install
npm run dev
npm run lint
npm run build
```

## Architecture Notes
- `src/services/storageService.js` isolates all persistence behind a clean repository layer backed by `localStorage` (`startupconnect_v1_*`) so a future Supabase backend can be plugged in without rewriting UI components.
- Hash-based routing (`#/dashboard`, `#/discover`, `#/founders`, `#/writer`, `#/outreach`, `#/profile`) ensures static SPA compatibility on Vercel with zero server rewrite configuration required.

## Limitations
- Uses browser `localStorage`; there is no external backend or cloud database.
- Matching is rule-based, not powered by an AI model.
- Email generation uses templates; no real founder emails are sent.
- Test emails can only be opened for the user's own email address.
- Founder information and hiring status may require further verification.
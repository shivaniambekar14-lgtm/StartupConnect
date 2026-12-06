# StartupConnect

StartupConnect is a student-focused Indian startup discovery, founder contact research, and personalised cold-outreach workspace built as a responsive SaaS web application.

> **Transparency Note:** StartupConnect uses **transparent rule-based weighted matching** and **deterministic template-based email generation**. No live AI/LLM service is integrated, and founder emails are never fabricated or sent automatically.

---

## Product Overview

Early-career engineers, designers, and students targeting Indian startups often struggle with scattered startup lists, unverified founder contact details, generic cold emails, and ad-hoc spreadsheet tracking. StartupConnect unifies the entire workflow in one workspace:

1. **Discover** curated Indian startups with official websites, contact pages, and source links.
2. **Match** your real student profile (or parsed CV) against startups using explainable weighted scoring.
3. **Research** founder contact channels responsibly in the **Contact Discovery** module and track verification metrics in the **Contact Research Dashboard**.
4. **Draft** personalised cold emails using your actual skills, projects, and startup-specific hooks.
5. **Track** drafts, self test-sends, manual outreach, and replies in an end-to-end **Outreach Tracker**.

---

## Features

- **Founder Contact Discovery (`#/contacts`)**:
  - Search and filter founders by startup name, founder name, email, notes, or verification status.
  - Displays founder name, role, startup, official website, official contact page URL (when available), LinkedIn link, source URL, notes, and last-researched date.
  - Supports five explicit research statuses:
    - `Publicly Listed`
    - `Inferred – Unverified`
    - `Syntax Checked`
    - `Deliverability Verified`
    - `Not Found`
  - Built-in client-side **Email Syntax Checker** (`checkEmailSyntax`) and URL validation.
  - **Strict integrity guard**: Inferred or guessed emails can **never** be marked as `Publicly Listed` or `Deliverability Verified`.
  - Manual entry form for updating existing founder research or adding new custom founder contact records.
- **Contact Research Dashboard**:
  - Live metrics calculated strictly from actual stored records:
    - Total founders researched
    - Publicly listed emails
    - Contacts awaiting verification (`Publicly Listed` + `Inferred – Unverified` + `Syntax Checked`)
    - Deliverability-verified contacts
    - Contacts not found
    - Research completion percentage
- **Curated Indian Startup Database (`#/discover`)**:
  - 18 real Indian startups across Fintech, Developer Tools & SaaS, AI & DeepTech, CleanTech & Mobility, Consumer & Commerce, Logistics, EdTech, and HealthTech.
  - Supports startup name, official website, domain/category, founder names, founder profile URLs, official contact page URLs, source references, dynamic contact research status, and last-researched date.
  - Explicit separation of verified company facts from unverified claims (such as live hiring status).
- **Explainable Weighted Rule-Based Matching**:
  - Weighted scoring (0–100%): Skills (45 pts), Interests (25 pts), Projects & Experience (20 pts), Education & Location Compatibility (10 pts).
  - Surfaces match percentage, matching skills, missing/unlisted skills, clear recommendation reasons, and actionable profile improvement suggestions.
- **Template-Based Personalised Email Writer (`#/writer`)**:
  - Three outreach angles (*Internship / Early-Career Inquiry*, *Project-Led Introduction*, *Product Interest & Role Fit*).
  - Custom subject line, founder-specific introduction, relevant student skills/projects, and optional startup-specific personalisation hook.
  - Editable subject/body, copy-to-clipboard, local draft saving, and **self-only test-send** via `mailto:` restricted strictly to the user's own verified email address.
- **Outreach Tracker (`#/outreach`)**:
  - Track `draft`, `test-sent`, `contacted`, and `replied` statuses, inline follow-up notes, and reply-rate analytics.
- **Profile & Honest Client-Side CV Intake (`#/profile`)**:
  - Client-side `.pdf`, `.docx`, `.txt`, and `.md` parsing via `pdfjs-dist` and `mammoth`, plus pasted-text extraction and optional sample demo profile loading.
- **Safe `localStorage` Persistence & V2 Migration**:
  - Preserves existing `startupconnect_v1_*` user profiles, bookmarks, drafts, and outreach records while migrating cleanly to V2 schema (`startupconnect_v2_contact_records`).

---

## Tech Stack

- **Frontend:** React 19, Vite 8, Vanilla CSS (Navy / White / Electric Blue SaaS design system)
- **Document Parsing:** `pdfjs-dist` (PDF text extraction), `mammoth` (DOCX text extraction)
- **Persistence:** Browser `localStorage` behind a clean repository service (`src/services/storageService.js`)
- **Linting & Tooling:** ESLint 10 (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

---

## Architecture

```text
src/
├── App.jsx                        # Hash router, global state, enriched startup/contact derivation
├── index.css                      # Navy / White / Electric Blue responsive SaaS styles
├── components/
│   ├── Badge.jsx                  # Verification, match score, outreach, and contact status badges
│   ├── Icons.jsx                  # Lightweight inline SVG icon library
│   ├── Sidebar.jsx                # Desktop sidebar & mobile drawer navigation
│   ├── StartupLogo.jsx            # Deterministic brand initials avatar
│   ├── StartupModal.jsx           # Startup details, match breakdown, gaps, sources, and founders
│   └── Topbar.jsx                 # Global search dropdown & quick profile chip
├── data/
│   └── startups.js                # 18 curated Indian startups & 32 publicly documented founders
├── pages/
│   ├── DashboardPage.jsx          # Overview KPIs, Contact Research summary, recommendations, activity
│   ├── DiscoverPage.jsx           # Search, filter, sort startups with skill match/gap chips
│   ├── FoundersPage.jsx           # Public founder directory with contact status & source links
│   ├── ContactDiscoveryPage.jsx   # Contact Research Dashboard + Contact Discovery CRM & form
│   ├── EmailWriterPage.jsx        # Template-based cold email composer with self-only test-send
│   ├── OutreachPage.jsx           # Outreach pipeline tracker & notes
│   └── ProfilePage.jsx            # Student profile editor & client-side CV/resume parser
├── services/
│   └── storageService.js          # Versioned localStorage repository & safe v1 -> v2 migration
└── utils/
    ├── contactVerification.js     # Email syntax check, URL validation, status guards, metrics
    ├── cvParser.js                # Client-side PDF/DOCX/TXT/MD text extraction
    ├── emailGenerator.js          # Deterministic template-based email builder
    └── matching.js                # Transparent weighted rule-based matching & gap suggestions
```

- **Hash-based routing** (`#/dashboard`, `#/discover`, `#/founders`, `#/contacts`, `#/writer`, `#/outreach`, `#/profile`) guarantees zero-config static deployment compatibility.
- **No secrets in client code**: There are no external paid APIs or secret keys bundled in the frontend.

---

## Installation Instructions

### Prerequisites
- Node.js 18+ (recommended Node 20+)
- npm 9+

### Install Dependencies
```bash
git clone <your-repo-url>
cd StartupConnect
npm install
```

---

## Local Development Instructions

```bash
# Start Vite development server
npm run dev

# Run ESLint checks
npm run lint

# Build production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## Data Sourcing Methodology

1. **Official First-Party Sources:** Startup names, domains, headquarters, founder names/roles, and contact page URLs are curated strictly from official company websites, About/Leadership pages, and official Careers/Contact pages.
2. **Explicit Separation of Fact vs. Unverified Claims:** Live internship openings and team-specific hiring intake change frequently; StartupConnect explicitly flags those as requiring user verification on the company's official careers page rather than claiming live openings.
3. **Traceable References:** Every startup and founder entry carries explicit `sourceUrl` and `sourceLabel` references so users can verify details directly.

---

## Founder Email Discovery Methodology

StartupConnect treats founder email discovery as an auditable, evidence-backed research workflow:

1. **Zero Auto-Fabrication:** The application never generates or guesses `first@domain.com` addresses automatically.
2. **Source-Backed Recording:** Publicly listed emails should only be recorded when directly observed on a credible public page (official team/press/contact page, verified public bio, or official GitHub/blog), with the **Source URL** and **Last Researched Date** stored alongside the email.
3. **Strict Status Separation:**
   - `Publicly Listed`: Directly published on a credible source URL.
   - `Inferred – Unverified`: Pattern-inferred during manual research; **blocked by validation logic from ever being marked `Publicly Listed` or `Deliverability Verified`**.
   - `Syntax Checked`: Checked against RFC-style format and domain TLD rules locally.
   - `Deliverability Verified`: Set only for non-inferred contacts after documented external verification (with required verification notes).
   - `Not Found`: Researched official pages and confirmed no public founder email is listed; outreach should proceed via official contact forms, careers portals, or LinkedIn.

---

## Privacy & Responsible Research Practices

- **No Automated Scraping:** StartupConnect does not scrape third-party websites, bypass login walls, circumvent CAPTCHAs, or violate website terms of service.
- **No Unsolicited Automated Sending:** Real founders are never emailed automatically from the application. The in-app `mailto:` test-send is restricted strictly to the student's own verified email address.
- **Local-First Storage:** Profile data, CV text extractions, bookmarks, contact findings, and email drafts remain in the user's own browser `localStorage`.

---

## Limitations

- **Client-Side Persistence Only:** Data is stored in browser `localStorage` (`startupconnect_v1_*`, `startupconnect_v2_contact_records`). Clearing browser site data removes local records unless backed up or migrated to a backend.
- **No Live AI/LLM Integration:** Matching uses deterministic weighted rules (`src/utils/matching.js`) and email generation uses structured templates (`src/utils/emailGenerator.js`).
- **No Live SMTP / MX Deliverability Probing:** Browsers cannot perform raw SMTP handshakes or DNS MX queries without a backend server; `Syntax Checked` validates format locally, while `Deliverability Verified` requires documented external confirmation.
- **No OCR for Scanned PDFs:** `pdfjs-dist` extracts selectable text only; image-only scanned PDF resumes require pasting text manually.

---

## Future Improvements

- Optional Supabase / PostgreSQL backend adapter behind `storageService.js` for multi-device sync and authentication.
- Server-side DNS MX / SPF verification endpoint (with rate limiting) to assist contact deliverability checks without exposing credentials.
- JSON / CSV export and import for Contact Discovery research and Outreach Tracker records.
- Expanded curated dataset covering Seed and Series A Indian startups across Bengaluru, NCR, Mumbai, Chennai, Pune, and Hyderabad.
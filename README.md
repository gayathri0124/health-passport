# Health Passport

A portable, privacy-preserving digital health record for refugees and displaced persons.

Patients carry their complete medical history across borders on any device — no email required, works offline, and shares instantly with any healthcare provider via QR code with automatic translation into 6 languages.

---

## The Problem

100M+ displaced persons lose their complete medical history at every border crossing or camp transfer. A patient with a life-threatening penicillin allergy or insulin-dependent diabetes arriving at a new clinic has no way to communicate their history — especially across language barriers.

Health Passport addresses **SDG 3.8** (universal health coverage) and **SDG 3.b** (access to medicines and vaccines).

---

## Features

### For Patients
- **PIN-only authentication** — no email, no phone number needed
- **UNHCR case number** — optional deduplication using the official refugee ID
- **Health records** — allergies, medications, conditions, symptoms, vaccinations, doctor visits
- **Emergency card** — high-contrast, printable/downloadable card showing critical allergies and blood type
- **QR share** — time-limited share link (72 hours, max 10 views) a provider can scan
- **Document upload** — photograph a prescription or vaccination card; AI extracts the record automatically
- **Medication continuity** — look up local brand equivalents for any medication across 6 regions
- **6-language UI** — English, Arabic, French, Spanish, Ukrainian, Swahili

### For Healthcare Providers
- **QR scan** → instant access to a patient's full translated record
- **Add records** — verified providers can add records directly to a patient's passport
- **Confirm self-reported records** — approve or reject patient-entered history
- **Organization dashboard** — manage staff and review records by organization
- **Analytics** — aggregated (privacy-threshold ≥ 5) outbreak and supply signals

### Record Provenance
Every record carries a `source` and `confidence` field:

| Source | Confidence | Badge |
|--------|-----------|-------|
| `provider` | `verified` | ✅ Provider Verified |
| `self_reported` | `unverified` | ⚠️ Self-reported |
| `self_reported` | `verified` | ✔ Confirmed by provider |
| `document_upload` | `ai_extracted` | 🤖 AI extracted — review |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Database | SQLite via Prisma + libSQL adapter |
| Auth | PIN → bcrypt hash · JWT session (jose) |
| Translation | LLM via OpenAI-compatible API |
| Document extraction | Vision LLM |
| QR codes | `qrcode` |
| Styling | Tailwind CSS + shadcn/ui |
| PWA | next-pwa |

---

## Getting Started

### Prerequisites

- Node.js 18+
- An OpenAI-compatible LLM API key (for translation and document extraction)

### Install

```bash
git clone https://github.com/your-org/health-passport
cd health-passport
npm install
```

### Configure environment

Copy `.env.example` to `.env` and fill in your values:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="change-this-to-a-random-64-char-string"
AI_API_KEY="your-api-key-here"
AI_TEXT_MODEL="llama-3.3-70b-versatile"                        # optional override
AI_VISION_MODEL="meta-llama/llama-4-scout-17b-16e-instruct"    # optional override
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Set up database

```bash
npx prisma db push
npx prisma db seed
```

This creates the schema and loads demo data:

| Account | ID / Email | Credential |
|---------|-----------|------------|
| Patient (Amira Hassan) | `demo-patient-001` | PIN `1234` |
| Clinic admin | `admin@123` | `Admin@123` |
| Doctor (Dr. Sarah) | `sarah@hope.org` | `Sarah@123` |

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Demo Flow

1. **Landing** → "Create My Health Passport" → 3-step registration (language → personal info → PIN)
2. **Login** as `demo-patient-001` / PIN `1234`
3. **Dashboard** — blood type, critical allergy alert, UNHCR case number
4. **Records** — full history with source badges
5. **Emergency card** — tap 🆘, save as PNG
6. **Share** → select provider's language → generate QR
7. **Provider view** — scan QR or open the link; records appear translated
8. **Provider login** (`sarah@hope.org` / `Sarah@123`) → scan QR → add a verified record
9. **Medication continuity** — tap any medication → see local brand equivalents + pharmacist phrase

---

## Project Structure

```
health-passport/
├── app/
│   ├── (auth)/register/      # 3-step patient registration
│   ├── (auth)/login/         # PIN login
│   ├── dashboard/            # Patient home
│   ├── records/              # Record list, detail, add
│   ├── emergency/            # Emergency card
│   ├── share/                # QR code generator
│   ├── view/[token]/         # Provider view (public, token-gated)
│   ├── provider/             # Provider portal (login, dashboard, org, analytics)
│   └── api/                  # All API routes
├── components/
│   ├── auth/                 # PinInput
│   ├── emergency/            # EmergencyCard
│   ├── layout/               # BottomNav, SideNav
│   ├── medication/           # MedicationContinuityCard
│   ├── records/              # SourceBadge
│   └── view/                 # Provider view components
├── lib/
│   ├── ai.ts                 # AI client (vendor-agnostic wrapper)
│   ├── auth.ts               # JWT session helpers
│   ├── db.ts                 # Prisma singleton
│   ├── pin.ts                # bcrypt PIN hash/verify
│   ├── translate.ts          # Medical record translation
│   ├── tokens.ts             # Share token generation
│   └── utils.ts              # Formatting helpers
└── prisma/
    ├── schema.prisma          # Patient, HealthRecord, Provider, Organization, …
    └── seed.ts                # Demo data
```

---

## Data Model (key fields)

```
Patient
  id · name · dateOfBirth · nationality · bloodType
  languagePreference · unhcrNumber? · pinHash

HealthRecord
  type · title · description · severity?
  source  (provider | self_reported | document_upload)
  confidence  (verified | unverified | ai_extracted)
  providerId? · organizationId? · verifiedByProviderId?

Organization   id · name · type · isVerified
Provider       id · name · email · role · organizationId
ShareToken     token · expiresAt · maxViews · viewCount
AccessSession  status (PENDING | ACTIVE | EXPIRED | REVOKED)
```

---

## Security Notes

- PINs are stored as bcrypt hashes (cost 10) — never in plaintext
- JWT sessions expire in 30 days; the secret must be replaced in production
- Share tokens expire after 72 hours and have a maximum view count
- Provider access requires a consent-based `AccessSession`
- The `.env` file is git-ignored — never commit credentials

---

## Roadmap

- Offline-first sync (SQLite → cloud on reconnect)
- Biometric unlock (Face ID / fingerprint) as PIN alternative
- Official UNHCR / IRC integration for identity verification
- Wearable QR wristband for unconscious patients
- Multi-language UI strings (currently English UI, AI-translated record content)
- End-to-end encryption of record content at rest

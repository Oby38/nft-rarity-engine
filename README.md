# NFT Minting & Rarity Ranking Engine

A performance-optimized system that tracks freshly minted Soroban smart contract NFTs, calculates collection rarity scores, and surfaces them via a real-time leaderboard UI.

---

## Architecture Overview

```
Soroban Contract (Stellar)
        │
        ▼
  Ingestion Pipeline          ← Issue #3.1
  (Node.js / TypeScript)
        │
        ▼
  PostgreSQL Cache
        │
        ▼
  REST / tRPC API             ← Issue #3.1
        │
        ▼
  Next.js Leaderboard UI      ← Issue #3.2
```

---

## Issues

| Issue | Title | Complexity | Points |
|-------|-------|------------|--------|
| [#3.1](#31-metadata-ingestion--rarity-calculator) | Metadata Ingestion & Rarity Calculator | High | 200 |
| [#3.2](#32-rarity-leaderboard-grid) | Rarity Leaderboard Grid | Medium | 150 |
| [#3.3](#33-static-metadata-copy-updates) | Static Metadata Copy Updates | Trivial | 100 |

---

## Issue #3.1 — Metadata Ingestion & Rarity Calculator

### What it does

- Polls a Soroban NFT contract for newly minted token metadata
- Extracts trait key/value pairs from on-chain storage
- Computes a rarity score per token using **trait frequency** (and optionally Jaccard distance)
- Writes results to a PostgreSQL cache, updating scores incrementally on each new mint

### Rarity Scoring Formula

Rarity is calculated using the **trait frequency** method — the standard approach used by platforms like Rarity Tools and OpenRarity:

```
TraitScore(trait) = 1 / (count_of_tokens_with_trait / total_supply)

TokenRarityScore = Σ TraitScore(trait_i)  for all traits i
```

A higher score means rarer. Tokens with traits that appear in fewer other tokens receive a higher contribution to their total score.

**Jaccard Distance** (optional, configurable) measures dissimilarity between two token trait sets:

```
Jaccard(A, B) = 1 - |A ∩ B| / |A ∪ B|
```

This can be used to cluster similar tokens or surface outliers.

### Tech Stack

- **Runtime:** Node.js 20+ / TypeScript
- **Blockchain SDK:** `@stellar/stellar-sdk` (Soroban RPC)
- **Database:** PostgreSQL 15+
- **ORM:** Prisma
- **Job Queue:** BullMQ (Redis-backed) for mint event processing

### Database Schema

```sql
-- tokens
id            SERIAL PRIMARY KEY
token_id      TEXT UNIQUE NOT NULL
contract_id   TEXT NOT NULL
owner         TEXT
minted_at     TIMESTAMPTZ
rarity_score  NUMERIC
rarity_rank   INTEGER
metadata      JSONB

-- traits
id            SERIAL PRIMARY KEY
token_id      TEXT REFERENCES tokens(token_id)
trait_type    TEXT NOT NULL
trait_value   TEXT NOT NULL

-- trait_stats (updated on each mint)
trait_type    TEXT
trait_value   TEXT
count         INTEGER
frequency     NUMERIC   -- count / total_supply
PRIMARY KEY (trait_type, trait_value)
```

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/tokens` | Paginated token list, sortable by rank/score |
| `GET` | `/api/tokens/:id` | Single token with full trait breakdown |
| `GET` | `/api/traits` | All trait types and value frequencies |
| `GET` | `/api/stats` | Collection-level stats (supply, last mint, etc.) |

### Environment Variables

```env
DATABASE_URL=postgresql://user:pass@localhost:5432/nft_rarity
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
CONTRACT_ID=C...
REDIS_URL=redis://localhost:6379
POLL_INTERVAL_MS=5000
```

---

## Issue #3.2 — Rarity Leaderboard Grid

### What it does

- Displays the full NFT collection in a responsive grid
- Search by Token ID
- Sort by Rarity Rank (ascending) or any trait filter
- Live data from the #3.1 backend API
- Rank badges, trait pills, and score display per card

### Tech Stack

- **Framework:** Next.js 14 (App Router)
- **UI Components:** Shadcn/ui (Radix UI primitives)
- **Data Fetching:** SWR or React Query
- **Styling:** Tailwind CSS

### Pages & Components

```
app/
├── page.tsx                  # Leaderboard root — collection grid
├── token/[id]/page.tsx       # Token detail — full trait breakdown
└── layout.tsx

components/
├── LeaderboardGrid.tsx       # Virtualized NFT card grid
├── TokenCard.tsx             # Rank badge + score + trait pills
├── SearchBar.tsx             # Token ID search
├── SortControls.tsx          # Rank / trait sort dropdowns
└── TraitFilter.tsx           # Multi-select trait filter panel
```

### Key UI Behaviours

- **Search:** debounced input filters grid client-side; falls back to API query for large collections
- **Sort:** `?sort=rank|score|trait_type:value` query param, persisted in URL
- **Pagination:** infinite scroll via Intersection Observer
- **Rank badge:** colour-coded by tier (top 1% = gold, top 10% = silver, etc.)

---

## Issue #3.3 — Static Metadata Copy Updates

### What it does

Updates the project landing page and onboarding documentation to explain:

1. How rarity scores are calculated (trait frequency formula)
2. What each rank tier means
3. How to interpret the leaderboard
4. How new mints affect existing rankings

### Files to update

- `docs/how-rarity-works.md` — full explainer with formula and examples
- `app/page.tsx` (hero section) — short plain-English summary
- `README.md` (this file) — kept in sync with implementation

---

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- A funded Stellar testnet account with a deployed Soroban NFT contract

### Installation

```bash
# 1. Clone
git clone <repo-url>
cd nft-rarity-engine

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL, CONTRACT_ID, SOROBAN_RPC_URL, REDIS_URL

# 4. Run database migrations
npx prisma migrate deploy

# 5. Start the ingestion pipeline
npm run pipeline

# 6. Start the frontend (separate terminal)
npm run dev
```

### Running Tests

```bash
npm test                  # unit tests (rarity calculator)
npm run test:integration  # requires live DB + Redis
```

---

## Project Structure

```
.
├── pipeline/             # Issue #3.1 — ingestion + rarity engine
│   ├── ingestor.ts       # Soroban event poller
│   ├── rarity.ts         # Score calculation logic
│   └── db.ts             # Prisma client + query helpers
├── app/                  # Issue #3.2 — Next.js frontend
│   ├── api/              # Route handlers (proxies pipeline DB)
│   └── ...               # UI pages and components
├── docs/                 # Issue #3.3 — static copy
├── prisma/
│   └── schema.prisma
└── .env.example
```

---

## Scoring & Points

| Issue | Points | Status |
|-------|--------|--------|
| #3.1 Metadata Ingestion & Rarity Calculator | 200 | — |
| #3.2 Rarity Leaderboard Grid | 150 | — |
| #3.3 Static Metadata Copy Updates | 100 | — |
| **Total** | **450** | |

---

## License

MIT

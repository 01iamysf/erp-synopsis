# TradeFlow ERP (Next.js + TypeScript + Tailwind CSS)

Product blueprint, learning guide, management presentation, and interactive wholesale & distribution ERP prototype by **TheBackends**.

## Tech Stack

- **Framework:** Next.js (App Router, Static Export ready)
- **Language:** TypeScript (`.ts` / `.tsx`)
- **Styling:** Tailwind CSS v4 (with light/dark mode support)
- **Data & Domain Engine:** Pure JSON (`data/*.json`) + TypeScript double-entry accounting, inventory ledger, and document workflow modules (`src/lib/erp/`)

## Getting Started

### 1. Install dependencies
```powershell
npm install
```

### 2. Run the development server
```powershell
npm run dev
```
Open **http://localhost:3000** in your browser.

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js local development server at `http://localhost:3000` |
| `npm run build` | Generate production static export in `out/` |
| `npm run typecheck` | Run TypeScript compiler type verification |
| `npm test` | Execute all 40 ERP business-logic assertions |

# PARTYUP.ORG v2 — Complete Political Party Infrastructure

Nonpartisan shared infrastructure for U.S. political parties built on official government records, explicit authority handoffs, and zero fake completion.

## Live Verified Scope
- **2026 FEC Political Party Registry (`/registry`)**: All 629 active 2025–2026 federal political party committees compiled from official FEC bulk downloads (`cm26.zip` + `webk26.zip`), with open CSV/JSON exports (`/data/fec-party-committees-2026.csv`, `/data/fec-party-committees-2026.json`) and live OpenFEC API search across 3,713+ total party committees.
- **Individual Committee Dossiers (`/committee/[id]`)**: Full 2026 financial statement + live filed FEC reports (Form 1, Form 3X, amendments) with direct clickable official PDF links and 1-click Workspace import.
- **56-Jurisdiction Election & Disclosure Hubs (`/states` & `/states/[code]`)**: Every U.S. state, DC, and territory mapped to its official campaign finance disclosure office (FEC Combined Federal/State Disclosure Directory) and official election authority (U.S. Election Assistance Commission), paired with active 2026 FEC committees in that jurisdiction and an interactive petition drive calculator.
- **Interactive Statutory Tools**:
  - 2025–2026 FEC Party Contribution Limits & Prohibited Source Screener (`/tools/contribution-limits`)
  - FEC Form 1 & IRS Section 527 Registration Planner (`/tools/form-1-prep`)
  - Ballot Access Petition & Field Operations Calculator (`/tools/petition-calculator`)
  - Political Party Bylaws & Founding Governance Charter Builder (`/tools/bylaws-builder`)
- **Local-First 7-Tab Party Workspace (`/workspace`)**: Browser-stored workspace with portable `PU-V2-...` recovery receipts, `.partyup.json` backups, live FEC ID verification, 2026–2027 `.ics` statutory calendar export, and local ledger with `$200` itemization & annual cap alerts.

## Commands
```bash
npm run refresh-data   # Pull fresh 2026 FEC bulk files & rebuild JSON/CSV datasets
npm run typecheck      # Run TypeScript check
npm run build          # Static + serverless production build
```

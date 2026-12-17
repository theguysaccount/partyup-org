import { fecDataset, jurisdictionDataset, formatUsd } from '@/lib/fec-data';
import { LOCALES, LOCALE_CODES } from '@/lib/locales';
import { FEC_VERIFIED_DATE } from '@/data/fec-rules';

export const revalidate = false;

export async function GET() {
  const s = fecDataset.summary;
  const body = `# PARTYUP.ORG — Complete Political Party Infrastructure

> Nonpartisan shared infrastructure to inspect official U.S. political party records, navigate all 56 federal/state/territorial election authorities, verify 2025–2026 statutory contribution limits, prepare FEC Form 1 / IRS 527 / bylaws / petition packets, and route cleanly to responsible government filing systems.

Canonical URL: https://partyup.org/
Verified Data Snapshot: ${FEC_VERIFIED_DATE}

## Product Integrity Rule
PartyUp.org never labels a government action complete unless an official government record or authority confirmation supports it. PartyUp does not transmit government filings or take custody of FECFile+, IRS, or state portal credentials.

## Verified 2026 FEC Party Dataset Summary
- Active 2026 Federal Political Party Committees (FEC types X, Y, Z): ${s.totalCommittees} (${s.qualifiedCommittees} qualified Y, ${s.nonqualifiedCommittees} nonqualified X)
- Total 2026 Cycle Federal Party Receipts: ${formatUsd(s.totalReceipts, true)} (Cash on Hand: ${formatUsd(s.totalCashOnHand, true)})
- Democratic (FEC-coded DEM / DFL): ${s.byBloc.democratic.committees} committees · ${formatUsd(s.byBloc.democratic.totalReceipts, true)} receipts
- Republican (FEC-coded REP / GOP): ${s.byBloc.republican.committees} committees · ${formatUsd(s.byBloc.republican.totalReceipts, true)} receipts
- Named Minor & Independent Parties (Libertarian, Working Families, Green, Conservative, Constitution, Reform, Forward, Independent, etc.): ${s.byBloc.named_minor_or_independent.committees} committees · ${formatUsd(s.byBloc.named_minor_or_independent.totalReceipts, true)} receipts
- Uncoded / Other in FEC Master: ${s.byBloc.uncoded_or_other.committees} committees · ${formatUsd(s.byBloc.uncoded_or_other.totalReceipts, true)} receipts (includes C00894162 Trump Vance Inaugural Committee, Inc.)
- Official U.S. Jurisdictions Mapped: ${jurisdictionDataset.jurisdictions.length} (50 states, DC, and 5 territories)

## Core Pages & Interactive Tools
- Home & Instant FEC Search: https://partyup.org/
- Start-a-Party 10-Step Interactive Launch Wizard: https://partyup.org/start
- 50-State + DC New Political Party Ballot Access Matrix: https://partyup.org/ballot-access
- 2026 U.S. Political Party Committee Registry (${s.totalCommittees} committees + live OpenFEC search): https://partyup.org/registry
- Side-by-Side 2026 FEC Committee Comparator: https://partyup.org/compare
- 56 U.S. State & Territorial Authorities Directory: https://partyup.org/states
- Individual Committee Dossiers (with live FEC filed PDFs): https://partyup.org/committee/C00255695
- 2025–2026 FEC Party Contribution Limits & Prohibited-Source Screener: https://partyup.org/tools/contribution-limits
- FEC Form 1 & IRS Section 527 Registration Planner: https://partyup.org/tools/form-1-prep
- Committee Banking Resolution & IRS Section 527 EIN Kit: https://partyup.org/tools/banking-resolution
- FEC 11 CFR 110.11 Paid-For-By Disclaimers & Donor Compliance Kit: https://partyup.org/tools/disclaimers
- Party Launch Budget & Donor Pyramid Modeler: https://partyup.org/tools/launch-budget
- Ballot Access Petition & Field Operations Calculator: https://partyup.org/tools/petition-calculator
- Political Party Bylaws & Founding Charter Builder: https://partyup.org/tools/bylaws-builder
- Private 9-Tab Local-First Party Workspace: https://partyup.org/workspace
- Participating Party Network Standard: https://partyup.org/network
- Connection Map & Architecture Boundaries: https://partyup.org/blueprint
- Official Sources & Methodology: https://partyup.org/sources
- Lead / Steward PARTYUP.ORG: https://partyup.org/lead

## Open Machine-Readable Data & Live API
- 2026 FEC Party Committees CSV: https://partyup.org/data/fec-party-committees-2026.csv
- 2026 FEC Party Committees JSON: https://partyup.org/data/fec-party-committees-2026.json
- 56-Jurisdiction Official Agencies JSON: https://partyup.org/data/state-election-authorities-56.json
- 50-State + DC Ballot Access Statutes JSON: https://partyup.org/data/ballot-access-51-statutes.json
- Live OpenFEC Search API: https://partyup.org/api/fec?query=<term>
- Live OpenFEC Committee Filings & PDFs API: https://partyup.org/api/fec?committeeId=<C00000000>

## Localized Entry Hubs
${LOCALE_CODES.map((c) => `- ${LOCALES[c].name}: https://partyup.org/lang/${c}`).join('\n')}

## Sitemaps
- https://partyup.org/sitemap.xml
- https://partyup.org/sitemap-locales.xml
`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}

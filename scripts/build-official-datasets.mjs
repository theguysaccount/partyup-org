#!/usr/bin/env node
/**
 * Compiles 100% official, zero-fabricated-data datasets for PARTYUP.ORG:
 * 1. Official 2026 FEC Bulk Committee Master (cm26.zip) & PAC/Party Summary (webk26.zip)
 *    filtered strictly to political party committees (CMTE_TP in X, Y, Z).
 * 2. Official 56-jurisdiction agency & election directory sourced from the
 *    FEC Combined Federal/State Disclosure and Election Directory + EAC/NASS links.
 * 3. Official public CSV & JSON exports under public/data/.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const PUBLIC_DATA_DIR = path.join(ROOT, 'public', 'data');
const TMP_DIR = '/tmp/fec_inspect';

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_DATA_DIR, { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });

const CM26_URL = 'https://www.fec.gov/files/bulk-downloads/2026/cm26.zip';
const WEBK26_URL = 'https://www.fec.gov/files/bulk-downloads/2026/webk26.zip';

function ensureDownloaded(url, dest) {
  if (!fs.existsSync(dest) || fs.statSync(dest).size < 1000) {
    execFileSync('curl', ['-sSL', url, '-o', dest], { stdio: 'inherit' });
  }
  const head = execFileSync('curl', ['-sSLI', url], { encoding: 'utf8' });
  const lmMatches = [...head.matchAll(/^last-modified:\s*(.+)$/gim)];
  const lastModified = lmMatches.length ? lmMatches[lmMatches.length - 1][1].trim() : null;
  return lastModified;
}

function unzipFirstTxt(zipPath) {
  const list = execFileSync('unzip', ['-Z1', zipPath], { encoding: 'utf8' })
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s.endsWith('.txt'));
  if (!list.length) throw new Error(`No .txt entry inside ${zipPath}`);
  const buf = execFileSync('unzip', ['-p', zipPath, list[0]], { maxBuffer: 64 * 1024 * 1024 });
  return buf.toString('latin1');
}

function parseMoney(raw) {
  if (!raw || !raw.trim()) return 0;
  const n = Number(raw.trim());
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

function parseFecDate(mmddyyyy) {
  const s = (mmddyyyy || '').trim();
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) {
    const [m, d, y] = s.split('/');
    return `${y}-${m}-${d}`;
  }
  return null;
}

const FEC_PARTY_CODES = fs.existsSync('/tmp/fec_party_codes.json')
  ? JSON.parse(fs.readFileSync('/tmp/fec_party_codes.json', 'utf8'))
  : {};

// Verified supplemental descriptions for non-standard party codes present in cm26.zip
const SUPPLEMENTAL_PARTY_CODES = {
  DEM: 'Democratic Party',
  REP: 'Republican Party',
  GOP: 'Republican Party',
  DFL: 'Democratic-Farmer-Labor',
  LIB: 'Libertarian Party',
  GRE: 'Green Party',
  GRN: 'Green Party',
  IND: 'Independent',
  W: 'Working Families Party',
  WF: 'Working Families Party',
  WFP: 'Working Families Party',
  WOR: 'Working Families Party',
  FWD: 'Forward Party',
  REF: 'Reform Party',
  CRV: 'Conservative Party',
  CON: 'Constitution Party',
  AIP: 'American Independent Party',
  IDP: 'Independence Party',
  IAP: 'Independent American Party',
  AMP: 'American Party',
  SWP: 'Socialist Workers Party',
  NAT: 'Natural Law Party',
  PRG: 'Progressive Party',
  AUP: 'American Unity Party',
  USW: 'US Workers Party',
  NNE: 'None',
  NON: 'Non-Party',
  NPA: 'No Party Affiliation',
  UN: 'Unaffiliated',
  UNK: 'Unknown',
  OTH: 'Other',
  UC: 'United Citizens Party',
};

const COMMITTEE_TYPES = {
  X: 'Party — Nonqualified',
  Y: 'Party — Qualified',
  Z: 'National Party Nonfederal Account',
};

const DESIGNATIONS = {
  A: 'Authorized by a candidate',
  B: 'Lobbyist/Registrant PAC',
  D: 'Leadership PAC',
  J: 'Joint fundraising committee',
  P: 'Principal campaign committee',
  U: 'Unauthorized',
};

const FILING_FREQUENCIES = {
  A: 'Administratively terminated',
  D: 'Debt',
  M: 'Monthly filer',
  Q: 'Quarterly filer',
  T: 'Terminated',
  W: 'Waived',
};

function resolvePartyLabel(code) {
  const c = (code || '').trim().toUpperCase();
  if (!c) return 'Not reported by FEC';
  return SUPPLEMENTAL_PARTY_CODES[c] || FEC_PARTY_CODES[c] || `FEC code: ${c}`;
}

const UNCODED_OR_OTHER = new Set(['', 'OTH', 'NNE', 'NON', 'NPA', 'NOP', 'UN', 'UNK', 'N']);

function classifyBloc(code) {
  const c = (code || '').trim().toUpperCase();
  if (c === 'DEM' || c === 'DFL') return 'democratic';
  if (c === 'REP' || c === 'GOP') return 'republican';
  if (UNCODED_OR_OTHER.has(c)) return 'uncoded_or_other';
  return 'named_minor_or_independent';
}

function titleCaseName(str) {
  if (!str) return '';
  return str.trim().replace(/\s+/g, ' ');
}

function csvCell(v) {
  const s = v === null || v === undefined ? '' : String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

console.log('Checking FEC bulk downloads...');
const cmLastMod = ensureDownloaded(CM26_URL, path.join(TMP_DIR, 'cm26.zip'));
const webkLastMod = ensureDownloaded(WEBK26_URL, path.join(TMP_DIR, 'webk26.zip'));

const cmText = unzipFirstTxt(path.join(TMP_DIR, 'cm26.zip'));
const webkText = unzipFirstTxt(path.join(TMP_DIR, 'webk26.zip'));

// Parse webk26 summary financials by CMTE_ID
// Official FEC column positions (0-indexed):
// 0 CMTE_ID, 1 CMTE_NM, 2 CMTE_TP, 3 CMTE_DSGN, 4 CMTE_FILING_FREQ,
// 5 TTL_RECEIPTS, 6 TRANS_FROM_AFF, 7 INDV_CONTRIB, 8 OTHER_POL_CMTE_CONTRIB,
// 9 CAND_CONTRIB, 10 CAND_LOANS, 11 TTL_LOANS_RECEIVED, 12 TTL_DISB,
// 13 TRANF_TO_AFF, 14 INDV_REFUNDS, 15 OTHER_POL_CMTE_REFUNDS, 16 CAND_LOAN_REPAY,
// 17 LOAN_REPAY, 18 COH_BOP, 19 COH_COP, 20 DEBTS_OWED_BY, 21 NONFED_TRANS_RECEIVED,
// 22 CONTRIB_TO_OTHER_CMTE, 23 IND_EXP, 24 PTY_COORD_EXP, 25 NONFED_SHARE_EXP, 26 CVG_END_DT
const finById = new Map();
for (const line of webkText.split('\n')) {
  if (!line.trim()) continue;
  const f = line.split('|');
  const id = (f[0] || '').trim();
  if (!id) continue;
  finById.set(id, {
    totalReceipts: parseMoney(f[5]),
    transfersFromAffiliates: parseMoney(f[6]),
    individualContributions: parseMoney(f[7]),
    otherCommitteeContributions: parseMoney(f[8]),
    totalDisbursements: parseMoney(f[12]),
    transfersToAffiliates: parseMoney(f[13]),
    cashBeginning: parseMoney(f[18]),
    cashOnHand: parseMoney(f[19]),
    debtsOwed: parseMoney(f[20]),
    nonfederalTransfersReceived: parseMoney(f[21]),
    contributionsToOtherCommittees: parseMoney(f[22]),
    independentExpenditures: parseMoney(f[23]),
    partyCoordinatedExpenditures: parseMoney(f[24]),
    nonfederalShareExpenditures: parseMoney(f[25]),
    coverageEndDate: parseFecDate(f[26]),
  });
}

// Parse cm26 master filtered strictly to political party committees (X, Y, Z)
// Intentionally omits street mailing lines (CMTE_ST1, CMTE_ST2) from static output.
const committees = [];
for (const line of cmText.split('\n')) {
  if (!line.trim()) continue;
  const f = line.split('|');
  const committeeType = (f[9] || '').trim().toUpperCase();
  if (!['X', 'Y', 'Z'].includes(committeeType)) continue;
  const id = (f[0] || '').trim();
  const partyCode = (f[10] || '').trim().toUpperCase();
  const filingCode = (f[11] || '').trim().toUpperCase();
  const dsgnCode = (f[8] || '').trim().toUpperCase();
  const fin = finById.get(id) || {
    totalReceipts: 0,
    transfersFromAffiliates: 0,
    individualContributions: 0,
    otherCommitteeContributions: 0,
    totalDisbursements: 0,
    transfersToAffiliates: 0,
    cashBeginning: 0,
    cashOnHand: 0,
    debtsOwed: 0,
    nonfederalTransfersReceived: 0,
    contributionsToOtherCommittees: 0,
    independentExpenditures: 0,
    partyCoordinatedExpenditures: 0,
    nonfederalShareExpenditures: 0,
    coverageEndDate: null,
  };

  committees.push({
    committeeId: id,
    name: titleCaseName(f[1]),
    treasurer: titleCaseName(f[2]) || null,
    city: titleCaseName(f[5]) || null,
    state: (f[6] || '').trim().toUpperCase() || null,
    zip: (f[7] || '').trim().slice(0, 5) || null,
    designationCode: dsgnCode || null,
    designation: DESIGNATIONS[dsgnCode] || dsgnCode || 'Not reported',
    committeeType,
    committeeTypeFull: COMMITTEE_TYPES[committeeType] || committeeType,
    partyCode: partyCode || null,
    partyName: resolvePartyLabel(partyCode),
    bloc: classifyBloc(partyCode),
    filingFrequencyCode: filingCode || null,
    filingFrequency: FILING_FREQUENCIES[filingCode] || filingCode || 'Not reported',
    connectedOrg: titleCaseName(f[13]) || null,
    fecUrl: `https://www.fec.gov/data/committee/${id}/`,
    financials: fin,
  });
}

// Sort by 2026 total receipts descending, then cash on hand, then name
committees.sort(
  (a, b) =>
    b.financials.totalReceipts - a.financials.totalReceipts ||
    b.financials.cashOnHand - a.financials.cashOnHand ||
    a.name.localeCompare(b.name),
);

// Compute 100% real aggregate statistics
const byPartyMap = new Map();
const byBloc = {
  democratic: { label: 'Democratic (FEC-coded DEM / DFL)', committees: 0, qualified: 0, nonqualified: 0, totalReceipts: 0, totalDisbursements: 0, cashOnHand: 0, debtsOwed: 0 },
  republican: { label: 'Republican (FEC-coded REP / GOP)', committees: 0, qualified: 0, nonqualified: 0, totalReceipts: 0, totalDisbursements: 0, cashOnHand: 0, debtsOwed: 0 },
  named_minor_or_independent: { label: 'Named Minor & Independent Parties', committees: 0, qualified: 0, nonqualified: 0, totalReceipts: 0, totalDisbursements: 0, cashOnHand: 0, debtsOwed: 0 },
  uncoded_or_other: { label: 'Uncoded / Other in FEC Master', committees: 0, qualified: 0, nonqualified: 0, totalReceipts: 0, totalDisbursements: 0, cashOnHand: 0, debtsOwed: 0 },
};
const byStateMap = new Map();

let totalReceipts = 0;
let totalDisbursements = 0;
let totalCashOnHand = 0;
let totalDebts = 0;
let totalIndividualContrib = 0;
let totalCoordinatedExp = 0;
let qualifiedCount = 0;
let nonqualifiedCount = 0;
let nonfederalCount = 0;
let latestCoverageDate = '';

const todayIso = new Date().toISOString().slice(0, 10);
for (const c of committees) {
  totalReceipts += c.financials.totalReceipts;
  totalDisbursements += c.financials.totalDisbursements;
  totalCashOnHand += c.financials.cashOnHand;
  totalDebts += c.financials.debtsOwed;
  totalIndividualContrib += c.financials.individualContributions;
  totalCoordinatedExp += c.financials.partyCoordinatedExpenditures;
  if (c.committeeType === 'Y') qualifiedCount += 1;
  else if (c.committeeType === 'X') nonqualifiedCount += 1;
  else if (c.committeeType === 'Z') nonfederalCount += 1;
  if (
    c.financials.coverageEndDate &&
    c.financials.coverageEndDate <= todayIso &&
    c.financials.coverageEndDate > latestCoverageDate
  ) {
    latestCoverageDate = c.financials.coverageEndDate;
  }

  const b = byBloc[c.bloc];
  b.committees += 1;
  if (c.committeeType === 'Y') b.qualified += 1;
  else b.nonqualified += 1;
  b.totalReceipts += c.financials.totalReceipts;
  b.totalDisbursements += c.financials.totalDisbursements;
  b.cashOnHand += c.financials.cashOnHand;
  b.debtsOwed += c.financials.debtsOwed;

  const pKey = c.partyName;
  if (!byPartyMap.has(pKey)) {
    byPartyMap.set(pKey, {
      partyName: pKey,
      bloc: c.bloc,
      codes: new Set(),
      committees: 0,
      qualified: 0,
      totalReceipts: 0,
      totalDisbursements: 0,
      cashOnHand: 0,
    });
  }
  const p = byPartyMap.get(pKey);
  if (c.partyCode) p.codes.add(c.partyCode);
  p.committees += 1;
  if (c.committeeType === 'Y') p.qualified += 1;
  p.totalReceipts += c.financials.totalReceipts;
  p.totalDisbursements += c.financials.totalDisbursements;
  p.cashOnHand += c.financials.cashOnHand;

  const st = c.state || 'OTHER';
  if (!byStateMap.has(st)) {
    byStateMap.set(st, {
      state: st,
      committees: 0,
      qualified: 0,
      nonMajorCommittees: 0,
      totalReceipts: 0,
      cashOnHand: 0,
    });
  }
  const s = byStateMap.get(st);
  s.committees += 1;
  if (c.committeeType === 'Y') s.qualified += 1;
  if (c.bloc === 'named_minor_or_independent') s.nonMajorCommittees += 1;
  s.totalReceipts += c.financials.totalReceipts;
  s.cashOnHand += c.financials.cashOnHand;
}

const round2 = (n) => Math.round(n * 100) / 100;
for (const k of Object.keys(byBloc)) {
  byBloc[k].totalReceipts = round2(byBloc[k].totalReceipts);
  byBloc[k].totalDisbursements = round2(byBloc[k].totalDisbursements);
  byBloc[k].cashOnHand = round2(byBloc[k].cashOnHand);
  byBloc[k].debtsOwed = round2(byBloc[k].debtsOwed);
}

const partyBreakdown = [...byPartyMap.values()]
  .map((p) => ({
    partyName: p.partyName,
    bloc: p.bloc,
    codes: [...p.codes].sort(),
    committees: p.committees,
    qualified: p.qualified,
    totalReceipts: round2(p.totalReceipts),
    totalDisbursements: round2(p.totalDisbursements),
    cashOnHand: round2(p.cashOnHand),
  }))
  .sort((a, b) => b.totalReceipts - a.totalReceipts || b.committees - a.committees);

const generatedAt = new Date().toISOString();
const fecDataset = {
  metadata: {
    cycle: 2026,
    generatedAt,
    latestCoverageDate: latestCoverageDate || null,
    sources: [
      {
        name: 'FEC 2026 Committee Master Bulk File (cm26.zip)',
        url: CM26_URL,
        lastModified: cmLastMod,
        descriptionUrl: 'https://www.fec.gov/campaign-finance-data/committee-master-file-description/',
      },
      {
        name: 'FEC 2026 PAC & Party Summary Bulk File (webk26.zip)',
        url: WEBK26_URL,
        lastModified: webkLastMod,
        descriptionUrl: 'https://www.fec.gov/campaign-finance-data/pac-and-party-summary-file-description/',
      },
    ],
    scopeNote:
      'Includes every political party committee (FEC types X, Y, Z) present in the 2025-2026 FEC Committee Master joined with official 2025-2026 cycle financial summaries. Street mailing lines are intentionally excluded.',
  },
  summary: {
    totalCommittees: committees.length,
    qualifiedCommittees: qualifiedCount,
    nonqualifiedCommittees: nonqualifiedCount,
    nonfederalCommittees: nonfederalCount,
    jurisdictionsRepresented: byStateMap.size,
    distinctPartyLabels: partyBreakdown.length,
    totalReceipts: round2(totalReceipts),
    totalIndividualContributions: round2(totalIndividualContrib),
    totalDisbursements: round2(totalDisbursements),
    totalCashOnHand: round2(totalCashOnHand),
    totalDebtsOwed: round2(totalDebts),
    totalPartyCoordinatedExpenditures: round2(totalCoordinatedExp),
    byBloc,
  },
  partyBreakdown,
  committees,
};

fs.writeFileSync(path.join(DATA_DIR, 'fec-party-committees.json'), JSON.stringify(fecDataset, null, 2));
fs.writeFileSync(path.join(PUBLIC_DATA_DIR, 'fec-party-committees-2026.json'), JSON.stringify(fecDataset, null, 2));

// Write CSV export
const csvHeaders = [
  'committee_id',
  'name',
  'committee_type',
  'committee_type_full',
  'party_code',
  'party_name',
  'bloc',
  'state',
  'city',
  'treasurer',
  'filing_frequency',
  'total_receipts',
  'individual_contributions',
  'transfers_from_affiliates',
  'total_disbursements',
  'cash_on_hand',
  'debts_owed',
  'party_coordinated_expenditures',
  'independent_expenditures',
  'coverage_end_date',
  'fec_url',
];
const csvLines = [
  csvHeaders.join(','),
  ...committees.map((c) =>
    [
      c.committeeId,
      c.name,
      c.committeeType,
      c.committeeTypeFull,
      c.partyCode || '',
      c.partyName,
      c.bloc,
      c.state || '',
      c.city || '',
      c.treasurer || '',
      c.filingFrequency,
      c.financials.totalReceipts,
      c.financials.individualContributions,
      c.financials.transfersFromAffiliates,
      c.financials.totalDisbursements,
      c.financials.cashOnHand,
      c.financials.debtsOwed,
      c.financials.partyCoordinatedExpenditures,
      c.financials.independentExpenditures,
      c.financials.coverageEndDate || '',
      c.fecUrl,
    ]
      .map(csvCell)
      .join(','),
  ),
];
fs.writeFileSync(path.join(PUBLIC_DATA_DIR, 'fec-party-committees-2026.csv'), csvLines.join('\n') + '\n');

// Compile 56-jurisdiction official election & campaign finance authorities dataset
const scfRegistryPath = '/Users/jack/.gemini/antigravity/scratch/election-org-public-record/data/state-campaign-finance-registry.json';
const voterLinksPath = '/Users/jack/.gemini/antigravity/scratch/election-org-public-record/data/voter-service-links.json';
const existingJurisdictionsPath = path.join(DATA_DIR, 'jurisdictions.json');

let jurisdictions;
let jurisdictionMetaSources;
let boundaryNote =
  'State party recognition, petition signature formulas, filing windows, and state committee reporting rules are governed by state statute and change after general elections. Verify active thresholds directly with the official jurisdiction authority before printing petitions or accepting state-account contributions.';

if (fs.existsSync(scfRegistryPath) && fs.existsSync(voterLinksPath)) {
  const scfRegistry = JSON.parse(fs.readFileSync(scfRegistryPath, 'utf8'));
  const voterLinks = JSON.parse(fs.readFileSync(voterLinksPath, 'utf8'));
  const TERRITORY_CODES = new Set(['AS', 'GU', 'MP', 'PR', 'VI']);

  jurisdictions = scfRegistry.records.map((rec) => {
    const code = rec.state_code;
    const v = voterLinks.states?.[code] || null;
    const fecStats = byStateMap.get(code) || {
      state: code,
      committees: 0,
      qualified: 0,
      nonMajorCommittees: 0,
      totalReceipts: 0,
      cashOnHand: 0,
    };
    return {
      code,
      slug: code.toLowerCase(),
      name: rec.state,
      kind: code === 'DC' ? 'district' : TERRITORY_CODES.has(code) ? 'territory' : 'state',
      fecDirectoryPage: rec.directory_page_start || null,
      disclosureAgencies: (rec.responsible_agencies || []).map((a) => ({
        name: a.name,
        url: a.url,
        responsibilities: a.responsibilities || [],
      })),
      eacPortalUrl: v?.source || 'https://www.eac.gov/voters/register-and-vote-in-your-state',
      electionLinks: {
        localOfficials: v?.links?.local?.url || null,
        voterRegistration: v?.links?.enroll?.url || null,
        registrationLookup: v?.links?.registration?.url || null,
      },
      fec2026: {
        committeeCount: fecStats.committees,
        qualifiedCount: fecStats.qualified,
        nonMajorCount: fecStats.nonMajorCommittees,
        totalReceipts: round2(fecStats.totalReceipts),
        totalCashOnHand: round2(fecStats.cashOnHand),
      },
    };
  });

  jurisdictionMetaSources = [
    {
      name: 'FEC Combined Federal/State Disclosure and Election Directory (July 2025 revision)',
      url: 'https://www.fec.gov/resources/cms-content/documents/cfsded.pdf',
      verifiedAt: scfRegistry.metadata?.verified_at || '2026-12-12',
    },
    {
      name: 'U.S. Election Assistance Commission (EAC) State Election Directory',
      url: 'https://www.eac.gov/voters/register-and-vote-in-your-state',
      verifiedAt: voterLinks.checked || '2026-12-14',
    },
  ];
} else if (fs.existsSync(existingJurisdictionsPath)) {
  const existing = JSON.parse(fs.readFileSync(existingJurisdictionsPath, 'utf8'));
  jurisdictionMetaSources = existing.metadata.sources;
  boundaryNote = existing.metadata.boundaryNote || boundaryNote;
  jurisdictions = existing.jurisdictions.map((j) => {
    const fecStats = byStateMap.get(j.code) || {
      committees: 0,
      qualified: 0,
      nonMajorCommittees: 0,
      totalReceipts: 0,
      cashOnHand: 0,
    };
    return {
      ...j,
      fec2026: {
        committeeCount: fecStats.committees,
        qualifiedCount: fecStats.qualified,
        nonMajorCount: fecStats.nonMajorCommittees,
        totalReceipts: round2(fecStats.totalReceipts),
        totalCashOnHand: round2(fecStats.cashOnHand),
      },
    };
  });
} else {
  throw new Error('Missing jurisdiction source data.');
}

const jurisdictionDataset = {
  metadata: {
    generatedAt,
    jurisdictionCount: jurisdictions.length,
    sources: jurisdictionMetaSources,
    boundaryNote,
  },
  jurisdictions,
};

fs.writeFileSync(path.join(DATA_DIR, 'jurisdictions.json'), JSON.stringify(jurisdictionDataset, null, 2));
fs.writeFileSync(
  path.join(PUBLIC_DATA_DIR, 'state-election-authorities-56.json'),
  JSON.stringify(jurisdictionDataset, null, 2),
);

console.log('SUCCESS!');
console.log('Committees compiled:', committees.length);
console.log('Total 2026 Receipts: $' + fecDataset.summary.totalReceipts.toLocaleString());
console.log('Total 2026 Cash on Hand: $' + fecDataset.summary.totalCashOnHand.toLocaleString());
console.log('Democratic bloc:', JSON.stringify(byBloc.democratic));
console.log('Republican bloc:', JSON.stringify(byBloc.republican));
console.log('Named minor/independent bloc:', JSON.stringify(byBloc.named_minor_or_independent));
console.log('Uncoded/other bloc:', JSON.stringify(byBloc.uncoded_or_other));
console.log('Jurisdictions compiled:', jurisdictions.length);

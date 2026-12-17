export interface LinkedFecCommittee {
  committeeId: string;
  name: string;
  committeeType: string;
  committeeTypeFull: string;
  partyCode: string | null;
  partyName: string;
  state: string | null;
  city: string | null;
  treasurer: string | null;
  designation: string;
  filingFrequency: string;
  sourceUrl: string;
  verifiedAt: string;
  totalReceipts?: number;
  totalDisbursements?: number;
  cashOnHand?: number;
  debtsOwed?: number;
  coverageEndDate?: string | null;
}

export interface Form1Draft {
  committeeName: string;
  street1: string;
  street2: string;
  city: string;
  state: string;
  zip: string;
  email: string;
  website: string;
  committeeType: 'X' | 'Y';
  partyCode: string;
  partyScope: 'NAT' | 'STA' | 'LOC';
  treasurerName: string;
  treasurerPhone: string;
  custodianName: string;
  assistantTreasurerName: string;
  bankName: string;
  bankCityState: string;
  filingFrequency: 'M' | 'Q';
}

export interface LedgerEntry {
  id: string;
  date: string;
  kind: 'receipt' | 'disbursement';
  counterparty: string;
  donorType?: 'individual' | 'multicandidate_pac' | 'nonmulticandidate_pac' | 'party_transfer' | 'other';
  occupation?: string;
  employer?: string;
  amount: number;
  memo: string;
}

export interface PetitionPlan {
  jurisdiction: string;
  targetValidSignatures: number;
  validityBufferPct: number;
  deadlineDate: string;
  signaturesPerCirculatorHour: number;
  hoursPerShift: number;
  paidCostPerSignature: number;
}

export interface PartyWorkspace {
  version: 2;
  id: string;
  partyName: string;
  organizerName: string;
  organizerEmail: string;
  jurisdiction: string;
  scope: 'local' | 'state' | 'national';
  phase: 'forming' | 'filing' | 'organizing' | 'operating';
  affiliation: string;
  goals: string;
  primaryColor: string;
  secondaryColor: string;
  createdAt: string;
  updatedAt: string;
  linkedCommittees: LinkedFecCommittee[];
  form1Draft: Form1Draft;
  ledger: LedgerEntry[];
  petitionPlan: PetitionPlan;
  launchChecklist?: Record<string, boolean>;
}

export const WORKSPACE_STORAGE_KEY = 'partyup-v2-workspace';

export function getMonogram(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (!parts.length) return 'P↑';
  return parts.map((p) => p[0]?.toUpperCase() || '').join('');
}

export function createEmptyWorkspace(init: {
  partyName: string;
  organizerName: string;
  organizerEmail: string;
  jurisdiction: string;
  scope: 'local' | 'state' | 'national';
  phase: 'forming' | 'filing' | 'organizing' | 'operating';
  affiliation?: string;
  goals: string;
  primaryColor: string;
  secondaryColor?: string;
}): PartyWorkspace {
  const now = new Date().toISOString();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  const stateVal = init.jurisdiction === 'US' ? '' : init.jurisdiction;
  return {
    version: 2,
    id: `PU-${rand}`,
    partyName: init.partyName.trim(),
    organizerName: init.organizerName.trim(),
    organizerEmail: init.organizerEmail.trim(),
    jurisdiction: init.jurisdiction || 'US',
    scope: init.scope || 'state',
    phase: init.phase || 'forming',
    affiliation: (init.affiliation || '').trim(),
    goals: init.goals.trim(),
    primaryColor: init.primaryColor || '#1D4ED8',
    secondaryColor: init.secondaryColor || '',
    createdAt: now,
    updatedAt: now,
    linkedCommittees: [],
    form1Draft: {
      committeeName: init.partyName.trim(),
      street1: '',
      street2: '',
      city: '',
      state: stateVal,
      zip: '',
      email: init.organizerEmail.trim(),
      website: '',
      committeeType: 'X',
      partyCode: 'OTH',
      partyScope: init.scope === 'national' ? 'NAT' : init.scope === 'local' ? 'LOC' : 'STA',
      treasurerName: init.organizerName.trim(),
      treasurerPhone: '',
      custodianName: init.organizerName.trim(),
      assistantTreasurerName: '',
      bankName: '',
      bankCityState: '',
      filingFrequency: init.scope === 'national' ? 'M' : 'Q',
    },
    ledger: [],
    petitionPlan: {
      jurisdiction: init.jurisdiction || 'US',
      targetValidSignatures: 10000,
      validityBufferPct: 35,
      deadlineDate: '2028-06-01',
      signaturesPerCirculatorHour: 12,
      hoursPerShift: 4,
      paidCostPerSignature: 0,
    },
    launchChecklist: {},
  };
}

export function loadWorkspace(): PartyWorkspace | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PartyWorkspace;
    if (!parsed || parsed.version !== 2 || !parsed.partyName) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveWorkspace(ws: PartyWorkspace): void {
  if (typeof window === 'undefined') return;
  const updated: PartyWorkspace = { ...ws, updatedAt: new Date().toISOString() };
  window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(updated));
}

export function clearWorkspace(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(WORKSPACE_STORAGE_KEY);
}

/**
 * Portable recovery receipt string (PU-V2-<base64url JSON>) that works
 * completely client-side across devices with zero password or server lock-in.
 */
export function encodePortableReceipt(ws: PartyWorkspace): string {
  const compact = {
    v: 2,
    id: ws.id,
    n: ws.partyName,
    on: ws.organizerName,
    oe: ws.organizerEmail,
    j: ws.jurisdiction,
    sc: ws.scope,
    ph: ws.phase,
    af: ws.affiliation,
    g: ws.goals,
    pc: ws.primaryColor,
    sc2: ws.secondaryColor,
    c: ws.createdAt,
    lc: ws.linkedCommittees.map((x) => ({
      committeeId: x.committeeId,
      name: x.name,
      committeeType: x.committeeType,
      committeeTypeFull: x.committeeTypeFull,
      partyCode: x.partyCode,
      partyName: x.partyName,
      state: x.state,
      city: x.city,
      treasurer: x.treasurer,
      designation: x.designation,
      filingFrequency: x.filingFrequency,
      sourceUrl: x.sourceUrl,
      verifiedAt: x.verifiedAt,
    })),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `PU-V2-${b64}`;
}

export function decodePortableReceipt(receipt: string): PartyWorkspace {
  const trimmed = receipt.trim();
  if (!trimmed.startsWith('PU-V2-')) {
    throw new Error(
      'Invalid receipt format. Portable receipts start with PU-V2- (or upload a .partyup.json backup file).',
    );
  }
  const b64 = trimmed.slice(6).replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const bin = atob(b64 + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const obj = JSON.parse(new TextDecoder().decode(bytes));
  if (!obj || obj.v !== 2 || !obj.n) {
    throw new Error('Could not decode workspace payload from this receipt.');
  }
  const ws = createEmptyWorkspace({
    partyName: obj.n,
    organizerName: obj.on || 'Organizer',
    organizerEmail: obj.oe || '',
    jurisdiction: obj.j || 'US',
    scope: obj.sc || 'state',
    phase: obj.ph || 'forming',
    affiliation: obj.af || '',
    goals: obj.g || '',
    primaryColor: obj.pc || '#1D4ED8',
    secondaryColor: obj.sc2 || '',
  });
  ws.id = obj.id || ws.id;
  ws.createdAt = obj.c || ws.createdAt;
  ws.linkedCommittees = Array.isArray(obj.lc) ? obj.lc : [];
  return ws;
}

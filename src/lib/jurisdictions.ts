import jurisdictionsRaw from '@/data/jurisdictions.json';

export interface JurisdictionRecord {
  code: string;
  slug: string;
  name: string;
  kind: 'state' | 'district' | 'territory';
  fecDirectoryPage: number | null;
  disclosureAgencies: Array<{
    name: string;
    url: string;
    responsibilities: string[];
  }>;
  eacPortalUrl: string;
  electionLinks: {
    localOfficials: string | null;
    voterRegistration: string | null;
    registrationLookup: string | null;
  };
  fec2026: {
    committeeCount: number;
    qualifiedCount: number;
    nonMajorCount: number;
    totalReceipts: number;
    totalCashOnHand: number;
  };
}

export interface JurisdictionDataset {
  metadata: {
    generatedAt: string;
    jurisdictionCount: number;
    sources: Array<{ name: string; url: string; verifiedAt: string }>;
    boundaryNote: string;
  };
  jurisdictions: JurisdictionRecord[];
}

export const jurisdictionDataset = jurisdictionsRaw as JurisdictionDataset;

const jurisdictionByCodeMap = new Map<string, JurisdictionRecord>(
  jurisdictionDataset.jurisdictions.map((j) => [j.code.toUpperCase(), j]),
);

export function getJurisdictionByCode(code: string): JurisdictionRecord | undefined {
  return jurisdictionByCodeMap.get(code.trim().toUpperCase());
}

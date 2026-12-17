import { NextRequest, NextResponse } from 'next/server';
import { metric } from '@vercel/functions';
import { fecDataset } from '@/lib/fec-data';

const OPENFEC_BASE = 'https://api.open.fec.gov/v1';

interface OpenFecCommittee {
  committee_id: string;
  name: string;
  committee_type?: string;
  committee_type_full?: string;
  party?: string;
  party_full?: string;
  state?: string;
  city?: string;
  treasurer_name?: string;
  designation_full?: string;
  filing_frequency_full?: string;
  first_file_date?: string;
  last_file_date?: string;
}

interface OpenFecFiling {
  document_description?: string;
  report_type_full?: string;
  form_type?: string;
  receipt_date?: string;
  coverage_start_date?: string;
  coverage_end_date?: string;
  file_number?: number;
  amendment_indicator?: string;
  is_amended?: boolean;
  pdf_url?: string;
  total_receipts?: number;
  total_disbursements?: number;
  cash_on_hand_end_period?: number;
}

function getApiKey(): string {
  return process.env.FEC_API_KEY || process.env.DATA_GOV_API_KEY || 'DEMO_KEY';
}

function mapCommittee(c: OpenFecCommittee) {
  return {
    committeeId: c.committee_id,
    name: c.name,
    committeeType: c.committee_type || '',
    committeeTypeFull: c.committee_type_full || 'Party Committee',
    partyCode: c.party || null,
    party: c.party_full || c.party || null,
    state: c.state || null,
    city: c.city || null,
    treasurer: c.treasurer_name || null,
    designation: c.designation_full || null,
    filingFrequency: c.filing_frequency_full || null,
    firstFileDate: c.first_file_date || null,
    lastFileDate: c.last_file_date || null,
    sourceUrl: `https://www.fec.gov/data/committee/${c.committee_id}/`,
  };
}

async function fetchOpenFecJson(url: string): Promise<{ ok: boolean; status: number; data: Record<string, unknown> | null }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'partyup.org/2.0' },
      signal: controller.signal,
    });
    if (!res.ok) {
      return { ok: false, status: res.status, data: null };
    }
    const data = (await res.json()) as Record<string, unknown>;
    return { ok: true, status: res.status, data };
  } finally {
    clearTimeout(timeout);
  }
}

export async function GET(request: NextRequest) {
  const startedAt = performance.now();
  const { searchParams } = new URL(request.url);
  const committeeIdParam = (searchParams.get('committeeId') || '').trim().toUpperCase();
  const queryParam = (searchParams.get('query') || '').trim();
  const apiKey = getApiKey();
  const cacheHeaders = {
    'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=3600',
  };

  // Mode 1: Specific Committee Details + Live Filed PDFs
  if (committeeIdParam) {
    if (!/^C\d{8}$/.test(committeeIdParam)) {
      metric('fec_api.requests', 1, { mode: 'committee', outcome: 'invalid_id' });
      return NextResponse.json(
        { error: 'Invalid FEC committee ID format. Expected C followed by 8 digits (e.g. C00255695).' },
        { status: 400 },
      );
    }

    try {
      const [detailRes, filingsRes] = await Promise.all([
        fetchOpenFecJson(`${OPENFEC_BASE}/committee/${committeeIdParam}/?api_key=${encodeURIComponent(apiKey)}`),
        fetchOpenFecJson(
          `${OPENFEC_BASE}/committee/${committeeIdParam}/filings/?per_page=15&sort=-receipt_date&api_key=${encodeURIComponent(apiKey)}`,
        ),
      ]);

      if (!detailRes.ok) {
        metric('fec_api.requests', 1, { mode: 'committee', outcome: `upstream_${detailRes.status}` });
        return NextResponse.json(
          { error: `The FEC data service returned ${detailRes.status}.` },
          { status: detailRes.status === 404 ? 404 : 502 },
        );
      }

      const detailList = (detailRes.data?.results as OpenFecCommittee[]) || [];
      if (!detailList.length) {
        metric('fec_api.requests', 1, { mode: 'committee', outcome: 'not_found' });
        return NextResponse.json({ error: `Committee ${committeeIdParam} was not found in FEC records.` }, { status: 404 });
      }

      const filingRows = (filingsRes.data?.results as OpenFecFiling[]) || [];
      const pagination = filingsRes.data?.pagination as { count?: number } | undefined;

      const filings = filingRows.map((f) => ({
        reportType: f.document_description || f.report_type_full || `Form ${f.form_type || ''}`.trim(),
        formType: f.form_type || 'FEC',
        receiptDate: f.receipt_date || null,
        coverageStartDate: f.coverage_start_date || null,
        coverageEndDate: f.coverage_end_date || null,
        fileNumber: f.file_number ?? null,
        isAmended: f.amendment_indicator === 'A' || Boolean(f.is_amended),
        pdfUrl: f.pdf_url || null,
        totalReceipts: typeof f.total_receipts === 'number' ? f.total_receipts : null,
        totalDisbursements: typeof f.total_disbursements === 'number' ? f.total_disbursements : null,
        cashOnHandEnd: typeof f.cash_on_hand_end_period === 'number' ? f.cash_on_hand_end_period : null,
      }));

      metric('fec_api.requests', 1, { mode: 'committee', outcome: 'success' });
      metric('fec_api.duration_ms', Math.round(performance.now() - startedAt), { mode: 'committee' });

      return NextResponse.json(
        {
          committee: mapCommittee(detailList[0]),
          filingCount: typeof pagination?.count === 'number' ? pagination.count : filings.length,
          filings,
          retrievedAt: new Date().toISOString(),
          source: 'api.open.fec.gov',
        },
        { headers: cacheHeaders },
      );
    } catch {
      metric('fec_api.requests', 1, { mode: 'committee', outcome: 'error' });
      metric('fec_api.duration_ms', Math.round(performance.now() - startedAt), { mode: 'committee' });
      return NextResponse.json(
        { error: 'Unable to reach api.open.fec.gov right now. Try again shortly or open fec.gov directly.' },
        { status: 502 },
      );
    }
  }

  // Mode 2: Live Party Committee Search across all 3,713+ FEC party committees
  if (queryParam.length < 2 || queryParam.length > 100) {
    metric('fec_api.requests', 1, { mode: 'search', outcome: 'invalid_query' });
    return NextResponse.json(
      { error: 'Enter at least 2 characters (committee name, party, or FEC ID such as C00255695).' },
      { status: 400 },
    );
  }

  try {
    let url: string;
    if (/^C\d{8}$/i.test(queryParam)) {
      url = `${OPENFEC_BASE}/committee/${queryParam.toUpperCase()}/?api_key=${encodeURIComponent(apiKey)}`;
    } else {
      const qs = new URLSearchParams({
        q: queryParam,
        per_page: '20',
        sort: '-last_file_date',
        api_key: apiKey,
      });
      qs.append('committee_type', 'X');
      qs.append('committee_type', 'Y');
      qs.append('committee_type', 'Z');
      url = `${OPENFEC_BASE}/committees/?${qs.toString()}`;
    }

    const res = await fetchOpenFecJson(url);
    if (!res.ok) {
      // Graceful verified 2026 bulk fallback if OpenFEC ever rate-limits or hiccups
      const qLower = queryParam.toLowerCase();
      const fallback = fecDataset.committees
        .filter(
          (c) =>
            c.committeeId.toLowerCase().includes(qLower) ||
            c.name.toLowerCase().includes(qLower) ||
            c.partyName.toLowerCase().includes(qLower) ||
            (c.state && c.state.toLowerCase() === qLower),
        )
        .slice(0, 20)
        .map((c) => ({
          committeeId: c.committeeId,
          name: c.name,
          committeeType: c.committeeType,
          committeeTypeFull: c.committeeTypeFull,
          partyCode: c.partyCode,
          party: c.partyName,
          state: c.state,
          city: c.city,
          treasurer: c.treasurer,
          designation: c.designation,
          filingFrequency: c.filingFrequency,
          firstFileDate: null,
          lastFileDate: c.financials.coverageEndDate,
          sourceUrl: c.fecUrl,
        }));

      metric('fec_api.requests', 1, { mode: 'search', outcome: 'bulk_fallback' });
      metric('fec_api.duration_ms', Math.round(performance.now() - startedAt), { mode: 'search' });

      return NextResponse.json(
        {
          committees: fallback,
          retrievedAt: fecDataset.metadata.generatedAt,
          source: 'fec-2026-bulk-fallback',
        },
        { headers: cacheHeaders },
      );
    }

    const rows = ((res.data?.results as OpenFecCommittee[]) || []).map(mapCommittee);
    metric('fec_api.requests', 1, { mode: 'search', outcome: 'success' });
    metric('fec_api.duration_ms', Math.round(performance.now() - startedAt), { mode: 'search' });

    return NextResponse.json(
      {
        committees: rows,
        retrievedAt: new Date().toISOString(),
        source: 'api.open.fec.gov',
      },
      { headers: cacheHeaders },
    );
  } catch {
    metric('fec_api.requests', 1, { mode: 'search', outcome: 'error' });
    metric('fec_api.duration_ms', Math.round(performance.now() - startedAt), { mode: 'search' });
    return NextResponse.json(
      { error: 'Unable to reach api.open.fec.gov right now.' },
      { status: 502 },
    );
  }
}

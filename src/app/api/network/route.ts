import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    {
      parties: [],
      verifiedCount: 0,
      standardVersion: 'partyup-v2',
      policy: 'No fake parties or seeded mock cohorts. Parties appear only after passing objective authority verification.',
    },
    {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=3600',
      },
    },
  );
}

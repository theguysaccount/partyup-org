import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PartyWorkspaceClient } from '@/components/PartyWorkspaceClient';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'Private Party Operations Workspace (Local-First)',
  description:
    'Open a private, browser-stored political party workspace to link verified FEC committee IDs, download 2026–2027 FEC .ics deadlines, track a local compliance ledger with $200 itemization flags, and prepare Form 1 packets.',
  alternates: {
    canonical: 'https://partyup.org/workspace',
  },
};

export default function WorkspacePage() {
  return (
    <main className="flex-1 bg-[#f8fafc]">
      <Suspense fallback={<div className="p-10 font-mono text-xs">Loading workspace…</div>}>
        <PartyWorkspaceClient />
      </Suspense>
    </main>
  );
}

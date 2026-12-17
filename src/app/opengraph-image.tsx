import { ImageResponse } from 'next/og';
import { fecDataset, jurisdictionDataset, formatUsd } from '@/lib/fec-data';

export const alt = 'PARTYUP.ORG — Complete Political Party Infrastructure';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  const s = fecDataset.summary;
  const colors = ['#0b1220', '#c81e1e', '#1d4ed8', '#047857', '#b45309', '#be185d', '#6d28d9'];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#0b1220',
          color: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <div style={{ display: 'flex', width: '100%', height: '10px' }}>
          {colors.map((c) => (
            <div key={c} style={{ flex: 1, background: c }} />
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', padding: '48px 64px', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  background: '#1d4ed8',
                  borderBottom: '4px solid #c81e1e',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '22px',
                  fontWeight: 800,
                }}
              >
                P↑
              </div>
              <span style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '0.14em' }}>
                PARTYUP.ORG
              </span>
            </div>
            <div
              style={{
                border: '1px solid rgba(52,211,153,0.45)',
                background: 'rgba(16,185,129,0.14)',
                color: '#6ee7b7',
                padding: '8px 16px',
                fontSize: '15px',
                fontWeight: 700,
                letterSpacing: '0.12em',
              }}
            >
              LIVE 2026 FEC DATA
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', marginTop: '8px' }}>
            <div style={{ fontSize: '68px', fontWeight: 900, lineHeight: 1.0, letterSpacing: '-0.02em' }}>
              COMPLETE PARTY
            </div>
            <div
              style={{
                fontSize: '68px',
                fontWeight: 800,
                lineHeight: 1.04,
                color: '#60a5fa',
                fontStyle: 'italic',
              }}
            >
              INFRASTRUCTURE.
            </div>
          </div>

          <div style={{ fontSize: '24px', color: '#cbd5e1', maxWidth: '920px', lineHeight: 1.38 }}>
            Official FEC party records, 56 U.S. election authorities, 2025–2026 contribution
            limits, Form 1 &amp; IRS 527 preparation, and explicit authority handoffs.
          </div>

          <div
            style={{
              display: 'flex',
              borderTop: '1px solid rgba(255,255,255,0.2)',
              paddingTop: '24px',
              marginTop: '8px',
              gap: '48px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '13px', color: '#94a3b8', letterSpacing: '0.12em' }}>
                2026 FEC COMMITTEES
              </span>
              <span style={{ fontSize: '34px', fontWeight: 900 }}>{s.totalCommittees}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '13px', color: '#94a3b8', letterSpacing: '0.12em' }}>
                2026 PARTY RECEIPTS
              </span>
              <span style={{ fontSize: '34px', fontWeight: 900 }}>
                {formatUsd(s.totalReceipts, true)}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '13px', color: '#94a3b8', letterSpacing: '0.12em' }}>
                JURISDICTIONS MAPPED
              </span>
              <span style={{ fontSize: '34px', fontWeight: 900 }}>
                {jurisdictionDataset.jurisdictions.length}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '13px', color: '#94a3b8', letterSpacing: '0.12em' }}>
                MINOR / INDEPENDENT
              </span>
              <span style={{ fontSize: '34px', fontWeight: 900 }}>
                {s.byBloc.named_minor_or_independent.committees}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', width: '100%', height: '8px' }}>
          {colors.map((c) => (
            <div key={c} style={{ flex: 1, background: c }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}

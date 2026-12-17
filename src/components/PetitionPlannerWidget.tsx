'use client';

import { useState, useMemo } from 'react';
import { Calculator, Download } from 'lucide-react';

export function PetitionPlannerWidget({
  defaultJurisdiction = 'State / Jurisdiction',
  defaultTarget = 10000,
}: {
  defaultJurisdiction?: string;
  defaultTarget?: number;
}) {
  const [targetValid, setTargetValid] = useState(defaultTarget);
  const [bufferPct, setBufferPct] = useState(35);
  const [daysAvailable, setDaysAvailable] = useState(120);
  const [sigsPerHour, setSigsPerHour] = useState(12);
  const [hoursPerShift, setHoursPerShift] = useState(4);
  const [paidRate, setPaidRate] = useState(0);

  const calc = useMemo(() => {
    const valid = Math.max(100, Number(targetValid) || 0);
    const buf = Math.min(100, Math.max(0, Number(bufferPct) || 0));
    const days = Math.max(1, Number(daysAvailable) || 1);
    const sph = Math.max(1, Number(sigsPerHour) || 1);
    const hps = Math.max(1, Number(hoursPerShift) || 1);
    const rate = Math.max(0, Number(paidRate) || 0);

    const grossRequired = Math.ceil(valid * (1 + buf / 100));
    const perDay = Math.ceil(grossRequired / days);
    const perWeek = Math.ceil((grossRequired / days) * 7);
    const totalHours = Math.ceil(grossRequired / sph);
    const totalShifts = Math.ceil(totalHours / hps);
    const shiftsPerWeek = Math.ceil((totalShifts / days) * 7);
    const estPaidBudget = Math.round(grossRequired * rate);

    return {
      grossRequired,
      perDay,
      perWeek,
      totalHours,
      totalShifts,
      shiftsPerWeek,
      estPaidBudget,
    };
  }, [targetValid, bufferPct, daysAvailable, sigsPerHour, hoursPerShift, paidRate]);

  function exportCsv() {
    const weeks = Math.max(1, Math.ceil(daysAvailable / 7));
    const weeklyGoal = Math.ceil(calc.grossRequired / weeks);
    const rows = [
      'week,jurisdiction,weekly_gross_target,cumulative_gross_target,cumulative_valid_est',
    ];
    let cum = 0;
    for (let w = 1; w <= weeks; w++) {
      cum = Math.min(calc.grossRequired, cum + weeklyGoal);
      const estValid = Math.floor(cum / (1 + bufferPct / 100));
      rows.push(`${w},"${defaultJurisdiction}",${weeklyGoal},${cum},${estValid}`);
    }
    const blob = new Blob([rows.join('\n') + '\n'], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `partyup-petition-plan-${defaultJurisdiction.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="border border-[#0b1220] bg-white">
      <div className="px-5 py-4 bg-[#0b1220] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Calculator className="w-5 h-5 text-blue-400" aria-hidden="true" />
          <div>
            <p className="eyebrow text-blue-300">PETITION &amp; FIELD OPERATIONS MATH</p>
            <h3 className="text-base font-bold">
              Ballot Access Drive Calculator — {defaultJurisdiction}
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/25 hover:bg-white/10 text-xs font-mono uppercase cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Weekly CSV</span>
        </button>
      </div>

      <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Statutory Valid Target *</span>
            <input
              type="number"
              min={100}
              step={100}
              value={targetValid}
              onChange={(e) => setTargetValid(Number(e.target.value))}
              className="w-full border border-slate-300 px-3 py-2 text-sm font-mono"
            />
            <span className="text-[11px] text-slate-500 mt-1 block">
              Confirm exact current count with state authority.
            </span>
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Invalidation Cushion (%)</span>
            <input
              type="number"
              min={0}
              max={100}
              value={bufferPct}
              onChange={(e) => setBufferPct(Number(e.target.value))}
              className="w-full border border-slate-300 px-3 py-2 text-sm font-mono"
            />
            <span className="text-[11px] text-slate-500 mt-1 block">
              Typical drives budget +25% to +40% for non-registered/duplicate lines.
            </span>
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Collection Window (Days)</span>
            <input
              type="number"
              min={7}
              max={730}
              value={daysAvailable}
              onChange={(e) => setDaysAvailable(Number(e.target.value))}
              className="w-full border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Signatures / Circulator Hr</span>
            <input
              type="number"
              min={1}
              max={60}
              value={sigsPerHour}
              onChange={(e) => setSigsPerHour(Number(e.target.value))}
              className="w-full border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Hours / Volunteer Shift</span>
            <input
              type="number"
              min={1}
              max={12}
              value={hoursPerShift}
              onChange={(e) => setHoursPerShift(Number(e.target.value))}
              className="w-full border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Paid Rate ($ / Gross Sig)</span>
            <input
              type="number"
              min={0}
              step={0.5}
              value={paidRate}
              onChange={(e) => setPaidRate(Number(e.target.value))}
              className="w-full border border-slate-300 px-3 py-2 text-sm font-mono"
            />
            <span className="text-[11px] text-slate-500 mt-1 block">
              Leave 0 for all-volunteer drives; check state pay-per-signature bans.
            </span>
          </label>
        </div>

        <div className="lg:col-span-6 bg-[#f8fafc] border border-slate-200 p-5 flex flex-col justify-between gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3.5 bg-white border border-slate-200">
              <span className="eyebrow text-slate-500">Gross Signatures Needed</span>
              <strong className="block text-2xl font-black font-mono text-[#0b1220] mt-1">
                {calc.grossRequired.toLocaleString()}
              </strong>
            </div>
            <div className="p-3.5 bg-white border border-slate-200">
              <span className="eyebrow text-slate-500">Weekly Pace Required</span>
              <strong className="block text-2xl font-black font-mono text-[#1d4ed8] mt-1">
                {calc.perWeek.toLocaleString()} / wk
              </strong>
              <span className="text-[11px] font-mono text-slate-500">{calc.perDay.toLocaleString()} / day</span>
            </div>
            <div className="p-3.5 bg-white border border-slate-200">
              <span className="eyebrow text-slate-500">Total Circulator Hours</span>
              <strong className="block text-xl font-black font-mono text-[#0b1220] mt-1">
                {calc.totalHours.toLocaleString()} hrs
              </strong>
              <span className="text-[11px] font-mono text-slate-500">
                {calc.totalShifts.toLocaleString()} total shifts ({calc.shiftsPerWeek}/wk)
              </span>
            </div>
            <div className="p-3.5 bg-white border border-slate-200">
              <span className="eyebrow text-slate-500">Modeled Paid Budget</span>
              <strong className="block text-xl font-black font-mono text-[#0b1220] mt-1">
                {paidRate > 0 ? `$${calc.estPaidBudget.toLocaleString()}` : '$0 (Volunteer)'}
              </strong>
              <span className="text-[11px] font-mono text-slate-500">
                Excludes printing, notarization &amp; counsel
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            <strong>Arithmetic planning tool only.</strong> Petition form formatting, county/district
            distribution rules, witness residency laws, and per-signature compensation restrictions
            are governed by state statute.
          </p>
        </div>
      </div>
    </div>
  );
}

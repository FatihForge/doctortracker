'use client';

import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { formatDateInput, getDateBounds } from '@/lib/inputHelpers';

const PRESETS = [
  { key: 'all', label: 'All' },
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: '3m', label: '3 months' },
  { key: 'custom', label: 'Custom' },
];

export default function DateRangeFilter({
  startDate = '',
  endDate = '',
  onApply,
}) {
  const [preset, setPreset] = useState('all');
  const [customStart, setCustomStart] = useState(startDate);
  const [customEnd, setCustomEnd] = useState(endDate);
  const [rangeError, setRangeError] = useState('');

  const { todayStr, sixMonthsAgoStr, oneMonthAheadStr } = getDateBounds();

  function selectPreset(key) {
    setPreset(key);
    setRangeError('');

    if (key === 'custom') return;

    if (key === 'all') {
      setCustomStart('');
      setCustomEnd('');
      onApply({ startDate: '', endDate: '' });
      return;
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let start = new Date(today);

    if (key === '7d') {
      start.setDate(today.getDate() - 6);
    } else if (key === '30d') {
      start.setDate(today.getDate() - 29);
    } else if (key === '3m') {
      start = new Date(today.getFullYear(), today.getMonth() - 3, today.getDate());
    }

    const s = formatDateInput(start);
    const e = todayStr;
    setCustomStart(s);
    setCustomEnd(e);
    onApply({ startDate: s, endDate: e });
  }

  function handleCustomApply() {
    setRangeError('');
    if (customStart && customEnd && customStart > customEnd) {
      setRangeError('From date cannot be after To date.');
      return;
    }
    onApply({ startDate: customStart, endDate: customEnd });
  }

  const activeKey =
    !startDate && !endDate && preset !== 'custom' ? 'all' : preset;

  return (
    <div className="space-y-2.5">
      <div className="inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-full bg-[#ecefe9] p-1">
        {PRESETS.map((item) => {
          const active = activeKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => selectPreset(item.key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-medium transition ${
                active
                  ? 'bg-[#151b18] text-white shadow-[0_1px_2px_rgba(0,0,0,0.16)]'
                  : 'text-[#596661] hover:text-[#141c19]'
              }`}
            >
              {active && item.key === 'today' && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#dcf67e]" />
              )}
              {item.key === 'custom' && (
                <Calendar className="h-3 w-3 opacity-80" />
              )}
              {item.label}
            </button>
          );
        })}
      </div>

      {preset === 'custom' && (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-[#e5e8e2] bg-white p-3 shadow-xs sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="mb-1 block text-[11.5px] font-medium text-[#596661]">
              From date
            </label>
            <input
              type="date"
              min={sixMonthsAgoStr}
              max={oneMonthAheadStr}
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3 py-1.5 text-[13px] text-[#141c19] outline-none focus:border-[#0d5248] focus:bg-white"
            />
          </div>

          <div className="flex-1">
            <label className="mb-1 block text-[11.5px] font-medium text-[#596661]">
              To date
            </label>
            <input
              type="date"
              min={sixMonthsAgoStr}
              max={oneMonthAheadStr}
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3 py-1.5 text-[13px] text-[#141c19] outline-none focus:border-[#0d5248] focus:bg-white"
            />
          </div>

          <button
            type="button"
            onClick={handleCustomApply}
            className="rounded-xl bg-[#0d5248] px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-[#093e36]"
          >
            Apply
          </button>
        </div>
      )}

      {rangeError && <p className="text-xs text-red-600">{rangeError}</p>}
    </div>
  );
}

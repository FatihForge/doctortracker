'use client';

import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { formatDateInput, getDateBounds } from '@/lib/inputHelpers';

const PRESETS = [
  { key: 'all', label: 'All Time' },
  { key: 'today', label: 'Today' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: '3m', label: 'Last 3 Months' },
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
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5c6864]">
          <Calendar className="h-3.5 w-3.5 text-[#0e4d45]" />
          Date:
        </span>

        {PRESETS.map((item) => {
          const active = activeKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => selectPreset(item.key)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? 'bg-[#0e4d45] text-white'
                  : 'border border-[#e6e8e4] bg-[#f7f8f6] text-[#5c6864] hover:bg-[#e8f4f0] hover:text-[#0e4d45]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {preset === 'custom' && (
        <div className="flex flex-col gap-2.5 rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] p-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="mb-1 block text-xs font-medium text-[#5c6864]">
              From Date
            </label>
            <input
              type="date"
              min={sixMonthsAgoStr}
              max={oneMonthAheadStr}
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="w-full rounded-xl border border-[#e6e8e4] bg-white px-3 py-1.5 text-sm text-[#161e1c] outline-none focus:border-[#0e4d45]"
            />
          </div>

          <div className="flex-1">
            <label className="mb-1 block text-xs font-medium text-[#5c6864]">
              To Date
            </label>
            <input
              type="date"
              min={sixMonthsAgoStr}
              max={oneMonthAheadStr}
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="w-full rounded-xl border border-[#e6e8e4] bg-white px-3 py-1.5 text-sm text-[#161e1c] outline-none focus:border-[#0e4d45]"
            />
          </div>

          <button
            type="button"
            onClick={handleCustomApply}
            className="rounded-xl bg-[#0e4d45] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0a3b35]"
          >
            Apply Range
          </button>
        </div>
      )}

      {rangeError && <p className="text-xs text-red-600">{rangeError}</p>}
    </div>
  );
}

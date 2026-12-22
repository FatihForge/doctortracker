'use client';

import { useEffect, useRef, useState } from 'react';
import { Calendar, X } from 'lucide-react';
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
  const [customOpen, setCustomOpen] = useState(false);
  const [customStart, setCustomStart] = useState(startDate);
  const [customEnd, setCustomEnd] = useState(endDate);
  const [rangeError, setRangeError] = useState('');
  const rootRef = useRef(null);

  const { todayStr, sixMonthsAgoStr, oneMonthAheadStr } = getDateBounds();

  useEffect(() => {
    if (!customOpen) return;

    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setCustomOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setCustomOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [customOpen]);

  function selectPreset(key) {
    setRangeError('');

    if (key === 'custom') {
      setCustomStart(startDate);
      setCustomEnd(endDate);
      setCustomOpen((prev) => !prev);
      return;
    }

    setPreset(key);
    setCustomOpen(false);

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
    setPreset('custom');
    setCustomOpen(false);
    onApply({ startDate: customStart, endDate: customEnd });
  }

  const activeKey = customOpen
    ? 'custom'
    : !startDate && !endDate
      ? 'all'
      : preset;

  return (
    <div ref={rootRef} className="relative shrink-0">
      <div className="inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-full border border-[#cfd7d1] bg-[#dfe6e1] p-1 sm:h-8.5 sm:flex-nowrap">
        {PRESETS.map((item) => {
          const active = activeKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => selectPreset(item.key)}
              aria-pressed={active}
              aria-expanded={item.key === 'custom' ? customOpen : undefined}
              title={
                item.key === 'custom' && (startDate || endDate) && preset === 'custom'
                  ? `Custom range: ${startDate || 'Any'} to ${endDate || 'Any'}`
                  : undefined
              }
              className={`inline-flex h-6 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[12px] font-semibold transition motion-reduce:transition-none ${
                item.key === 'today' ? 'min-w-[66px]' : ''
              } ${
                active
                  ? 'bg-[#09473e] text-white shadow-[0_1px_3px_rgba(9,71,62,0.28)]'
                  : 'text-[#3f4d47] hover:text-[#0f1715]'
              }`}
            >
              {active && item.key === 'today' && (
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ccf056]" />
              )}
              {item.key === 'custom' && (
                <Calendar className="h-3 w-3 shrink-0 opacity-80" />
              )}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {customOpen && (
        <div className="mt-2 w-full rounded-2xl border border-[#cfd7d1] bg-white p-3.5 shadow-[0_14px_32px_-12px_rgba(15,23,21,0.22)] sm:absolute sm:left-0 sm:top-full sm:z-30 sm:mt-2 sm:w-[400px]">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-[12px] font-semibold text-[#0f1715]">
              Custom date range
            </span>
            <button
              type="button"
              onClick={() => setCustomOpen(false)}
              aria-label="Close custom date range"
              className="rounded-lg p-1 text-[#5c6b65] transition hover:bg-[#ebf0ec] hover:text-[#0f1715]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <label className="mb-1 block text-[11.5px] font-medium text-[#596661]">
                From date
              </label>
              <input
                type="date"
                min={sixMonthsAgoStr}
                max={oneMonthAheadStr}
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="h-8.5 w-full rounded-xl border border-[#cfd7d1] bg-[#f7faf8] px-2.5 text-[12.5px] text-[#0f1715] outline-none focus:border-[#09473e] focus:bg-white"
              />
            </div>

            <div className="min-w-0 flex-1">
              <label className="mb-1 block text-[11.5px] font-medium text-[#596661]">
                To date
              </label>
              <input
                type="date"
                min={sixMonthsAgoStr}
                max={oneMonthAheadStr}
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="h-8.5 w-full rounded-xl border border-[#cfd7d1] bg-[#f7faf8] px-2.5 text-[12.5px] text-[#0f1715] outline-none focus:border-[#09473e] focus:bg-white"
              />
            </div>

            <button
              type="button"
              onClick={handleCustomApply}
              className="h-8.5 shrink-0 rounded-xl bg-[#09473e] px-4 text-[12.5px] font-semibold text-white transition hover:bg-[#06332c]"
            >
              Apply
            </button>
          </div>

          {rangeError && (
            <p className="mt-2 text-xs text-red-600">{rangeError}</p>
          )}
        </div>
      )}
    </div>
  );
}

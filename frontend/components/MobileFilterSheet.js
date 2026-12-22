'use client';

import { useId, useRef, useState } from 'react';
import { Calendar, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { formatDateInput, getDateBounds } from '@/lib/inputHelpers';
import { useOverlayBehavior } from '@/lib/overlayHelpers';

const DATE_PRESETS = [
  { key: 'all', label: 'All' },
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: '3m', label: '3 months' },
  { key: 'custom', label: 'Custom' },
];

export function MobileFilterTrigger({
  onClick,
  activeCount = 0,
  label = 'Filter',
  expanded,
  controlsId,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      aria-controls={controlsId}
      className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#cfd7d1] bg-white px-3.5 text-[13px] font-medium text-[#0f1715] shadow-[0_1px_2px_rgba(15,23,21,0.04)] transition hover:bg-[#e3f1ec] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      <SlidersHorizontal className="h-3.5 w-3.5 text-[#09473e]" />
      <span>{label}</span>
      {activeCount > 0 && (
        <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#09473e] px-1 text-[10.5px] font-semibold text-white tabular-nums">
          {activeCount}
        </span>
      )}
    </button>
  );
}

export default function MobileFilterSheet({
  id,
  open,
  onClose,
  title = 'Filters',
  startDate = '',
  endDate = '',
  onApply,
  onReset,
  children,
}) {
  const [preset, setPreset] = useState(startDate || endDate ? 'custom' : 'all');
  const [draftStart, setDraftStart] = useState(startDate);
  const [draftEnd, setDraftEnd] = useState(endDate);
  const [rangeError, setRangeError] = useState('');
  const sheetRef = useRef(null);
  const titleId = useId();

  const { todayStr, sixMonthsAgoStr, oneMonthAheadStr } = getDateBounds();

  useOverlayBehavior(open, sheetRef, onClose);

  function handleSelectPreset(key) {
    setPreset(key);
    setRangeError('');

    if (key === 'custom') return;

    if (key === 'all') {
      setDraftStart('');
      setDraftEnd('');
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

    setDraftStart(formatDateInput(start));
    setDraftEnd(todayStr);
  }

  function handleApplySubmit(event) {
    event.preventDefault();
    setRangeError('');

    const finalStart = preset === 'all' ? '' : draftStart;
    const finalEnd = preset === 'all' ? '' : draftEnd;

    if (finalStart && finalEnd && finalStart > finalEnd) {
      setRangeError('From date cannot be after To date.');
      return;
    }

    onApply({ startDate: finalStart, endDate: finalEnd });
    onClose();
  }

  function handleResetClick() {
    setPreset('all');
    setDraftStart('');
    setDraftEnd('');
    setRangeError('');
    onReset();
    onClose();
  }

  if (!open) return null;

  return (
    <div
      id={id}
      className="fixed inset-0 z-50 flex items-end justify-center md:hidden"
      role="presentation"
    >
      <div
        className="animate-backdrop-in fixed inset-0 bg-[#0f1715]/45 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <form
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onSubmit={handleApplySubmit}
        className="animate-sheet-up relative z-10 flex max-h-[86dvh] w-full flex-col overflow-hidden rounded-t-[22px] border-t border-[#cfd7d1] bg-white shadow-2xl outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle indicator */}
        <div className="flex justify-center pt-2.5 pb-1">
          <span className="h-1 w-10 rounded-full bg-[#cfd7d1]" />
        </div>

        {/* Sticky Sheet Header */}
        <div className="flex items-center justify-between border-b border-[#ecefe9] px-4 py-2.5">
          <h2 id={titleId} className="text-[15.5px] font-semibold text-[#0f1715]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#33443e] transition hover:bg-[#ebf0ec] hover:text-[#0f1715]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Sheet Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          <div className="space-y-2">
            <p className="text-[12px] font-semibold text-[#3f4d47]">
              Date range
            </p>
            <div className="grid grid-cols-3 gap-2">
              {DATE_PRESETS.map((item) => {
                const active = preset === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelectPreset(item.key)}
                    aria-pressed={active}
                    className={`inline-flex h-10 items-center justify-center gap-1 rounded-xl border text-[12.5px] font-semibold transition ${
                      active
                        ? 'border-[#09473e] bg-[#09473e] text-white'
                        : 'border-[#cfd7d1] bg-[#f7faf8] text-[#3f4d47] hover:bg-[#e3f1ec]'
                    }`}
                  >
                    {item.key === 'custom' && (
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {preset === 'custom' && (
              <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#e5e8e2] bg-[#f7faf8] p-3">
                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-[#33443e]">
                    From date
                  </label>
                  <input
                    type="date"
                    min={sixMonthsAgoStr}
                    max={oneMonthAheadStr}
                    value={draftStart}
                    onChange={(e) => setDraftStart(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#cfd7d1] bg-white px-3 text-[13px] text-[#0f1715] outline-none focus:border-[#09473e]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-[#33443e]">
                    To date
                  </label>
                  <input
                    type="date"
                    min={sixMonthsAgoStr}
                    max={oneMonthAheadStr}
                    value={draftEnd}
                    onChange={(e) => setDraftEnd(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#cfd7d1] bg-white px-3 text-[13px] text-[#0f1715] outline-none focus:border-[#09473e]"
                  />
                </div>
              </div>
            )}

            {rangeError && (
              <p className="text-xs font-medium text-red-600">{rangeError}</p>
            )}
          </div>

          {children}
        </div>

        {/* Sticky Sheet Footer */}
        <div className="flex items-center gap-2.5 border-t border-[#ecefe9] bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={handleResetClick}
            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#cfd7d1] bg-white text-[13px] font-semibold text-[#3f4d47] transition hover:bg-[#f0f4f1]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="submit"
            className="inline-flex h-11 flex-[1.6] items-center justify-center rounded-xl bg-[#09473e] text-[13px] font-semibold text-white shadow-[0_2px_4px_rgba(9,71,62,0.22)] transition hover:bg-[#06332c]"
          >
            Apply filters
          </button>
        </div>
      </form>
    </div>
  );
}

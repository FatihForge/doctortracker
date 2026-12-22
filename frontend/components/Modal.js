'use client';

import { useId, useRef } from 'react';
import { X } from 'lucide-react';
import { useOverlayBehavior } from '@/lib/overlayHelpers';

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const subtitleId = useId();

  useOverlayBehavior(open, dialogRef, onClose);

  if (!open) return null;

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-[#161e1c]/45 p-0 backdrop-blur-[1px] sm:items-center sm:p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={subtitle ? subtitleId : undefined}
        tabIndex={-1}
        className={`animate-sheet-up sm:animate-none w-full ${maxWidth} max-h-[90dvh] overflow-y-auto rounded-t-[20px] border border-[#e6e8e4] bg-white shadow-xl outline-none sm:rounded-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[#e6e8e4] bg-white px-4 py-3.5 sm:gap-4 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-base font-semibold text-[#161e1c] sm:text-lg"
            >
              {title}
            </h2>
            {subtitle && (
              <p
                id={subtitleId}
                className="mt-0.5 text-xs text-[#33443e] sm:text-sm"
              >
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#33443e] transition hover:bg-[#f4f5f2] hover:text-[#161e1c] motion-reduce:transition-none sm:h-auto sm:w-auto sm:rounded-lg sm:p-1.5"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

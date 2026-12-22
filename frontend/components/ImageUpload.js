'use client';

import { useState } from 'react';
import { Link2, Upload } from 'lucide-react';
import { getErrorMessage } from '@/lib/api';
import { uploadImage } from '@/services/uploadService';

export default function ImageUpload({
  value = '',
  onChange,
  fallbackText = 'NA',
  label = 'Photo (optional)',
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [brokenUrl, setBrokenUrl] = useState('');

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be 2MB or smaller.');
      return;
    }

    setError('');
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setBrokenUrl('');
      onChange(url);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to upload image'));
    } finally {
      setUploading(false);
    }
  }

  const initials = fallbackText
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const showImage = Boolean(value) && brokenUrl !== value;

  return (
    <div className="space-y-1.5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="flex shrink-0 items-center gap-2.5">
          {showImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={fallbackText}
              onError={() => setBrokenUrl(value)}
              className="h-10 w-10 shrink-0 rounded-full border border-[#e5e8e2] object-cover object-top"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0d5248] text-xs font-semibold text-white">
              {initials || 'NA'}
            </div>
          )}

          <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#e5e8e2] bg-white px-3 text-xs font-medium text-[#141c19] transition hover:bg-[#f4f5f1] sm:h-9">
            <Upload className="h-3.5 w-3.5 text-[#0d5248]" />
            {uploading ? 'Uploading...' : 'Upload'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
          </label>

          {value && (
            <button
              type="button"
              onClick={() => {
                setBrokenUrl('');
                onChange('');
              }}
              disabled={uploading}
              className="inline-flex h-10 items-center rounded-xl border border-red-200 bg-white px-2.5 text-xs font-medium text-red-600 hover:bg-red-50 sm:h-9"
            >
              Remove
            </button>
          )}
        </div>

        <div className="relative min-w-0 flex-1">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4b5c55]" />
          <input
            type="url"
            value={value}
            onChange={(e) => {
              setError('');
              setBrokenUrl('');
              onChange(e.target.value);
            }}
            aria-label={label}
            placeholder={`${label} — paste URL`}
            className="h-10 w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] pl-8 pr-3 text-xs text-[#141c19] outline-none transition focus:border-[#0d5248] focus:bg-white sm:h-9"
          />
        </div>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

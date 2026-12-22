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
    <div className="space-y-2.5">
      <label className="block text-sm font-medium text-[#141c19]">
        {label}
      </label>

      <div className="flex flex-wrap items-center gap-3">
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt={fallbackText}
            onError={() => setBrokenUrl(value)}
            className="h-14 w-14 shrink-0 rounded-full border border-[#e5e8e2] object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0d5248] text-sm font-semibold text-white">
            {initials || 'NA'}
          </div>
        )}

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#e5e8e2] bg-white px-3.5 py-2 text-xs font-medium text-[#141c19] transition hover:bg-[#f4f5f1]">
          <Upload className="h-3.5 w-3.5 text-[#0d5248]" />
          {uploading ? 'Uploading...' : 'Upload File'}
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
            className="rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
          >
            Remove
          </button>
        )}
      </div>

      <div className="relative">
        <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#86938e]" />
        <input
          type="url"
          value={value}
          onChange={(e) => {
            setError('');
            setBrokenUrl('');
            onChange(e.target.value);
          }}
          placeholder="Or paste an image URL (https://...)"
          className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] py-2 pl-8 pr-3 text-xs text-[#141c19] outline-none transition focus:border-[#0d5248] focus:bg-white"
        />
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

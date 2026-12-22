'use client';

import { useState } from 'react';
import { Upload } from 'lucide-react';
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

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#161e1c]">
        {label}
      </label>

      <div className="flex flex-wrap items-center gap-3">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt={fallbackText}
            className="h-14 w-14 shrink-0 rounded-full border border-[#e6e8e4] object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0e4d45] text-sm font-semibold text-white">
            {initials || 'NA'}
          </div>
        )}

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#e6e8e4] bg-white px-3.5 py-2 text-xs font-medium text-[#161e1c] transition hover:bg-[#f4f5f2]">
          <Upload className="h-3.5 w-3.5 text-[#0e4d45]" />
          {uploading ? 'Uploading...' : 'Upload Photo'}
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
            onClick={() => onChange('')}
            disabled={uploading}
            className="rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
          >
            Remove
          </button>
        )}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

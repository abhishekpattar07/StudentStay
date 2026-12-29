'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CloudCheck,
  ImagePlus,
  Link2,
  Trash2,
} from 'lucide-react';
import { uploadPropertyPhoto } from '@/lib/storage';
import { Button } from '@/components/ui/Button';

interface MultiPhotoUploaderProps {
  photos: string[];
  onChange: (photos: string[]) => void;
  maxPhotos?: number;
}

export function MultiPhotoUploader({
  photos,
  onChange,
  maxPhotos = 6,
}: MultiPhotoUploaderProps) {
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadNote, setUploadNote] = useState('');
  const [uploadError, setUploadError] = useState('');

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remaining = maxPhotos - photos.length;
    const slice = files.slice(0, Math.max(0, remaining));
    if (slice.length === 0) return;

    setUploading(true);
    setUploadNote('');
    setUploadError('');
    try {
      const settled = await Promise.allSettled(
        slice.map((file) => uploadPropertyPhoto(file))
      );
      const uploaded = settled
        .filter(
          (r): r is PromiseFulfilledResult<{
            url: string;
            storageMode: 'cloudflare-kv' | 'firebase-storage' | 'local-preview';
          }> => r.status === 'fulfilled'
        )
        .map((r) => r.value);
      const firstRejected = settled.find(
        (r): r is PromiseRejectedResult => r.status === 'rejected'
      );

      if (firstRejected) {
        setUploadError(
          firstRejected.reason instanceof Error
            ? firstRejected.reason.message
            : 'Some selected files were skipped (JPEG, PNG, WebP up to 5 MB only).'
        );
      }

      if (uploaded.length > 0) {
        onChange([...photos, ...uploaded.map((u) => u.url)].slice(0, maxPhotos));
        const usedCloud = uploaded.every(
          (u) =>
            u.storageMode === 'cloudflare-kv' ||
            u.storageMode === 'firebase-storage'
        );
        setUploadNote(
          usedCloud
            ? 'Photos saved permanently to StudentStay Cloud Storage and ready for live publishing.'
            : 'Stored as local compressed preview only (not saved permanently). Please sign in as Owner or paste an https:// image URL.'
        );
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddUrl = () => {
    const clean = urlInput.trim();
    setUploadError('');
    if (!clean || photos.length >= maxPhotos) return;
    try {
      const parsed = new URL(clean);
      if (parsed.protocol !== 'https:') {
        setUploadError('Please enter a secure image URL starting with https://');
        return;
      }
    } catch {
      setUploadError('Please enter a valid https:// image URL.');
      return;
    }
    onChange([...photos, clean]);
    setUrlInput('');
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const copy = [...photos];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  };

  const removePhoto = (index: number) => {
    onChange(photos.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold text-[#242824]">
            Property Photos ({photos.length} / {maxPhotos})
          </div>
          <div className="text-[11px] text-[#5B635D]">
            Upload up to {maxPhotos} photos (rooms, building, mess, washroom).
            Photo #1 is the cover image.
          </div>
        </div>

        <label
          className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#C65D24] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#AE4F1B] ${
            photos.length >= maxPhotos ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          <ImagePlus className="h-4 w-4" />
          <span>{uploading ? 'Uploading...' : 'Upload Photos'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={photos.length >= maxPhotos || uploading}
            onChange={handleFiles}
            className="hidden"
          />
        </label>
      </div>

      {uploadError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
          {uploadError}
        </div>
      )}

      {uploadNote && (
        <div className="flex items-start gap-2 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-[11px] text-[#777F79]">
          <CloudCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#174B3B]" />
          <span>{uploadNote}</span>
        </div>
      )}

      {/* Add by URL */}
      <div className="flex gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2">
          <Link2 className="h-3.5 w-3.5 text-[#777F79]" />
          <input
            type="url"
            placeholder="Or paste an image URL (https://...)"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="w-full bg-transparent text-xs text-[#242824] outline-none"
          />
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!urlInput.trim() || photos.length >= maxPhotos}
          onClick={handleAddUrl}
        >
          Add URL
        </Button>
      </div>

      {/* Preview Grid */}
      {photos.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          {photos.map((src, idx) => (
            <div
              key={idx}
              className="group relative overflow-hidden rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`Property photo ${idx + 1}`}
                className="h-32 w-full object-cover"
              />
              {idx === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-[#174B3B] px-2 py-0.5 text-[10px] font-bold text-white">
                  Cover
                </span>
              )}
              <div className="flex items-center justify-between bg-white px-2 py-1.5">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => movePhoto(idx, -1)}
                    aria-label="Move left"
                    className="rounded p-1 text-[#777F79] hover:bg-[#FAF7F0] disabled:opacity-30"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === photos.length - 1}
                    onClick={() => movePhoto(idx, 1)}
                    aria-label="Move right"
                    className="rounded p-1 text-[#777F79] hover:bg-[#FAF7F0] disabled:opacity-30"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removePhoto(idx)}
                  aria-label="Remove photo"
                  className="rounded p-1 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

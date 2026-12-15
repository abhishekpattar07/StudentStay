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

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remaining = maxPhotos - photos.length;
    const slice = files.slice(0, Math.max(0, remaining));
    if (slice.length === 0) return;

    setUploading(true);
    setUploadNote('');
    try {
      const uploaded = await Promise.all(
        slice.map((file) => uploadPropertyPhoto(file))
      );
      onChange([...photos, ...uploaded.map((u) => u.url)].slice(0, maxPhotos));
      const usedCloud = uploaded.every(
        (u) => u.storageMode === 'firebase-storage'
      );
      setUploadNote(
        usedCloud
          ? 'Photos uploaded to Firebase Storage (HTTPS URLs ready for Firestore).'
          : 'Stored as local compressed preview. Sign in as Owner with Firebase Storage enabled or add HTTPS image URLs for live publishing.'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddUrl = () => {
    const clean = urlInput.trim();
    if (!clean || photos.length >= maxPhotos) return;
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
          <div className="text-xs font-bold text-[#202124]">
            Property Photos ({photos.length} / {maxPhotos})
          </div>
          <div className="text-[11px] text-[#6B7280]">
            Upload up to {maxPhotos} photos (rooms, building, mess, washroom).
            Photo #1 is the cover image.
          </div>
        </div>

        <label
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#F58220] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#E66E0B] ${
            photos.length >= maxPhotos ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          <ImagePlus className="h-4 w-4" />
          <span>{uploading ? 'Uploading...' : 'Upload Photos'}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={photos.length >= maxPhotos || uploading}
            onChange={handleFiles}
            className="hidden"
          />
        </label>
      </div>

      {uploadNote && (
        <div className="flex items-start gap-2 rounded-xl border border-[#F3F4F6] bg-[#F9FAFB] px-3 py-2 text-[11px] text-[#6B7280]">
          <CloudCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F58220]" />
          <span>{uploadNote}</span>
        </div>
      )}

      {/* Add by URL */}
      <div className="flex gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2">
          <Link2 className="h-3.5 w-3.5 text-[#6B7280]" />
          <input
            type="url"
            placeholder="Or paste an image URL (https://...)"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="w-full bg-transparent text-xs text-[#202124] outline-none"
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
              className="group relative overflow-hidden rounded-2xl border border-[#F3F4F6] bg-[#F9FAFB]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`Property photo ${idx + 1}`}
                className="h-32 w-full object-cover"
              />
              {idx === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-[#F58220] px-2 py-0.5 text-[10px] font-bold text-white">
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
                    className="rounded p-1 text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-30"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === photos.length - 1}
                    onClick={() => movePhoto(idx, 1)}
                    aria-label="Move right"
                    className="rounded p-1 text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-30"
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

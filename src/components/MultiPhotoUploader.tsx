'use client';

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface MultiPhotoUploaderProps {
  photos: string[];
  onChange: (photos: string[]) => void;
  maxPhotos?: number;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1000;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function MultiPhotoUploader({
  photos,
  onChange,
  maxPhotos = 6,
}: MultiPhotoUploaderProps) {
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remaining = maxPhotos - photos.length;
    const slice = files.slice(0, Math.max(0, remaining));
    if (slice.length === 0) return;

    setUploading(true);
    try {
      const encoded = await Promise.all(
        slice.map((file) => compressImageToDataUrl(file))
      );
      onChange([...photos, ...encoded].slice(0, maxPhotos));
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
          <div className="text-xs font-bold text-[#1E2421]">
            Property Photos ({photos.length} / {maxPhotos})
          </div>
          <div className="text-[11px] text-[#656E69]">
            Upload up to {maxPhotos} photos (rooms, building, mess, washroom).
            Photo #1 is the cover image.
          </div>
        </div>

        <label
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0B5B46] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#073D32] ${
            photos.length >= maxPhotos ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          <ImagePlus className="h-4 w-4" />
          <span>{uploading ? 'Processing...' : 'Upload Photos'}</span>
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

      {/* Add by URL */}
      <div className="flex gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#E5E7E1] bg-[#FAF8F2] px-3 py-2">
          <Link2 className="h-3.5 w-3.5 text-[#656E69]" />
          <input
            type="url"
            placeholder="Or paste an image URL (https://...)"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="w-full bg-transparent text-xs outline-none"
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
              className="group relative overflow-hidden rounded-2xl border border-[#E5E7E1] bg-[#FAF8F2]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`Property photo ${idx + 1}`}
                className="h-32 w-full object-cover"
              />
              {idx === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-[#0B5B46] px-2 py-0.5 text-[10px] font-bold text-white">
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
                    className="rounded p-1 text-[#656E69] hover:bg-[#FAF8F2] disabled:opacity-30"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === photos.length - 1}
                    onClick={() => movePhoto(idx, 1)}
                    aria-label="Move right"
                    className="rounded p-1 text-[#656E69] hover:bg-[#FAF8F2] disabled:opacity-30"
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

import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, isFirebaseConfigured, storage } from '@/lib/firebase';

export const MAX_PROPERTY_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

export function validatePropertyImageFile(file: File): string {
  const mime = (file.type || '').toLowerCase();
  if (mime) {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(mime)) {
      throw new Error(
        'Only JPEG, PNG, and WebP photos are allowed (SVG and other formats are blocked).'
      );
    }
  } else if (!ALLOWED_IMAGE_EXTENSIONS.test(file.name)) {
    throw new Error('Only .jpg, .jpeg, .png, or .webp photo files are allowed.');
  }

  if (file.size <= 0 || file.size > MAX_PROPERTY_IMAGE_BYTES) {
    throw new Error('Each photo must be 5 MB or smaller.');
  }

  if (mime === 'image/png') return 'image/png';
  if (mime === 'image/webp') return 'image/webp';
  return 'image/jpeg';
}

export async function compressImageToBlob(file: File): Promise<Blob> {
  validatePropertyImageFile(file);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1200;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              resolve(file);
            }
          },
          'image/jpeg',
          0.8
        );
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function compressImageToDataUrl(file: File): Promise<string> {
  validatePropertyImageFile(file);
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

export async function uploadPropertyPhoto(file: File): Promise<{
  url: string;
  storageMode: 'cloudflare-kv' | 'firebase-storage' | 'local-preview';
}> {
  const safeContentType = validatePropertyImageFile(file);

  // 1. Primary ($0 permanent storage): Cloudflare Workers KV via /api/images/upload
  if (auth?.currentUser) {
    try {
      const idToken = await auth.currentUser.getIdToken();
      const compressed = await compressImageToBlob(file);
      const formData = new FormData();
      formData.append(
        'file',
        new File([compressed], 'photo.jpg', { type: compressed.type || 'image/jpeg' })
      );

      const res = await fetch('/api/images/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        body: formData,
      });

      if (res.ok) {
        const data = (await res.json()) as { url?: string };
        if (data.url && data.url.startsWith('https://')) {
          return { url: data.url, storageMode: 'cloudflare-kv' };
        }
      }
    } catch {
      // Fallback below if running in an environment without IMAGES_KV binding
    }
  }

  // 2. Secondary: Firebase Storage (if enabled on Blaze plan)
  if (isFirebaseConfigured && storage && auth?.currentUser) {
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
      const path = `properties/${auth.currentUser.uid}/${Date.now()}-${safeName}`;
      const fileRef = ref(storage, path);
      await uploadBytes(fileRef, file, {
        contentType: safeContentType,
      });
      const url = await getDownloadURL(fileRef);
      return { url, storageMode: 'firebase-storage' };
    } catch {
      // Fallback cleanly to compressed preview data URL
    }
  }

  const dataUrl = await compressImageToDataUrl(file);
  return { url: dataUrl, storageMode: 'local-preview' };
}

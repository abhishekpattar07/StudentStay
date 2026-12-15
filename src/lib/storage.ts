import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, isFirebaseConfigured, storage } from '@/lib/firebase';

export async function compressImageToDataUrl(file: File): Promise<string> {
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
  storageMode: 'firebase-storage' | 'local-preview';
}> {
  if (isFirebaseConfigured && storage && auth?.currentUser) {
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `properties/${auth.currentUser.uid}/${Date.now()}-${safeName}`;
      const fileRef = ref(storage, path);
      await uploadBytes(fileRef, file, {
        contentType: file.type || 'image/jpeg',
      });
      const url = await getDownloadURL(fileRef);
      return { url, storageMode: 'firebase-storage' };
    } catch {
      // Fallback cleanly to compressed preview data URL if Storage bucket rules are not yet enabled
    }
  }

  const dataUrl = await compressImageToDataUrl(file);
  return { url: dataUrl, storageMode: 'local-preview' };
}

/** Resizes photos to max 1600px WebP before upload, to save disk space. */
export async function compressImage(file, max = 1600, quality = 0.8) {
  if (!file.type.startsWith('image/')) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((done) => canvas.toBlob(done, 'image/webp', quality));
  // Keep the original if compression did not help
  return blob && blob.size < file.size ? new File([blob], 'photo.webp', { type: blob.type }) : file;
}

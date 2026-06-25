import { apiClient } from '@/api/client';

export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_UPLOAD_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

export class UploadValidationError extends Error {}

interface CreateUploadUrlResponse {
  uploadUrl: string;
  fileUrl: string;
}

export async function uploadFile(file: File): Promise<string> {
  if (!ALLOWED_UPLOAD_TYPES.includes(file.type)) {
    throw new UploadValidationError('Nur PDF, JPG, PNG oder WEBP erlaubt.');
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    throw new UploadValidationError('Maximale Dateigröße: 10 MB.');
  }

  const { data } = await apiClient.post<CreateUploadUrlResponse>('/upload-url', {
    filename: file.name,
    contentType: file.type,
  });

  // Presigned URL ist selbst signiert — kein Authorization-Header, daher
  // direkt fetch() statt apiClient (sonst würde der Interceptor unseren
  // eigenen Bearer-Token an R2 mitschicken).
  await fetch(data.uploadUrl, {
    method: 'PUT',
    body: file,
    headers: { 'Content-Type': file.type },
  });

  return data.fileUrl;
}

import {
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl as awsGetSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client } from '../config/r2.js';
import { env } from '../config/env.js';
import crypto from 'crypto';
import path from 'path';

/** Signed URL expiry in seconds (5 minutes) */
const SIGNED_URL_EXPIRY = 300;

/**
 * Upload a file to Cloudflare R2.
 * Returns the R2 object key (e.g., "books/550e8400-e29b-41d4-a716-446655440000.pdf").
 * The full URL is never stored — signed URLs are generated at runtime.
 */
export const uploadFile = async (
  file: Express.Multer.File,
  folder: string
): Promise<string> => {
  const fileExtension = path.extname(file.originalname);
  const objectKey = `${folder}/${crypto.randomUUID()}${fileExtension}`;

  try {
    // Fallback if R2 credentials are placeholders
    if (
      !env.R2_ACCESS_KEY_ID ||
      env.R2_ACCESS_KEY_ID === 'your-r2-access-key-id' ||
      !env.R2_SECRET_ACCESS_KEY ||
      env.R2_SECRET_ACCESS_KEY === 'your-r2-secret-access-key'
    ) {
      console.warn('⚠️ Cloudflare R2 is not configured. Falling back to placeholder URL.');
      if (folder === 'covers') {
        return `https://placehold.co/300x450/0D6EFD/FFFFFF?text=${encodeURIComponent(file.originalname)}`;
      }
      // For PDFs, still return a key-like string for consistency
      return objectKey;
    }

    await s3Client.send(
      new PutObjectCommand({
        Bucket: env.R2_BUCKET_NAME,
        Key: objectKey,
        Body: file.buffer,
        ContentType: file.mimetype,
      })
    );

    // For cover images, return the public URL
    if (folder === 'covers') {
      return `${env.R2_PUBLIC_URL}/${objectKey}`;
    }

    // For PDFs, return only the R2 object key (never expose a public URL)
    return objectKey;
  } catch (error) {
    console.error('❌ Failed to upload to Cloudflare R2, using fallback:', error);
    if (folder === 'covers') {
      return `https://placehold.co/300x450/0D6EFD/FFFFFF?text=${encodeURIComponent(file.originalname)}`;
    }
    return objectKey;
  }
};

/**
 * Delete a file from Cloudflare R2.
 * Accepts either a full URL (for cover images) or an R2 key (for PDFs).
 */
export const deleteFile = async (fileIdentifier: string): Promise<void> => {
  if (!fileIdentifier || fileIdentifier.includes('placehold.co') || fileIdentifier.includes('dummy.pdf')) {
    return;
  }

  // Determine the R2 key: if it's a full URL, extract the key; otherwise use as-is
  let key = fileIdentifier;
  if (env.R2_PUBLIC_URL && fileIdentifier.startsWith(env.R2_PUBLIC_URL)) {
    key = fileIdentifier.replace(`${env.R2_PUBLIC_URL}/`, '');
  }

  try {
    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: env.R2_BUCKET_NAME,
        Key: key,
      })
    );
  } catch (error) {
    console.error('❌ Failed to delete from R2:', error);
  }
};

/**
 * Generate a signed URL for viewing a PDF in the browser (inline).
 * Expiry: 5 minutes (300 seconds).
 *
 * @param pdfKey - The R2 object key (e.g., "books/uuid.pdf")
 * @returns Presigned URL with Content-Disposition: inline
 */
export const generateViewSignedUrl = async (pdfKey: string): Promise<string> => {
  const command = new GetObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: pdfKey,
    ResponseContentType: 'application/pdf',
    ResponseContentDisposition: 'inline',
  });

  return awsGetSignedUrl(s3Client, command, { expiresIn: SIGNED_URL_EXPIRY });
};

/**
 * Generate a signed URL for downloading a PDF (forced attachment download).
 * Expiry: 5 minutes (300 seconds).
 *
 * @param pdfKey - The R2 object key (e.g., "books/uuid.pdf")
 * @param filename - The display filename for the downloaded file
 * @returns Presigned URL with Content-Disposition: attachment
 */
export const generateDownloadSignedUrl = async (
  pdfKey: string,
  filename: string
): Promise<string> => {
  // Sanitize filename for Content-Disposition header
  const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_') + '.pdf';

  const command = new GetObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: pdfKey,
    ResponseContentType: 'application/pdf',
    ResponseContentDisposition: `attachment; filename="${safeFilename}"`,
  });

  return awsGetSignedUrl(s3Client, command, { expiresIn: SIGNED_URL_EXPIRY });
};

/**
 * Legacy helper: get a generic signed URL (1 hour expiry).
 * Used for backward compatibility with cover images or other assets.
 */
export const getSignedUrl = async (fileUrl: string): Promise<string> => {
  if (!fileUrl || fileUrl.includes('placehold.co') || fileUrl.includes('dummy.pdf')) {
    return fileUrl;
  }
  const key = fileUrl.replace(`${env.R2_PUBLIC_URL}/`, '');
  try {
    const command = new GetObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
    });
    return awsGetSignedUrl(s3Client, command, { expiresIn: 3600 });
  } catch (error) {
    console.error('❌ Failed to get signed URL:', error);
    return fileUrl;
  }
};

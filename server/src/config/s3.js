// ─────────────────────────────────────────────────────────────
// AI Shield — AWS S3 Client
// File storage with presigned URLs for CDN integration
// ─────────────────────────────────────────────────────────────
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';
import env from './env.js';
import { logger } from '../utils/logger.js';

const s3Config = {
  region: env.AWS_REGION,
};

if (env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY) {
  s3Config.credentials = {
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
  };
}

if (env.AWS_S3_ENDPOINT) {
  s3Config.endpoint = env.AWS_S3_ENDPOINT;
  s3Config.forcePathStyle = true; // Required for MinIO / local S3
}

const s3 = new S3Client(s3Config);

/**
 * Upload a file to S3
 * @param {Buffer} fileBuffer - File content
 * @param {string} originalName - Original filename
 * @param {string} mimeType - MIME type
 * @param {string} folder - S3 folder prefix
 * @returns {Promise<{key: string, url: string}>}
 */
export async function uploadFile(fileBuffer, originalName, mimeType, folder = 'evidence') {
  const ext = originalName.split('.').pop();
  const key = `${folder}/${uuidv4()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: env.AWS_S3_BUCKET,
    Key: key,
    Body: fileBuffer,
    ContentType: mimeType,
    CacheControl: 'public, max-age=31536000, immutable',
  });

  await s3.send(command);
  logger.info({ key, mimeType }, 'File uploaded to S3');

  const url = env.CDN_ENABLED
    ? `${env.CDN_BASE_URL}/${key}`
    : `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${key}`;

  return { key, url };
}

/**
 * Generate a presigned download URL (expires in 1 hour)
 */
export async function getPresignedDownloadUrl(key, expiresIn = 3600) {
  const command = new GetObjectCommand({
    Bucket: env.AWS_S3_BUCKET,
    Key: key,
  });
  return getSignedUrl(s3, command, { expiresIn });
}

/**
 * Generate a presigned upload URL (client-side upload)
 */
export async function getPresignedUploadUrl(key, mimeType, expiresIn = 600) {
  const command = new PutObjectCommand({
    Bucket: env.AWS_S3_BUCKET,
    Key: key,
    ContentType: mimeType,
    CacheControl: 'public, max-age=31536000, immutable',
  });
  return getSignedUrl(s3, command, { expiresIn });
}

/**
 * Delete a file from S3
 */
export async function deleteFile(key) {
  const command = new DeleteObjectCommand({
    Bucket: env.AWS_S3_BUCKET,
    Key: key,
  });
  await s3.send(command);
  logger.info({ key }, 'File deleted from S3');
}

export default s3;

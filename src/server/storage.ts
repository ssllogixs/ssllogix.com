import crypto from "crypto";
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const ALLOWED_MIME_EXT: Record<string, string> = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function isStorageConfigured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET
  );
}

function getR2Client(): S3Client {
  return new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

export function generateUploadKey(prefix: "uploads" | "media", mime: string): string {
  const ext = ALLOWED_MIME_EXT[mime] || "bin";
  const now = new Date();
  const ym = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const randomId = crypto.randomUUID();
  return `${prefix}/${ym}/${randomId}.${ext}`;
}

export async function createPresignedUpload(params: {
  prefix: "uploads" | "media";
  mime: string;
  size: number;
}): Promise<{ key: string; uploadUrl: string; publicUrl: string; expiresIn: number }> {
  if (!ALLOWED_MIME_EXT[params.mime]) {
    throw new Error("Unsupported file type. Allowed: PDF, PNG, JPG, WebP.");
  }
  if (params.size <= 0 || params.size > MAX_UPLOAD_BYTES) {
    throw new Error("File exceeds maximum allowed size of 10 MB.");
  }
  if (!isStorageConfigured()) {
    throw new Error("STORAGE_NOT_CONFIGURED");
  }

  const key = generateUploadKey(params.prefix, params.mime);
  const client = getR2Client();
  const expiresIn = 300; // 5 minutes

  const cmd = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET!,
    Key: key,
    ContentType: params.mime,
    ContentLength: params.size,
  });

  const uploadUrl = await getSignedUrl(client, cmd, { expiresIn });
  const basePublic = (process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");
  const publicUrl = basePublic ? `${basePublic}/${key}` : `r2://${process.env.R2_BUCKET}/${key}`;

  return { key, uploadUrl, publicUrl, expiresIn };
}

export async function createPresignedDownload(key: string, expiresIn = 600): Promise<string> {
  if (!isStorageConfigured()) {
    throw new Error("STORAGE_NOT_CONFIGURED");
  }
  const client = getR2Client();
  const cmd = new GetObjectCommand({
    Bucket: process.env.R2_BUCKET!,
    Key: key,
  });
  return getSignedUrl(client, cmd, { expiresIn });
}

export async function deleteStoredObject(key: string): Promise<void> {
  if (!isStorageConfigured()) return;
  const client = getR2Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET!,
      Key: key,
    })
  );
}

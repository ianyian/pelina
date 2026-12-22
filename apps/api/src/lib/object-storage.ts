import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import type { Readable } from "node:stream";

// Attachment files live in an S3-style bucket (Neon Object Storage) when these
// variables are set; otherwise uploads fall back to the database, so local
// development and a half-configured server keep working:
//   AWS_ENDPOINT_URL_S3, AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
//   STORAGE_BUCKET (optional, default "attachments")

/** Rows whose bytes are in the bucket have `filePath = "s3:<key>"`. */
const PREFIX = "s3:";

export function toStoragePath(key: string): string {
  return `${PREFIX}${key}`;
}

/** The bucket key of an attachment row, or null for database/legacy-disk rows. */
export function storageKeyOf(filePath: string): string | null {
  return filePath.startsWith(PREFIX) ? filePath.slice(PREFIX.length) : null;
}

let cached: { id: string; client: S3Client } | null = null;

function connect(): { client: S3Client; bucket: string } | null {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3;
  const region = process.env.AWS_REGION;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  if (!endpoint || !region || !accessKeyId || !secretAccessKey) return null;

  const id = `${endpoint}|${region}|${accessKeyId}`;
  if (cached?.id !== id) {
    cached = {
      id,
      client: new S3Client({
        endpoint,
        region,
        credentials: { accessKeyId, secretAccessKey },
        // Neon supports path-style addressing only.
        forcePathStyle: true,
        // Newer SDKs add AWS-only checksums that S3-compatible stores may reject.
        requestChecksumCalculation: "WHEN_REQUIRED",
        responseChecksumValidation: "WHEN_REQUIRED",
      }),
    };
  }
  return {
    client: cached.client,
    bucket: process.env.STORAGE_BUCKET || "attachments",
  };
}

export function isObjectStorageEnabled(): boolean {
  return connect() !== null;
}

function requireConnection() {
  const connection = connect();
  if (!connection) throw new Error("Object storage is not configured");
  return connection;
}

export async function putObject(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<void> {
  const { client, bucket } = requireConnection();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      ContentLength: body.length,
    }),
  );
}

/** Stream an object, or null when it no longer exists. */
export async function getObject(key: string): Promise<Readable | null> {
  const { client, bucket } = requireConnection();
  try {
    const result = await client.send(
      new GetObjectCommand({ Bucket: bucket, Key: key }),
    );
    return (result.Body as Readable | undefined) ?? null;
  } catch (error) {
    if ((error as { name?: string }).name === "NoSuchKey") return null;
    throw error;
  }
}

export async function deleteObject(key: string): Promise<void> {
  const { client, bucket } = requireConnection();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

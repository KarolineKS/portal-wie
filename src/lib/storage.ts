import "server-only";
import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { env } from "@/lib/env";
import { fileExtension, isAllowedExtension } from "./uploads";

/**
 * Armazenamento de arquivos em disco local.
 * Para hospedar em serverless (Vercel etc.), troque por S3/R2/Vercel Blob
 * mantendo estas três funções.
 */
const KEY_PATTERN = /^[0-9a-f-]{36}\.[a-z0-9]{1,8}$/;

function uploadDir() {
  return path.resolve(env().UPLOAD_DIR);
}

function pathForKey(key: string) {
  if (!KEY_PATTERN.test(key)) throw new Error("Chave de arquivo inválida");
  return path.join(uploadDir(), key);
}

export class UploadError extends Error {}

export async function saveUpload(file: File) {
  const maxBytes = env().UPLOAD_MAX_MB * 1024 * 1024;
  if (file.size === 0) throw new UploadError("O arquivo está vazio.");
  if (file.size > maxBytes) throw new UploadError(`O arquivo passa de ${env().UPLOAD_MAX_MB} MB.`);
  if (!isAllowedExtension(file.name)) throw new UploadError("Tipo de arquivo não permitido.");

  const key = `${randomUUID()}.${fileExtension(file.name)}`;
  await mkdir(uploadDir(), { recursive: true });
  await writeFile(pathForKey(key), Buffer.from(await file.arrayBuffer()));
  return {
    key,
    fileName: file.name.slice(0, 200),
    mimeType: file.type || "application/octet-stream",
    sizeBytes: file.size,
  };
}

export async function openUpload(key: string) {
  const filePath = pathForKey(key);
  const { size } = await stat(filePath);
  const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream<Uint8Array>;
  return { stream, size };
}

export async function deleteUpload(key: string) {
  await rm(pathForKey(key), { force: true });
}

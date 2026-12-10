import "server-only";
import { randomUUID } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { env } from "@/lib/env";
import { fileExtension, isAllowedExtension, isVideoName, mimeForName } from "./uploads";

/**
 * Armazenamento de arquivos em disco local.
 * Para hospedar em serverless (Vercel etc.), troque por S3/R2/Supabase Storage
 * mantendo estas funções.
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

/** Limite em bytes: vídeos têm um limite próprio, bem maior. */
export function maxBytesFor(fileName: string) {
  const mb = isVideoName(fileName) ? env().UPLOAD_VIDEO_MAX_MB : env().UPLOAD_MAX_MB;
  return mb * 1024 * 1024;
}

function check(fileName: string, size: number | null) {
  if (!isAllowedExtension(fileName)) throw new UploadError("Tipo de arquivo não permitido.");
  if (size === 0) throw new UploadError("O arquivo está vazio.");
  const max = maxBytesFor(fileName);
  if (size !== null && size > max) {
    throw new UploadError(`O arquivo passa de ${Math.round(max / 1024 / 1024)} MB.`);
  }
  return max;
}

function describe(fileName: string, key: string, size: number) {
  return {
    key,
    fileName: fileName.slice(0, 200),
    mimeType: mimeForName(fileName),
    sizeBytes: size,
  };
}

/** Arquivos pequenos que chegam por Server Action (formulários). */
export async function saveUpload(file: File) {
  check(file.name, file.size);
  const key = `${randomUUID()}.${fileExtension(file.name)}`;
  await mkdir(uploadDir(), { recursive: true });
  await writeFile(pathForKey(key), Buffer.from(await file.arrayBuffer()));
  return describe(file.name, key, file.size);
}

/**
 * Arquivos grandes (vídeos) enviados direto no corpo da requisição.
 * Grava em fluxo num arquivo temporário e só o move para o lugar no fim,
 * contando os bytes para cortar quem mandar mais do que o limite.
 */
export async function saveUploadStream(
  fileName: string,
  body: ReadableStream<Uint8Array>,
  declared: number | null,
) {
  const max = check(fileName, declared);
  const key = `${randomUUID()}.${fileExtension(fileName)}`;
  await mkdir(uploadDir(), { recursive: true });
  const finalPath = pathForKey(key);
  const tempPath = `${finalPath}.part`;

  let written = 0;
  const limit = new Transform({
    transform(chunk: Buffer, _enc, done) {
      written += chunk.length;
      if (written > max)
        done(new UploadError(`O arquivo passa de ${Math.round(max / 1024 / 1024)} MB.`));
      else done(null, chunk);
    },
  });

  try {
    await pipeline(
      Readable.fromWeb(body as Parameters<typeof Readable.fromWeb>[0]),
      limit,
      createWriteStream(tempPath),
    );
    if (written === 0) throw new UploadError("O arquivo está vazio.");
    await rename(tempPath, finalPath);
  } catch (error) {
    await rm(tempPath, { force: true });
    throw error;
  }
  return describe(fileName, key, written);
}

/** Abre o arquivo inteiro ou um trecho (para o vídeo avançar sem baixar tudo). */
export async function openUpload(key: string, range?: { start: number; end: number }) {
  const filePath = pathForKey(key);
  const { size } = await stat(filePath);
  const stream = Readable.toWeb(createReadStream(filePath, range)) as ReadableStream<Uint8Array>;
  return { stream, size };
}

export async function uploadSize(key: string) {
  return (await stat(pathForKey(key))).size;
}

export async function deleteUpload(key: string) {
  await rm(pathForKey(key), { force: true });
}

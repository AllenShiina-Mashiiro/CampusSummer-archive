import { createHash, randomUUID } from "node:crypto";

import { db } from "./db";
import { buildObjectKey, deleteObject, extensionFor, putObject } from "./storage";

export type MediaRow = {
  id: string;
  hash: string;
  key: string;
  url: string;
  filename: string;
  mimetype: string;
  size: number;
  createdat: Date;
};

export type StoredUpload = {
  url: string;
  key: string;
  size: number;
  mimeType: string;
  filename: string;
  deduped: boolean;
};

export async function storeUpload(
  buffer: Buffer,
  mimeType: string,
  filename: string,
  uploadedById?: string,
): Promise<StoredUpload> {
  const hash = createHash("sha256").update(buffer).digest("hex");

  const existing = await db.$queryRaw<MediaRow[]>\`
    SELECT id, hash, key, url, filename, "mimeType" AS mimetype, size, "createdAt" AS createdat
    FROM "Media" WHERE hash = ${hash} LIMIT 1
  \`;

  if (existing.length > 0) {
    const row = existing[0];
    return {
      url: row.url,
      key: row.key,
      size: row.size,
      mimeType: row.mimetype,
      filename: row.filename,
      deduped: true,
    };
  }

  const extension = extensionFor(mimeType) ?? "bin";
  const stored = await putObject(buildObjectKey(extension), buffer, mimeType, filename);

  await db.$executeRaw\`
    INSERT INTO "Media" ("id", "hash", "key", "url", "filename", "mimeType", "size", "uploadedById", "createdAt")
    VALUES (${randomUUID()}, ${hash}, ${stored.key}, ${stored.url}, ${stored.filename}, ${mimeType}, ${stored.size}, ${uploadedById ?? null}, NOW())
  \`;

  return {
    url: stored.url,
    key: stored.key,
    size: stored.size,
    mimeType,
    filename,
    deduped: false,
  };
}

/** 四类引用数据互不依赖，并行读取，减少数据库跨区时串行网络往返。 */
export async function collectReferencedUrls(): Promise<Set<string>> {
  const [games, docs, users, settings] = await Promise.all([
    db.game.findMany({ select: { coverUrl: true, screenshots: true } }),
    db.doc.findMany({ select: { coverUrl: true, content: true } }),
    db.user.findMany({ select: { avatarUrl: true } }),
    db.siteSetting.findMany({ select: { value: true } }),
  ]);

  const urls = new Set<string>();

  for (const game of games) {
    if (game.coverUrl) urls.add(game.coverUrl);
    for (const shot of game.screenshots) urls.add(shot);
  }

  for (const doc of docs) {
    if (doc.coverUrl) urls.add(doc.coverUrl);
    for (const match of doc.content.matchAll(/\/uploads\/[^\s)"']+/g)) {
      urls.add(match[0]);
    }
  }

  for (const user of users) {
    if (user.avatarUrl) urls.add(user.avatarUrl);
  }

  for (const row of settings) {
    if (row.value.startsWith("/uploads/") || row.value.startsWith("http")) urls.add(row.value);
  }

  return urls;
}

export type MediaStats = {
  total: number;
  bytes: number;
  orphans: number;
};

export async function scanMedia(): Promise<{ stats: MediaStats; orphans: MediaRow[]; rows: MediaRow[] }> {
  const [referenced, rows] = await Promise.all([
    collectReferencedUrls(),
    db.$queryRaw<MediaRow[]>\`
      SELECT id, hash, key, url, filename, "mimeType" AS mimetype, size, "createdAt" AS createdat
      FROM "Media" ORDER BY "createdAt" DESC
    \`,
  ]);

  const orphans = rows.filter((row) => !referenced.has(row.url));

  return {
    stats: {
      total: rows.length,
      bytes: rows.reduce((sum, row) => sum + row.size, 0),
      orphans: orphans.length,
    },
    orphans,
    rows,
  };
}

export async function cleanupOrphans(): Promise<number> {
  const { orphans } = await scanMedia();

  for (const row of orphans) {
    await deleteObject(row.key);
    await db.$executeRaw\`DELETE FROM "Media" WHERE id = ${row.id}\`;
  }

  return orphans.length;
}

import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '~/config/env';

export const FOLDER_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FILE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

// xét nội dung file chứ không tin Content-Type; SVG bị loại vì chạy được script
export function imageExtension(data: Buffer) {
  if (data.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return 'png';
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (data.subarray(0, 4).toString() === 'GIF8') return 'gif';
  if (data.subarray(0, 4).toString() === 'RIFF' && data.subarray(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

export function mediaPath(folder: string, file: string) {
  if (!FOLDER_PATTERN.test(folder) || !FILE_PATTERN.test(file)) return null;
  return path.join(env.mediaDir, folder, file);
}

export function safeBaseName(name: string) {
  const base = name
    .replace(/\.[^.]*$/, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return base || 'anh';
}

export async function listMedia() {
  const folders = await fs.readdir(env.mediaDir, { withFileTypes: true }).catch(() => []);
  const files = await Promise.all(
    folders
      .filter((folder) => folder.isDirectory() && FOLDER_PATTERN.test(folder.name))
      .map(async (folder) => {
        const names = await fs.readdir(path.join(env.mediaDir, folder.name));
        return Promise.all(
          names.map(async (name) => {
            const { mtimeMs } = await fs.stat(path.join(env.mediaDir, folder.name, name));
            return { folder: folder.name, name, url: `/media/${folder.name}/${name}`, mtimeMs };
          }),
        );
      }),
  );
  // mới nhất lên đầu để ảnh vừa tải nằm ngay trang 1
  return files.flat().sort((a, b) => b.mtimeMs - a.mtimeMs);
}

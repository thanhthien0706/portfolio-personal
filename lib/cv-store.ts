import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { get, put } from "@vercel/blob";
import { defaultCv, sanitizeCv, type CvData } from "./cv-data";

// Có 2 bản CV:
//  - draft     : bản đang soạn trong CV Editor (nút Lưu)
//  - published : bản công khai, portfolio và trang /cv đọc bản này (nút Publish)
//
// Nơi lưu:
//  - Có BLOB_STORE_ID (store mới, xác thực OIDC) hoặc BLOB_READ_WRITE_TOKEN (store cũ)
//      -> Vercel Blob (store phải để chế độ private)
//  - Không có -> file trong data/ (chạy local / tự host)
export type CvKind = "draft" | "published";
export type StorageMode = "blob" | "file";

const FILES: Record<CvKind, string> = {
  draft: path.join(process.cwd(), "data", "cv.json"),
  published: path.join(process.cwd(), "data", "cv.published.json"),
};
const BLOBS: Record<CvKind, string> = { draft: "cv/cv.json", published: "cv/published.json" };

export function storageMode(): StorageMode {
  return process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN ? "blob" : "file";
}

/** null = chưa lưu bản này bao giờ. Lỗi mạng/quyền của Blob được ném ra, không âm thầm coi như "chưa có". */
async function readCv(kind: CvKind): Promise<CvData | null> {
  if (storageMode() === "blob") {
    const res = await get(BLOBS[kind], { access: "private", useCache: false });
    if (!res || res.statusCode !== 200) return null;
    return sanitizeCv(JSON.parse(await new Response(res.stream).text()));
  }
  try {
    return sanitizeCv(JSON.parse(await fs.readFile(FILES[kind], "utf8")));
  } catch {
    return null;
  }
}

/** Bản nháp; chưa có thì dùng nội dung mẫu. */
export async function loadCv(): Promise<CvData> {
  return (await readCv("draft")) ?? defaultCv;
}

/** Bản đã publish; null nếu chưa publish lần nào. */
export function loadPublishedCv(): Promise<CvData | null> {
  return readCv("published");
}

export async function saveCv(cv: CvData, kind: CvKind = "draft"): Promise<void> {
  const json = JSON.stringify(cv, null, 2) + "\n";
  if (storageMode() === "blob") {
    await put(BLOBS[kind], json, {
      access: "private",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/json",
    });
    return;
  }
  await fs.writeFile(FILES[kind], json, "utf8");
}

import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { get, put } from "@vercel/blob";
import { defaultCv, sanitizeCv, type CvData } from "./cv-data";

// Nơi lưu CV:
//  - Có BLOB_STORE_ID (store mới, xác thực OIDC) hoặc BLOB_READ_WRITE_TOKEN (store cũ)
//      -> Vercel Blob (store phải để chế độ private)
//  - Không có -> file data/cv.json (chạy local / tự host)
// Chưa lưu lần nào thì dùng defaultCv.
const FILE = path.join(process.cwd(), "data", "cv.json");
const BLOB_PATH = "cv/cv.json";

export type StorageMode = "blob" | "file";

export function storageMode(): StorageMode {
  return process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN ? "blob" : "file";
}

export async function loadCv(): Promise<CvData> {
  if (storageMode() === "blob") {
    // Lỗi mạng/quyền được ném ra (không âm thầm trả về mẫu), tránh việc lưu đè dữ liệu thật bằng bản mẫu.
    const res = await get(BLOB_PATH, { access: "private", useCache: false });
    if (!res || res.statusCode !== 200) return defaultCv;
    return sanitizeCv(JSON.parse(await new Response(res.stream).text())) ?? defaultCv;
  }
  try {
    return sanitizeCv(JSON.parse(await fs.readFile(FILE, "utf8"))) ?? defaultCv;
  } catch {
    return defaultCv;
  }
}

export async function saveCv(cv: CvData): Promise<void> {
  const json = JSON.stringify(cv, null, 2) + "\n";
  if (storageMode() === "blob") {
    await put(BLOB_PATH, json, {
      access: "private",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/json",
    });
    return;
  }
  await fs.writeFile(FILE, json, "utf8");
}

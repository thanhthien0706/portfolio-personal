import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { sanitizeCv } from "@/lib/cv-data";
import { saveCv, storageMode } from "@/lib/cv-store";

const MAX_BYTES = 256 * 1024;

// Chỉ admin mới được lưu CV.
export async function PUT(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  const raw = await req.text();
  if (raw.length > MAX_BYTES) {
    return NextResponse.json({ error: "Dữ liệu quá lớn." }, { status: 413 });
  }

  let cv;
  try {
    cv = sanitizeCv(JSON.parse(raw));
  } catch {
    cv = null;
  }
  if (!cv) {
    return NextResponse.json({ error: "Dữ liệu CV không hợp lệ." }, { status: 400 });
  }

  const storage = storageMode();
  try {
    await saveCv(cv);
  } catch {
    return NextResponse.json(
      {
        error:
          storage === "blob"
            ? "Không lưu được lên Vercel Blob. Kiểm tra BLOB_STORE_ID (hoặc BLOB_READ_WRITE_TOKEN) và store phải ở chế độ private."
            : "Không ghi được data/cv.json (hệ thống file chỉ đọc?). Hãy cấu hình Vercel Blob hoặc Export JSON.",
      },
      { status: 500 },
    );
  }
  return NextResponse.json({ ok: true, storage });
}

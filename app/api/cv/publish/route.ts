import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { sanitizeCv } from "@/lib/cv-data";
import { saveCv, storageMode } from "@/lib/cv-store";
import { PUBLISHED_TAG } from "@/lib/published-cv";

const MAX_BYTES = 256 * 1024;

// Publish = lưu nội dung đang soạn thành bản nháp + bản công khai, rồi làm mới portfolio.
// Chỉ admin.
export async function POST(req: Request) {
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
    await saveCv(cv, "draft");
    await saveCv(cv, "published");
  } catch {
    return NextResponse.json(
      {
        error:
          storage === "blob"
            ? "Không publish được lên Vercel Blob. Kiểm tra BLOB_STORE_ID (hoặc BLOB_READ_WRITE_TOKEN) và store phải ở chế độ private."
            : "Không ghi được file trong data/ (hệ thống file chỉ đọc?). Hãy cấu hình Vercel Blob.",
      },
      { status: 500 },
    );
  }

  revalidateTag(PUBLISHED_TAG);
  revalidatePath("/", "layout"); // portfolio + trang /cv dựng lại với dữ liệu mới
  return NextResponse.json({ ok: true, storage });
}

import "server-only";
import { unstable_cache } from "next/cache";
import type { CvData } from "./cv-data";
import { loadPublishedCv } from "./cv-store";

export const PUBLISHED_TAG = "published-cv";

// Cache để trang portfolio vẫn tĩnh (không đọc Blob mỗi lượt xem). Publish sẽ revalidateTag để làm mới ngay.
// Lỗi được ném ra khỏi unstable_cache nên không bị cache lại.
const cached = unstable_cache(() => loadPublishedCv(), ["published-cv"], {
  tags: [PUBLISHED_TAG],
  revalidate: 3600,
});

/** CV đã publish, hoặc null nếu chưa có / đọc lỗi (khi đó portfolio dùng nội dung gốc). */
export async function getPublishedCv(): Promise<CvData | null> {
  try {
    return await cached();
  } catch (err) {
    console.error("Không đọc được CV đã publish:", err);
    return null;
  }
}

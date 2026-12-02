import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../cv-editor/cv.css";
import { getPublishedCv } from "@/lib/published-cv";
import CvPreview from "@/components/cv/CvPreview";
import PrintControls from "@/components/cv/PrintControls";

// Tiêu đề trang cũng là tên file PDF mặc định khi "Save as PDF".
export async function generateMetadata(): Promise<Metadata> {
  const cv = await getPublishedCv();
  return { title: cv ? `CV-${cv.name.replace(/\s+/g, "")}` : "CV" };
}

// Trang công khai: CV đã publish. Portfolio trỏ nút "Tải CV" vào đây.
export default async function PublicCvPage() {
  const cv = await getPublishedCv();
  if (!cv) notFound();

  return (
    <div className="cvx">
      <Suspense fallback={null}>
        <PrintControls />
      </Suspense>
      <div className="cvx-main cvx-single">
        <div className="cvx-preview">
          <CvPreview cv={cv} />
        </div>
      </div>
    </div>
  );
}

import type { CvData } from "./cv-data";
import type { Lang, PortfolioContent } from "@/data/portfolio";

// Ghi đè nội dung portfolio bằng CV đã publish. Hàm thuần, dùng được ở client.
//
// Chỉ ảnh hưởng 2 thứ, cho cả vi và en:
//  - Kinh nghiệm làm việc (jobs)
//  - Link nút "Tải CV" (profile.cv)
// Mọi thứ khác (liên hệ, học vấn, kỹ năng, dự án, giới thiệu...) giữ nguyên theo data/portfolio.ts.

const noMd = (s: string) => s.replace(/\*\*/g, "").trim();

/** "SOFTWARE ENGINEER" -> "Software Engineer"; chuỗi đã có chữ thường thì giữ nguyên. */
function titleCase(s: string): string {
  const t = noMd(s);
  if (t !== t.toUpperCase()) return t;
  return t.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase());
}

const JOB_TYPE: Record<Lang, Record<"intern" | "free" | "full", string>> = {
  vi: { intern: "Thực tập", free: "Freelancer", full: "Full-time" },
  en: { intern: "Internship", free: "Freelancer", full: "Full-time" },
};

function jobType(lang: Lang, title: string, company: string): string {
  const t = `${title} ${company}`.toLowerCase();
  if (/intern|thực tập/.test(t)) return JOB_TYPE[lang].intern;
  if (/freelanc/.test(t)) return JOB_TYPE[lang].free;
  return JOB_TYPE[lang].full;
}

/** Gạch con ("- ...") được tách thành điểm riêng; bỏ ký hiệu **. */
function flattenBullets(lines: string[]): string[] {
  return lines.map((l) => noMd(l.trim().replace(/^-\s+/, ""))).filter(Boolean);
}

export function applyCv(base: PortfolioContent, cv: CvData, lang: Lang): PortfolioContent {
  return {
    ...base,
    profile: { ...base.profile, cv: "/cv?download=1" },
    jobs: cv.experience.length
      ? cv.experience.map((e) => ({
          period: e.period.trim(),
          type: jobType(lang, e.title, e.company),
          role: titleCase(e.title),
          company: e.company.trim(),
          place: e.place.trim(),
          points: flattenBullets(e.bullets),
        }))
      : base.jobs,
  };
}

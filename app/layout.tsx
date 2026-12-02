import type { Metadata } from "next";
import "./nocturne.css";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { getPublishedCv } from "@/lib/published-cv";

export const metadata: Metadata = {
  title: "Nguyễn Thanh Thiện — Full-stack Developer",
  description:
    "Portfolio của Nguyễn Thanh Thiện: Full-stack Developer hơn 3 năm kinh nghiệm NodeJS / NestJS, ReactJS, SQL Server.",
};

const themeScript = `(function(){try{var t=localStorage.getItem("ntt-theme")||"dark";document.documentElement.setAttribute("data-theme",t)}catch(e){document.documentElement.setAttribute("data-theme","dark")}try{var l=localStorage.getItem("ntt-lang")||"vi";document.documentElement.setAttribute("lang",l)}catch(e){}})()`;

// Làm mới định kỳ để lấy CV đã publish (publish cũng revalidate ngay). Phòng khi lúc build chưa đọc được dữ liệu.
export const revalidate = 3600;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const published = await getPublishedCv();
  return (
    <html lang="vi" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <LanguageProvider published={published}>{children}</LanguageProvider>
      </body>
    </html>
  );
}

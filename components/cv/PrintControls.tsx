"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

// Thanh công cụ của trang /cv. Mở với ?download=1 thì tự bật hộp thoại in
// (chọn "Save as PDF" để tải file).
export default function PrintControls() {
  const params = useSearchParams();
  const auto = params.get("download") === "1";

  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => window.print(), 400);
    return () => clearTimeout(t);
  }, [auto]);

  return (
    <header className="cvx-toolbar">
      <Link href="/" className="cvx-btn">
        ← Portfolio
      </Link>
      <span className="cvx-status">Chọn “Save as PDF” trong hộp thoại in để tải CV.</span>
      <span className="cvx-actions">
        <button className="cvx-btn cvx-primary" onClick={() => window.print()}>
          Tải PDF
        </button>
      </span>
    </header>
  );
}

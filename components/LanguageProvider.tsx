"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { content, type Lang, type PortfolioContent } from "@/data/portfolio";
import type { CvData } from "@/lib/cv-data";
import { applyCv } from "@/lib/cv-sync";

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: PortfolioContent;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  children,
  published,
}: {
  children: React.ReactNode;
  /** CV đã publish (từ CV Editor); có thì ghi đè các phần tương ứng của nội dung. */
  published: CvData | null;
}) {
  const [lang, setLangState] = useState<Lang>("vi");

  useEffect(() => {
    const saved = localStorage.getItem("ntt-lang") as Lang | null;
    if (saved === "vi" || saved === "en") {
      setLangState(saved);
      document.documentElement.setAttribute("lang", saved);
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    localStorage.setItem("ntt-lang", next);
    document.documentElement.setAttribute("lang", next);
  };

  const value = useMemo(
    () => ({ lang, setLang, t: published ? applyCv(content[lang], published, lang) : content[lang] }),
    [lang, published],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}

import type { Metadata } from "next";
import "./cv.css";
import { authConfigured, isAdmin } from "@/lib/auth";
import { loadCv, loadPublishedCv } from "@/lib/cv-store";
import CvEditor from "@/components/cv/CvEditor";
import LoginForm from "@/components/cv/LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CV Editor",
  robots: { index: false, follow: false },
};

export default async function CvEditorPage() {
  if (!(await isAdmin())) return <LoginForm configured={authConfigured()} />;
  const [draft, published] = await Promise.all([loadCv(), loadPublishedCv()]);
  return <CvEditor initial={draft} initialPublished={published} />;
}

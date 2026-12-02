"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  defaultCv,
  emptyEducation,
  emptyExperience,
  emptyLanguage,
  emptyLink,
  emptyProject,
  emptySkill,
  sanitizeCv,
  type CvData,
} from "@/lib/cv-data";
import CvPreview from "./CvPreview";

/** Cắt giữa ảnh theo tỉ lệ 3:4, thu về 360x480 và nén JPEG để file cv.json nhẹ. */
async function resizePhoto(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const W = 360;
  const H = 480;
  const scale = Math.max(W / bmp.width, H / bmp.height);
  const w = bmp.width * scale;
  const h = bmp.height * scale;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.fillStyle = "#fff"; // PNG trong suốt -> nền trắng
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(bmp, (W - w) / 2, (H - h) / 2, w, h);
  bmp.close();
  return canvas.toDataURL("image/jpeg", 0.88);
}

// ---------- Ô nhập liệu ----------

function Field(props: { label: string; value: string; onChange: (v: string) => void; rows?: number; hint?: string }) {
  const { label, value, onChange, rows, hint } = props;
  return (
    <label className="cvx-field">
      <span>{label}</span>
      {rows ? (
        <textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <small>{hint}</small>}
    </label>
  );
}

/** Mỗi dòng của textarea là một gạch đầu dòng. */
function Lines(props: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <Field
      label={props.label}
      rows={Math.min(14, Math.max(5, props.value.length + 2))}
      value={props.value.join("\n")}
      onChange={(v) => props.onChange(v.split("\n"))}
      hint="Mỗi dòng là một ý. Bắt đầu dòng bằng “- ” để thành gạch con. **chữ đậm** để in đậm."
    />
  );
}

// ---------- Danh sách có thêm / xoá / đổi thứ tự ----------

function ItemList<T>(props: {
  title: string;
  items: T[];
  onChange: (items: T[]) => void;
  make: () => T;
  label: (item: T, index: number) => string;
  children: (item: T, patch: (p: Partial<T>) => void, index: number) => ReactNode;
}) {
  const { title, items, onChange, make, label, children } = props;

  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = items.slice();
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <section className="cvx-section">
      <div className="cvx-section-head">
        <h2>{title}</h2>
        <button type="button" className="cvx-btn" onClick={() => onChange([make(), ...items])}>
          + Thêm
        </button>
      </div>
      {items.map((item, i) => (
        <div className="cvx-item" key={i}>
          <div className="cvx-item-head">
            <strong>{label(item, i) || `#${i + 1}`}</strong>
            <span>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Lên">
                ↑
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Xuống">
                ↓
              </button>
              <button
                type="button"
                onClick={() => onChange(items.filter((_, k) => k !== i))}
                aria-label="Xoá"
              >
                ✕
              </button>
            </span>
          </div>
          {children(item, (p) => onChange(items.map((x, k) => (k === i ? { ...x, ...p } : x))), i)}
        </div>
      ))}
    </section>
  );
}

// ---------- Editor ----------

export default function CvEditor({
  initial,
  initialPublished,
}: {
  initial: CvData;
  /** Bản đang công khai trên portfolio; null nếu chưa publish lần nào. */
  initialPublished: CvData | null;
}) {
  const router = useRouter();
  const [cv, setCv] = useState<CvData>(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [published, setPublished] = useState<string | null>(() =>
    initialPublished ? JSON.stringify(initialPublished) : null,
  );
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);

  const current = JSON.stringify(cv);
  const dirty = current !== saved;
  const unpublished = current !== published;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = <K extends keyof CvData>(key: K, value: CvData[K]) => setCv((c) => ({ ...c, [key]: value }));
  const flash = (text: string, error = false) => setMsg({ text, error });

  async function save() {
    setBusy(true);
    try {
      const res = await fetch("/api/cv", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cv),
      });
      if (res.status === 401) {
        router.refresh(); // phiên hết hạn -> quay về form đăng nhập
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSaved(JSON.stringify(cv));
        flash(`Đã lưu vào ${data.storage === "blob" ? "Vercel Blob" : "data/cv.json"}`);
      } else {
        flash(data.error || "Lưu thất bại.", true);
      }
    } catch {
      flash("Không kết nối được máy chủ.", true);
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    const ok = window.confirm(
      "Publish CV này lên portfolio?\nChỉ phần Kinh nghiệm và nút Tải CV trên trang portfolio sẽ cập nhật theo.",
    );
    if (!ok) return;
    setBusy(true);
    try {
      const res = await fetch("/api/cv/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: current,
      });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSaved(current); // publish cũng lưu luôn bản nháp
        setPublished(current);
        flash("Đã publish: portfolio sẽ cập nhật theo CV này");
      } else {
        flash(data.error || "Publish thất bại.", true);
      }
    } catch {
      flash("Không kết nối được máy chủ.", true);
    } finally {
      setBusy(false);
    }
  }

  function exportPdf() {
    // Tên file PDF mặc định lấy theo document.title.
    const prev = document.title;
    document.title = `CV-${cv.name.replace(/\s+/g, "") || "CV"}`;
    window.print();
    document.title = prev;
  }

  function exportJson() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(cv, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "cv.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importJson(file: File | undefined) {
    if (!file) return;
    try {
      const parsed = sanitizeCv(JSON.parse(await file.text()));
      if (!parsed) throw new Error("not a cv");
      setCv(parsed);
      flash("Đã nạp file JSON (chưa lưu).");
    } catch {
      flash("File JSON không hợp lệ.", true);
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    try {
      set("photo", await resizePhoto(file));
    } catch {
      flash("Không đọc được ảnh này.", true);
    }
    if (photoRef.current) photoRef.current.value = "";
  }

  async function logout() {
    await fetch("/api/cv/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="cvx">
      <header className="cvx-toolbar">
        <Link href="/" className="cvx-btn">
          ← Portfolio
        </Link>
        <strong>CV Editor</strong>
        <span className={`cvx-status${msg?.error ? " cvx-error" : ""}`}>
          {msg?.text ??
            (dirty
              ? "Có thay đổi chưa lưu"
              : unpublished
                ? "Đã lưu · chưa publish lên portfolio"
                : "Đã lưu và publish")}
        </span>
        <span className="cvx-actions">
          {published && (
            <a className="cvx-btn" href="/cv" target="_blank" rel="noreferrer">
              Xem CV đã publish
            </a>
          )}
          <button className="cvx-btn cvx-primary" onClick={save} disabled={busy || !dirty}>
            {busy ? "Đang xử lý…" : "Lưu"}
          </button>
          <button className="cvx-btn cvx-publish" onClick={publish} disabled={busy || !unpublished}>
            Publish
          </button>
          <button className="cvx-btn" onClick={exportPdf}>
            Export PDF
          </button>
          <button className="cvx-btn" onClick={exportJson}>
            Export JSON
          </button>
          <button className="cvx-btn" onClick={() => fileRef.current?.click()}>
            Import JSON
          </button>
          <button
            className="cvx-btn"
            onClick={() => {
              if (window.confirm("Khôi phục nội dung mẫu từ file PDF? Thay đổi chưa lưu sẽ mất.")) setCv(defaultCv);
            }}
          >
            Khôi phục mẫu
          </button>
          <button className="cvx-btn" onClick={logout}>
            Đăng xuất
          </button>
        </span>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => importJson(e.target.files?.[0])}
        />
      </header>

      <div className="cvx-main">
        <div className="cvx-editor">
          <section className="cvx-section">
            <h2>Ảnh đại diện</h2>
            <div className="cvx-item cvx-photo">
              {cv.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cv.photo} alt="Ảnh CV" />
              ) : (
                <div className="cvx-photo-empty">Chưa có ảnh</div>
              )}
              <div className="cvx-photo-actions">
                <button type="button" className="cvx-btn" onClick={() => photoRef.current?.click()}>
                  {cv.photo ? "Đổi ảnh" : "Tải ảnh lên"}
                </button>
                {cv.photo && (
                  <button type="button" className="cvx-btn" onClick={() => set("photo", "")}>
                    Xoá ảnh
                  </button>
                )}
                <small>Ảnh hiện ở góc trên bên trái CV, tự cắt tỉ lệ 3:4 (JPG/PNG/WebP).</small>
              </div>
              <input
                ref={photoRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(e) => onPhoto(e.target.files?.[0])}
              />
            </div>
          </section>

          <section className="cvx-section">
            <h2>Thông tin chung</h2>
            <Field label="Họ tên" value={cv.name} onChange={(v) => set("name", v)} />
            <Field label="Địa chỉ" value={cv.location} onChange={(v) => set("location", v)} />
            <Field label="Email" value={cv.email} onChange={(v) => set("email", v)} />
            <Field label="Số điện thoại" value={cv.phone} onChange={(v) => set("phone", v)} />
          </section>

          <ItemList
            title="Liên kết"
            items={cv.links}
            onChange={(v) => set("links", v)}
            make={emptyLink}
            label={(l) => l.label}
          >
            {(l, patch) => (
              <>
                <Field label="Hiển thị" value={l.label} onChange={(v) => patch({ label: v })} />
                <Field label="URL (http/https)" value={l.url} onChange={(v) => patch({ url: v })} />
              </>
            )}
          </ItemList>

          <section className="cvx-section">
            <h2>Tóm tắt</h2>
            <Field label="Giới thiệu ngắn" rows={5} value={cv.summary} onChange={(v) => set("summary", v)} />
          </section>

          <ItemList
            title="Kinh nghiệm làm việc"
            items={cv.experience}
            onChange={(v) => set("experience", v)}
            make={emptyExperience}
            label={(e) => [e.title, e.company].filter(Boolean).join(" — ")}
          >
            {(e, patch) => (
              <>
                <Field label="Chức danh" value={e.title} onChange={(v) => patch({ title: v })} />
                <Field label="Công ty" value={e.company} onChange={(v) => patch({ company: v })} />
                <Field label="Thời gian" value={e.period} onChange={(v) => patch({ period: v })} />
                <Field label="Địa điểm" value={e.place} onChange={(v) => patch({ place: v })} />
                <Field label="Skills (in đậm)" value={e.skills} onChange={(v) => patch({ skills: v })} />
                <Lines label="Thành tựu / công việc" value={e.bullets} onChange={(v) => patch({ bullets: v })} />
              </>
            )}
          </ItemList>

          <ItemList
            title="Dự án"
            items={cv.projects}
            onChange={(v) => set("projects", v)}
            make={emptyProject}
            label={(p) => p.name}
          >
            {(p, patch) => (
              <>
                <Field label="Tên dự án" value={p.name} onChange={(v) => patch({ name: v })} />
                <Field label="Link" value={p.link} onChange={(v) => patch({ link: v })} />
                <Lines label="Mô tả" value={p.bullets} onChange={(v) => patch({ bullets: v })} />
                <Field label="Technologies (in đậm)" rows={3} value={p.technologies} onChange={(v) => patch({ technologies: v })} />
              </>
            )}
          </ItemList>

          <ItemList
            title="Kỹ năng"
            items={cv.skills}
            onChange={(v) => set("skills", v)}
            make={emptySkill}
            label={(s) => s.label}
          >
            {(s, patch) => (
              <>
                <Field label="Nhóm" value={s.label} onChange={(v) => patch({ label: v })} />
                <Field label="Nội dung" rows={3} value={s.value} onChange={(v) => patch({ value: v })} />
              </>
            )}
          </ItemList>

          <ItemList
            title="Học vấn"
            items={cv.education}
            onChange={(v) => set("education", v)}
            make={emptyEducation}
            label={(e) => e.degree}
          >
            {(e, patch) => (
              <>
                <Field label="Bằng cấp / khoá học" value={e.degree} onChange={(v) => patch({ degree: v })} />
                <Field label="Trường / trung tâm" value={e.school} onChange={(v) => patch({ school: v })} />
                <Field label="Thời gian" value={e.period} onChange={(v) => patch({ period: v })} />
                <Field label="Chuyên ngành (có thể để trống)" value={e.major} onChange={(v) => patch({ major: v })} />
              </>
            )}
          </ItemList>

          <ItemList
            title="Ngôn ngữ"
            items={cv.languages}
            onChange={(v) => set("languages", v)}
            make={emptyLanguage}
            label={(l) => l.name}
          >
            {(l, patch) => (
              <>
                <Field label="Ngôn ngữ" value={l.name} onChange={(v) => patch({ name: v })} />
                <Field label="Trình độ" value={l.level} onChange={(v) => patch({ level: v })} />
              </>
            )}
          </ItemList>
        </div>

        <div className="cvx-preview">
          <CvPreview cv={cv} />
        </div>
      </div>
    </div>
  );
}

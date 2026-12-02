import type { ReactNode } from "react";
import type { CvData } from "@/lib/cv-data";

// **chữ đậm** -> <strong>
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>))}
    </>
  );
}

// Dòng bắt đầu bằng "- " là gạch con của gạch cha ngay phía trên.
function groupBullets(lines: string[]) {
  const out: { text: string; kids: string[] }[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const isChild = /^-\s+/.test(line);
    const text = isChild ? line.replace(/^-\s+/, "") : line;
    if (isChild && out.length) out[out.length - 1].kids.push(text);
    else out.push({ text, kids: [] });
  }
  return out;
}

const safeHref = (url: string) => (/^https?:\/\//i.test(url.trim()) ? url.trim() : undefined);

/** Các <li> của danh sách gạch đầu dòng (kèm gạch con). */
function BulletItems({ lines }: { lines: string[] }) {
  return (
    <>
      {groupBullets(lines).map((b, i) => (
        <li key={i}>
          <Rich text={b.text} />
          {b.kids.length > 0 && (
            <ul>
              {b.kids.map((k, j) => (
                <li key={j}>
                  <Rich text={k} />
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="cv-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default function CvPreview({ cv }: { cv: CvData }) {
  const contact = [cv.location, cv.email, cv.phone].filter(Boolean).join(" • ");
  const links = cv.links.filter((l) => l.label || l.url);

  return (
    <article className="cv-sheet" id="cv-sheet">
      {/* thead/tfoot lặp lại ở mỗi trang in: tạo lề trên/dưới khi @page margin = 0 (để ẩn ngày giờ/URL của trình duyệt) */}
      <table className="cv-frame">
        <thead>
          <tr>
            <td>
              <div className="cv-gap" />
            </td>
          </tr>
        </thead>
        <tfoot>
          <tr>
            <td>
              <div className="cv-gap" />
            </td>
          </tr>
        </tfoot>
        <tbody>
          <tr>
            <td>
      <div className={`cv-head${cv.photo ? " has-photo" : ""}`}>
        {cv.photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="cv-photo" src={cv.photo} alt="" />
        )}
        <div className="cv-head-text">
      <h1>{cv.name}</h1>
      {contact && <p className="cv-contact">{contact}</p>}
      {links.length > 0 && (
        <p className="cv-contact">
          {links.map((l, i) => (
            <span key={i}>
              {i > 0 && " • "}
              {safeHref(l.url) ? <a href={safeHref(l.url)}>{l.label || l.url}</a> : l.label || l.url}
            </span>
          ))}
        </p>
      )}
        </div>
        {cv.photo && <div aria-hidden />}
      </div>
      {cv.summary && (
        <p className="cv-summary">
          <Rich text={cv.summary} />
        </p>
      )}

      {cv.experience.length > 0 && (
        <Section title="WORK EXPERIENCE">
          {cv.experience.map((e, i) => (
            <div className="cv-item" key={i}>
              <div className="cv-row">
                <strong>{e.title}</strong>
                <strong>{e.period}</strong>
              </div>
              <div className="cv-row">
                <strong>{e.company}</strong>
                <strong>{e.place}</strong>
              </div>
              <ul>
                {e.skills && (
                  <li>
                    Skills: <strong>{e.skills}</strong>
                  </li>
                )}
                <BulletItems lines={e.bullets} />
              </ul>
            </div>
          ))}
        </Section>
      )}

      {cv.projects.length > 0 && (
        <Section title="PROJECTS">
          {cv.projects.map((p, i) => (
            <div className="cv-item" key={i}>
              <div className="cv-row">
                <strong>{p.name}</strong>
              </div>
              <ul>
                {p.link && (
                  <li>
                    Link: {safeHref(p.link) ? <a href={safeHref(p.link)}>{p.link}</a> : p.link}
                  </li>
                )}
                <BulletItems lines={p.bullets} />
                {p.technologies && (
                  <li>
                    Technologies: <strong>{p.technologies}</strong>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </Section>
      )}

      {cv.skills.length > 0 && (
        <Section title="SKILLS">
          {cv.skills.map((s, i) => (
            <p className="cv-line" key={i}>
              <strong>{s.label}:</strong> {s.value}
            </p>
          ))}
        </Section>
      )}

      {cv.education.length > 0 && (
        <Section title="EDUCATION">
          {cv.education.map((e, i) => (
            <div className="cv-item" key={i}>
              <div className="cv-row">
                <strong>{e.degree}</strong>
                <strong>{e.period}</strong>
              </div>
              <div className="cv-line">{e.school}</div>
              {e.major && <div className="cv-line cv-indent">Major: {e.major}</div>}
            </div>
          ))}
        </Section>
      )}

      {cv.languages.length > 0 && (
        <Section title="LANGUAGES">
          {cv.languages.map((l, i) => (
            <p className="cv-line" key={i}>
              <strong>{l.name}</strong> {l.level && `(${l.level})`}
            </p>
          ))}
        </Section>
      )}
            </td>
          </tr>
        </tbody>
      </table>
    </article>
  );
}

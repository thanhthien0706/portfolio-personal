# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install
npm run dev     # dev server at http://localhost:3000
npm run build
npm run start   # serve the production build
npm run lint    # next lint
```

There is no test suite. Path alias `@/*` maps to the repo root (e.g. `@/data/portfolio`).

## Architecture

Single-page personal portfolio (Next.js 15 App Router, React 19, TypeScript, no CSS framework or UI libs). The README is written in Vietnamese; site content is bilingual (`vi` default, `en`).

- **All content lives in [data/portfolio.ts](data/portfolio.ts)**: it exports the types (`Lang`, `Job`, `Project`, `PersonalProject`, `Faq`, `PortfolioContent`) and a `content` object keyed by `Lang`. Any copy/data change (info, timeline, projects, articles, FAQ, UI labels) goes there, and both `vi` and `en` entries must be kept in sync.
- **Language handling**: [components/LanguageProvider.tsx](components/LanguageProvider.tsx) is a client context exposing `{ lang, setLang, t }`, where `t = content[lang]`. It persists the choice in localStorage (`ntt-lang`) and updates `<html lang>`. Components read content via `useLanguage()`, not by importing `content` directly.
- **Layout**: [app/page.tsx](app/page.tsx) is a two-column layout (sidebar + content sections). [components/Sidebar.tsx](components/Sidebar.tsx) handles nav/active-section highlighting, the theme toggle and CV download; [components/Projects.tsx](components/Projects.tsx) renders the project grid and detail modal; `Reveal` (scroll-in animation) and `FAQ` are small helpers.
- **Theming**: dark by default with a light mode remembered in localStorage; [app/layout.tsx](app/layout.tsx) includes an inline script to avoid a theme flash on load. [app/nocturne.css](app/nocturne.css) holds the Nocturne design-system tokens/classes (README says not to edit); light-theme token overrides, animations and responsive rules go in [app/globals.css](app/globals.css).
- **Static assets** in `public/`: the CV PDF (`CV-NguyenThanhThien.pdf`) and project images referenced from `data/portfolio.ts`. [app/icon.tsx](app/icon.tsx) generates the favicon.

## CV editor (`/cv-editor`)

Admin-only page, separate from the portfolio content above (it does not use `data/portfolio.ts` or `LanguageProvider`).

- **Auth**: single admin account from env (`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `AUTH_SECRET` in `.env.local`; see `.env.example`). [lib/auth.ts](lib/auth.ts) issues an HMAC-signed HttpOnly cookie (`cv_session`); the signing key includes the password, so changing it invalidates sessions. [app/cv-editor/page.tsx](app/cv-editor/page.tsx) renders `LoginForm` or `CvEditor` depending on `isAdmin()`, and `PUT /api/cv` re-checks auth server-side.
- **Data**: `CvData` type (includes `photo` as a data URL), sample content (from `data/CV-NguyenThanhThien.pdf`) and `sanitizeCv` live in [lib/cv-data.ts](lib/cv-data.ts). [lib/cv-store.ts](lib/cv-store.ts) keeps two copies: **draft** (Save button) and **published** (Publish button). Storage is Vercel Blob (private store) when `BLOB_STORE_ID` or `BLOB_READ_WRITE_TOKEN` is set (`cv/cv.json`, `cv/published.json`), otherwise files `data/cv.json` / `data/cv.published.json` (read-only filesystem on Vercel, so Blob is needed there). `data/cv.json` is committed with the real CV; do not delete or overwrite it in tests.
- **Publish → portfolio**: `POST /api/cv/publish` saves both copies and calls `revalidateTag`/`revalidatePath`. [app/layout.tsx](app/layout.tsx) reads the published CV via [lib/published-cv.ts](lib/published-cv.ts) (`unstable_cache`, tag `published-cv`) and passes it to `LanguageProvider`, which runs [lib/cv-sync.ts](lib/cv-sync.ts) `applyCv` over `content[lang]`, which overrides only the experience (`jobs`) and the CV link (`profile.cv`), for both languages; everything else stays from `data/portfolio.ts`. Nothing published → original `data/portfolio.ts` content and static PDF link. The CV button opens public page `/cv` ([app/cv/page.tsx](app/cv/page.tsx)), which auto-opens the print dialog with `?download=1`.
- **Dev gotcha**: never run `next build` while `next dev` is running (they share `.next` and the dev server breaks).
- **Editor/export**: [components/cv/CvEditor.tsx](components/cv/CvEditor.tsx) (form) + [components/cv/CvPreview.tsx](components/cv/CvPreview.tsx) (A4 sheet). PDF export is `window.print()`; print rules (hide editor, A4 page) are in [app/cv-editor/cv.css](app/cv-editor/cv.css). Text fields support `**bold**`; bullet lines starting with a dash and a space render as sub-bullets.

## Notes

- Per the README, the articles in `data/portfolio.ts` are placeholder drafts; titles/links still need real values.

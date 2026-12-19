# KOKO Math Studio — Phase 1 Implementation Plan

**Goal:** สร้างเว็บไซต์แนะนำและค้นหาสื่อคณิตศาสตร์ฟรีของ KOKO Math Studio ที่เจ้าของจัดการข้อมูลผ่าน Google Sheets ได้โดยไม่แก้ Source Code ของหน้าเว็บ

**Spec:** `KOKO_Math_Studio_Design_Specification_V1.0.md` (อนุมัติ 19 ธันวาคม 2026)

## Milestones
- **Task 1 — Foundation + catalog validation:** Vite + React + TypeScript, `src/catalog/schema.ts`, `src/catalog/fixtures.ts`, `tests/schema.test.ts`
- **Task 2 — Search, filters and semantic library logic:** `src/catalog/filter.ts`, `tests/filter.test.ts`
- **Task 3 — Studio website and connected navigation (fixture mode):** `src/styles/theme.css`, components, pages, `src/config/site.ts`, `tests/app.test.tsx`
- **Task 4 — Private Sheets CMS and public catalog adapter:** `cms/Code.gs`, `cms/catalog.gs`, `cms/README.md`, `tests/cms.test.ts`
- **Task 5 — Catalog loading, resilient refresh and source switching:** `src/catalog/loader.ts`, `src/catalog/useCatalog.ts`, `tests/loader.test.ts`
- **Task 6 — Verified media content, accessibility, release readiness:** `e2e/studio.spec.ts`, `playwright.config.ts`, `public/assets/`, `README.md`

# KOKO Math Studio

**Making Mathematics Tangible.**  
เว็บไซต์รวบรวมเกม สื่อทดลองเชิงโต้ตอบ และซอฟต์แวร์เพื่อการเรียนรู้คณิตศาสตร์ของ KOKO Math Studio เปิดใช้งานฟรี ไม่บังคับลงทะเบียน และไม่มีโฆษณาคั่น

---

## การพัฒนาและทดสอบบนเครื่อง (Localhost)

ต้องใช้ Node.js 22 LTS ขึ้นไป

```bash
npm install
npm run dev
```

คำสั่งอื่น ๆ ที่ใช้บ่อย:
- `npm run validate:projects` — ตรวจสอบความถูกต้องของ `src/data/projects.json` และสร้างไฟล์สาธารณะ `public/data/projects.json` (เฉพาะรายการที่ `status: "published"`)
- `npm test` — รันชุดทดสอบอัตโนมัติทั้งหมด (Vitest + React Testing Library)
- `npm run build` — ตรวจสอบ `projects.json`, ตรวจ TypeScript และสร้าง production bundle ใน `dist/`
- `npm run preview` — เปิดดู production build บนเครื่อง

---

## วิธีเพิ่ม แก้ไข และเผยแพร่ผลงาน (`src/data/projects.json`)

ข้อมูลผลงานทั้งหมดถูกจัดการในไฟล์เดียวคือ **`src/data/projects.json`**

### โครงสร้างข้อมูลแต่ละผลงาน
```json
{
  "id": "koko-example-game",
  "slug": "example-game",
  "title_th": "ชื่อผลงาน",
  "title_en": "Example Game",
  "type": "game",
  "topics": ["จำนวนและพีชคณิต", "อัตราส่วน"],
  "grade_min": 4,
  "grade_max": 6,
  "cover_url": "https://example.com/cover-16x9.webp",
  "cover_alt": "คำอธิบายภาพหน้าจอของสื่อ",
  "short_description": "คำอธิบายสั้นของสื่อ",
  "origin": "ที่มาหรือแนวคิดในการออกแบบสื่อ",
  "learning_benefits": [
    "ประโยชน์ทางการเรียนรู้ข้อที่ 1",
    "ประโยชน์ทางการเรียนรู้ข้อที่ 2"
  ],
  "classroom_use": "แนวทางการนำไปใช้ในห้องเรียนอย่างกระชับ",
  "play_url": "https://example.com/play/example-game",
  "status": "published",
  "featured": false,
  "display_order": 5,
  "updated_at": "2026-12-19T15:50:00.000Z"
}
```

### กฎสำคัญในการแก้ไข `src/data/projects.json`
- **`status`**:
  - `"published"` — แสดงบนเว็บไซต์สาธารณะ
  - `"draft"` — เก็บไว้ใน `src/data/projects.json` เท่านั้น **จะถูกตัดออกอัตโนมัติก่อน build และไม่ถูกเผยแพร่ขึ้นเว็บไซต์**
- **`type`**: ใช้ได้เฉพาะ `"game"`, `"lab"`, หรือ `"software"`
- **`slug`**: ตัวอักษรอังกฤษพิมพ์เล็ก ตัวเลข และขีดกลาง `-` เท่านั้น และห้ามซ้ำกันแม้กับรายการที่เป็น `draft`
- **`grade_min` / `grade_max`**: ใช้เลข `1`–`6` สำหรับ ป.1–ป.6 และ `7`–`12` สำหรับ ม.1–ม.6 (หากยังไม่ระบุให้ใส่ `null` ทั้งคู่)
- **`cover_url` / `play_url`**: ใส่เฉพาะลิงก์ `https://` หรือ `http://` ที่ใช้งานได้จริง หากยังไม่พร้อมให้เว้นเป็น `""` หน้าเว็บจะแสดงสถานะ `ยังไม่พร้อมเปิดใช้งาน` โดยไม่สร้างลิงก์ปลอม
- **ตรวจสอบก่อนเผยแพร่**: รัน `npm run validate:projects` ทุกครั้ง หากข้อมูลผิดรูปแบบหรือ `id`/`slug` ซ้ำ ระบบจะแจ้งเตือนและหยุด build ทันที

---

## วิธีเผยแพร่และอัปเดตเว็บไซต์บน GitHub Pages

โปรเจกต์นี้ตั้งค่า GitHub Actions (`.github/workflows/deploy.yml`) และ `HashRouter` ไว้พร้อมสำหรับ GitHub Pages แล้ว

### การตั้งค่าครั้งแรกบน GitHub
1. สร้าง Repository บน GitHub (เช่นชื่อ `koko-math-studio`)
2. ผูก remote และ push โค้ดขึ้นสาขา `main`:
   ```bash
   git remote add origin https://github.com/<username>/koko-math-studio.git
   git push -u origin main
   ```
3. ในหน้า GitHub Repository ไปที่ **Settings → Pages**
4. ตรงหัวข้อ **Build and deployment → Source** เลือก **`GitHub Actions`**

### การอัปเดตเว็บไซต์ครั้งถัดไป
1. แก้ไข `src/data/projects.json` (หรือเพิ่มภาพจริงใน `public/assets/`)
2. ทดสอบบนเครื่องด้วย `npm run validate:projects && npm test && npm run build`
3. Commit และ `git push origin main`
4. GitHub Actions จะรันการตรวจสอบข้อมูล, รัน automated tests, build และ deploy ขึ้น GitHub Pages อัตโนมัติ

### การตั้งค่า Base Path
- `vite.config.ts` จะกำหนด `base` ให้ตรงกับชื่อ GitHub Repository โดยอัตโนมัติใน GitHub Actions (ค่าเริ่มต้นเมื่อ build บนเครื่องคือ `/koko-math-studio/`)
- หากใช้งานร่วมกับ Custom Domain สามารถตั้งค่า `VITE_BASE_PATH=/` ได้

---

## โค้ด CMS เดิม (`cms/`)
โฟลเดอร์ `cms/` (`Code.gs`, `catalog.gs`, `README.md`) และชุดทดสอบ `tests/cms.test.ts` ยังคงถูกเก็บแยกไว้ตามเดิมโดยไม่ได้ลบออก จนกว่า Owner จะยืนยันว่าระบบ Static JSON บน GitHub Pages ทำงานครบถ้วนตามต้องการ

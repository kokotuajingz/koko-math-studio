import { normalizeRows, type Catalog } from './schema';

export const DEMO_GENERATED_AT = '2026-12-19T09:00:00.000Z';

/**
 * Development-only fixture rows matching the approved Design Specification V1.0.
 * - No fabricated play URLs or fake cover images.
 * - Grades only where confirmed in the spec (ANGLE SHOT: ป.4); others stay unspecified.
 * - PRIME SLIME is kept as draft and must never appear in the public catalog.
 */
export const DEMO_RAW_ROWS: ReadonlyArray<Record<string, unknown>> = [
  {
    id: 'koko-angle-shot',
    slug: 'angle-shot',
    title_th: 'ANGLE SHOT',
    title_en: 'Angle Shot',
    type: 'game',
    topics: 'การวัดและเรขาคณิต | การประมาณมุม',
    grade_min: '4',
    grade_max: '4',
    cover_url: '',
    cover_alt: '',
    short_description:
      'เกมฝึกการประมาณขนาดของมุมผ่านการเล็งและสังเกตทิศทาง เพื่อให้เห็นความหมายขององศาแบบจับต้องได้',
    origin:
      'พัฒนาขึ้นเพื่อให้นักเรียนได้ทดลองคาดคะเนและตรวจสอบขนาดของมุมด้วยสายตาก่อนวัดจริงด้วยโพรแทรกเตอร์',
    learning_benefits:
      'ฝึกประมาณขนาดมุมแหลม มุมฉาก และมุมป้านอย่างมีเหตุผล | เชื่อมโยงตัวเลของศากับทิศทางในพื้นที่จริง',
    classroom_use:
      'ใช้เป็นกิจกรรมนำเข้าสู่บทเรียนเรื่องมุม 5–10 นาที หรือให้นักเรียนทดลองเล่นเป็นคู่แล้วอภิปรายวิธีคาดคะเนขนาดมุม',
    play_url: '',
    status: 'published',
    featured: 'true',
    display_order: '1',
    updated_at: '2026-12-19T09:00:00.000Z',
  },
  {
    id: 'koko-set-factory',
    slug: 'set-factory',
    title_th: 'SET FACTORY',
    title_en: 'Set Factory',
    type: 'game',
    topics: 'จำนวนและพีชคณิต | เซต',
    grade_min: '',
    grade_max: '',
    cover_url: '',
    cover_alt: '',
    short_description:
      'เกมจัดกลุ่มและดำเนินการทางเซตที่เปลี่ยนสัญลักษณ์นามธรรมให้กลายเป็นการคัดแยกและประกอบเงื่อนไขที่มองเห็นได้',
    origin:
      'สร้างขึ้นเพื่อลดความสับสนเรื่องยูเนียน อินเตอร์เซกชัน และคอมพลีเมนต์ผ่านการลงมือจัดชุดข้อมูลจริง',
    learning_benefits:
      'ทำความเข้าใจความสัมพันธ์ของสมาชิกและการดำเนินการทางเซต | ฝึกตีความเงื่อนไขเชิงตรรกะอย่างเป็นระบบ',
    classroom_use:
      'ใช้ประกอบการทบทวนเรื่องการดำเนินการของเซต โดยให้ผู้เรียนอธิบายเหตุผลของเงื่อนไขที่ใช้คัดแยกแต่ละด่าน',
    play_url: '',
    status: 'published',
    featured: 'false',
    display_order: '2',
    updated_at: '2026-12-19T09:00:00.000Z',
  },
  {
    id: 'koko-ratio-potion',
    slug: 'ratio-potion',
    title_th: 'RATIO POTION',
    title_en: 'Ratio Potion',
    type: 'game',
    topics: 'จำนวนและพีชคณิต | อัตราส่วน',
    grade_min: '',
    grade_max: '',
    cover_url: '',
    cover_alt: '',
    short_description:
      'เกมผสมสัดส่วนที่ช่วยให้ผู้เรียนสังเกตความสัมพันธ์ของอัตราส่วนที่เท่ากันและการปรับปริมาณอย่างสมดุล',
    origin:
      'ออกแบบเพื่อให้แนวคิดเรื่องอัตราส่วนและสัดส่วนเชื่อมโยงกับการทดลองปรับส่วนผสมที่เห็นผลทันที',
    learning_benefits:
      'สร้างความเข้าใจเรื่องอัตราส่วนที่เท่ากันและการขยายหรือย่อสัดส่วน | ฝึกการให้เหตุผลเชิงสัดส่วนโดยไม่ท่องจำสูตรเพียงอย่างเดียว',
    classroom_use:
      'เหมาะสำหรับใช้ทดลองก่อนสรุปสมบัติของอัตราส่วนที่เท่ากัน ครูสามารถตั้งโจทย์เปรียบเทียบส่วนผสมสองสูตรให้ชั้นเรียนช่วยกันวิเคราะห์',
    play_url: '',
    status: 'published',
    featured: 'false',
    display_order: '3',
    updated_at: '2026-12-19T09:00:00.000Z',
  },
  {
    id: 'koko-geometry-lab',
    slug: 'geometry-lab',
    title_th: 'Geometry Lab',
    title_en: 'Geometry Lab',
    type: 'lab',
    topics: 'การวัดและเรขาคณิต | รูปเรขาคณิต',
    grade_min: '',
    grade_max: '',
    cover_url: '',
    cover_alt: '',
    short_description:
      'สื่อสำรวจเรขาคณิตเชิงโต้ตอบสำหรับทดลองปรับรูปทรง มุม และความสัมพันธ์ทางเรขาคณิตด้วยตนเอง',
    origin:
      'สร้างเป็นพื้นที่ทดลองดิจิทัลเพื่อให้ครูและนักเรียนขยับองค์ประกอบเรขาคณิตและสังเกตสมบัติที่คงตัวได้ทันที',
    learning_benefits:
      'สำรวจสมบัติของรูปเรขาคณิตผ่านการปรับเปลี่ยนค่าแบบเรียลไทม์ | สนับสนุนการตั้งข้อคาดการณ์และตรวจสอบด้วยภาพ',
    classroom_use:
      'ครูสามารถเปิดฉายบนจอหน้าชั้นเรียนเพื่อสาธิตการเปลี่ยนแปลงของรูปทรง หรือให้นักเรียนทดลองสำรวจบนแท็บเล็ตและคอมพิวเตอร์',
    play_url: '',
    status: 'published',
    featured: 'false',
    display_order: '4',
    updated_at: '2026-12-19T09:00:00.000Z',
  },
  {
    id: 'koko-prime-slime',
    slug: 'prime-slime',
    title_th: 'PRIME SLIME',
    title_en: 'Prime Slime',
    type: 'game',
    topics: 'จำนวนและพีชคณิต | จำนวนเฉพาะ',
    grade_min: '',
    grade_max: '',
    cover_url: '',
    cover_alt: '',
    short_description: 'แนวคิดเกมจำนวนเฉพาะที่อยู่ระหว่างการออกแบบและยังไม่พัฒนา',
    origin: 'แนวคิดเริ่มต้นในสมุดบันทึกของสตูดิโอ',
    learning_benefits: 'สำรวจการแยกตัวประกอบและจำนวนเฉพาะ',
    classroom_use: 'ยังไม่พร้อมใช้งาน (ฉบับร่าง)',
    play_url: '',
    status: 'draft',
    featured: 'false',
    display_order: '5',
    updated_at: '2026-12-19T09:00:00.000Z',
  },
];

export function createDemoCatalog(): Catalog {
  return normalizeRows(DEMO_RAW_ROWS, DEMO_GENERATED_AT).catalog;
}

import { describe, expect, it } from 'vitest';
import {
  normalizeRows,
  parsePublicCatalog,
  safeUrl,
} from '../src/catalog/schema';

const NOW = '2026-12-19T09:00:00.000Z';

const publishedRow = {
  id: 'proj-angle-shot',
  slug: 'angle-shot',
  title_th: 'ANGLE SHOT',
  title_en: 'Angle Shot',
  type: 'game',
  topics: 'การวัดและเรขาคณิต | มุม',
  grade_min: '4',
  grade_max: '4',
  cover_url: 'https://example.com/angle-shot.png',
  cover_alt: 'หน้าจอเกมประมาณมุม',
  short_description: 'ฝึกประมาณขนาดของมุมผ่านการเล็งและยิงเป้าหมาย',
  origin: 'ออกแบบเพื่อให้นักเรียนเห็นขนาดมุมจริงแทนการจำตัวเลข',
  learning_benefits: 'ฝึกการประมาณขนาดมุม | เชื่อมโยงมุมกับทิศทาง',
  classroom_use: 'ใช้เปิดนำเข้าสู่บทเรียนเรื่องมุม 5–10 นาที',
  play_url: 'https://example.com/play/angle-shot',
  status: 'published',
  featured: 'true',
  display_order: '1',
  updated_at: '2026-12-18T12:00:00Z',
  internal_notes: 'private note that must never leak',
};

const draftRow = {
  id: 'proj-prime-slime',
  slug: 'prime-slime',
  title_th: 'PRIME SLIME',
  type: 'game',
  topics: 'จำนวนและพีชคณิต',
  grade_min: '',
  grade_max: '',
  cover_url: '',
  short_description: 'แนวคิดเกมจำนวนเฉพาะที่ยังไม่พัฒนา',
  origin: 'แนวคิดเริ่มต้นของสตูดิโอ',
  learning_benefits: 'แยกตัวประกอบจำนวนเฉพาะ',
  classroom_use: 'ยังไม่พร้อมใช้งาน',
  play_url: '',
  status: 'draft',
  featured: 'false',
  display_order: '5',
  updated_at: '2026-12-18T12:00:00Z',
};

describe('safeUrl', () => {
  it('accepts valid http and https URLs without credentials', () => {
    expect(safeUrl('https://example.com/game')).toBe('https://example.com/game');
    expect(safeUrl('http://localhost:5173/demo')).toBe('http://localhost:5173/demo');
    expect(safeUrl('  https://math.koko.studio/play?id=1  ')).toBe(
      'https://math.koko.studio/play?id=1',
    );
  });

  it('rejects javascript, data, relative URLs, credentials, and blank values', () => {
    expect(safeUrl('javascript:alert(1)')).toBeNull();
    expect(safeUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(safeUrl('https://user:pass@example.com')).toBeNull();
    expect(safeUrl('https://user@example.com')).toBeNull();
    expect(safeUrl('/relative/path')).toBeNull();
    expect(safeUrl('ftp://example.com/file')).toBeNull();
    expect(safeUrl('')).toBeNull();
    expect(safeUrl(null)).toBeNull();
    expect(safeUrl(undefined)).toBeNull();
  });
});

describe('normalizeRows', () => {
  it('publishes valid published rows and excludes draft rows', () => {
    const result = normalizeRows([publishedRow, draftRow], NOW);
    expect(result.catalog.version).toBe(1);
    expect(result.catalog.generated_at).toBe(NOW);
    expect(result.catalog.projects.map((p) => p.slug)).toEqual(['angle-shot']);
    expect(result.rejected).toEqual([]);

    const project = result.catalog.projects[0];
    expect(project.topics).toEqual(['การวัดและเรขาคณิต', 'มุม']);
    expect(project.learning_benefits).toEqual([
      'ฝึกการประมาณขนาดมุม',
      'เชื่อมโยงมุมกับทิศทาง',
    ]);
    expect(project.grade_min).toBe(4);
    expect(project.grade_max).toBe(4);
    expect(project.featured).toBe(true);
    expect(project.display_order).toBe(1);
    expect('status' in project).toBe(false);
    expect('internal_notes' in project).toBe(false);
  });

  it('rejects all colliding rows when id or slug duplicates even across draft and published', () => {
    const dupId = normalizeRows(
      [publishedRow, { ...draftRow, id: publishedRow.id }],
      NOW,
    );
    expect(dupId.catalog.projects).toEqual([]);
    expect(dupId.rejected.length).toBeGreaterThan(0);

    const dupSlug = normalizeRows(
      [publishedRow, { ...draftRow, slug: '  ANGLE-SHOT ' }],
      NOW,
    );
    expect(dupSlug.catalog.projects).toEqual([]);
    expect(dupSlug.rejected.length).toBeGreaterThan(0);
  });

  it('rejects rows with invalid type, invalid slug, or missing required fields', () => {
    const badType = { ...publishedRow, id: 'p2', slug: 'bad-type', type: 'video' };
    const badSlug = { ...publishedRow, id: 'p3', slug: 'Bad Slug!' };
    const missingOrigin = { ...publishedRow, id: 'p4', slug: 'no-origin', origin: '   ' };
    const noBenefits = {
      ...publishedRow,
      id: 'p5',
      slug: 'no-benefits',
      learning_benefits: ' | ',
    };

    const result = normalizeRows(
      [badType, badSlug, missingOrigin, noBenefits],
      NOW,
    );
    expect(result.catalog.projects).toEqual([]);
    expect(result.rejected).toHaveLength(4);
  });

  it('normalizes blank, partial, out-of-range, or reversed grades to null/null', () => {
    const rows = [
      { ...publishedRow, id: 'g1', slug: 'blank-grade', grade_min: '', grade_max: '' },
      { ...publishedRow, id: 'g2', slug: 'one-missing', grade_min: '4', grade_max: '' },
      { ...publishedRow, id: 'g3', slug: 'out-of-range', grade_min: '0', grade_max: '13' },
      { ...publishedRow, id: 'g4', slug: 'reversed', grade_min: '8', grade_max: '5' },
    ];
    const result = normalizeRows(rows, NOW);
    expect(result.catalog.projects).toHaveLength(4);
    for (const p of result.catalog.projects) {
      expect(p.grade_min).toBeNull();
      expect(p.grade_max).toBeNull();
    }
  });

  it('sanitizes invalid optional URLs to null without rejecting the row', () => {
    const row = {
      ...publishedRow,
      id: 'u1',
      slug: 'unsafe-urls',
      cover_url: 'javascript:alert(1)',
      play_url: 'https://user:pass@example.com/game',
    };
    const result = normalizeRows([row], NOW);
    expect(result.catalog.projects).toHaveLength(1);
    expect(result.catalog.projects[0].cover_url).toBeNull();
    expect(result.catalog.projects[0].play_url).toBeNull();
  });

  it('sorts projects by display_order then slug and defaults display_order to 999', () => {
    const rows = [
      { ...publishedRow, id: 's1', slug: 'z-last', display_order: '' },
      { ...publishedRow, id: 's2', slug: 'b-second', display_order: '2' },
      { ...publishedRow, id: 's3', slug: 'a-second', display_order: '2' },
      { ...publishedRow, id: 's4', slug: 'first', display_order: '1' },
    ];
    const result = normalizeRows(rows, NOW);
    expect(result.catalog.projects.map((p) => p.slug)).toEqual([
      'first',
      'a-second',
      'b-second',
      'z-last',
    ]);
    expect(result.catalog.projects[3].display_order).toBe(999);
  });
});

describe('parsePublicCatalog', () => {
  it('reconstructs allowlisted fields only and strips extra fields', () => {
    const raw = {
      version: 1,
      generated_at: NOW,
      extra_root: 'secret',
      projects: [
        {
          id: 'proj-1',
          slug: 'angle-shot',
          title_th: 'ANGLE SHOT',
          type: 'game',
          topics: ['การวัดและเรขาคณิต'],
          grade_min: 4,
          grade_max: 4,
          cover_url: null,
          short_description: 'เกมประมาณมุม',
          origin: 'ที่มาของเกม',
          learning_benefits: ['ฝึกประมาณมุม'],
          classroom_use: 'ใช้เปิดบทเรียน',
          play_url: null,
          featured: true,
          display_order: 1,
          updated_at: null,
          secret_field: 'must-strip',
        },
      ],
    };

    const parsed = parsePublicCatalog(raw);
    expect(parsed.version).toBe(1);
    expect('extra_root' in parsed).toBe(false);
    expect(parsed.projects).toHaveLength(1);
    expect('secret_field' in parsed.projects[0]).toBe(false);
  });

  it('throws on invalid version, bad generated_at, malformed row, or duplicate slugs', () => {
    expect(() => parsePublicCatalog({ version: 2, generated_at: NOW, projects: [] })).toThrow();
    expect(() =>
      parsePublicCatalog({ version: 1, generated_at: 'not-a-date', projects: [] }),
    ).toThrow();
    expect(() =>
      parsePublicCatalog({
        version: 1,
        generated_at: NOW,
        projects: [{ id: 'bad' }],
      }),
    ).toThrow();

    const validEntry = normalizeRows([publishedRow], NOW).catalog.projects[0];
    expect(() =>
      parsePublicCatalog({
        version: 1,
        generated_at: NOW,
        projects: [validEntry, { ...validEntry, id: 'other-id' }],
      }),
    ).toThrow();
  });
});

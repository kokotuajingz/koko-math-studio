import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FILTER_QUERY,
  filterProjects,
  formatGrade,
  formatMediaType,
  getTopics,
} from '../src/catalog/filter';
import type { PublicProject } from '../src/catalog/schema';

const angle: PublicProject = {
  id: '1',
  slug: 'angle-shot',
  title_th: 'ANGLE SHOT',
  title_en: 'Angle Shot',
  type: 'game',
  topics: ['การวัดและเรขาคณิต', 'การประมาณมุม'],
  grade_min: 4,
  grade_max: 4,
  cover_url: null,
  short_description: 'เกมฝึกประมาณขนาดมุม ป.4',
  origin: 'ที่มา',
  learning_benefits: ['ฝึกประมาณมุม'],
  classroom_use: 'ใช้เปิดบทเรียน',
  play_url: null,
  featured: true,
  display_order: 1,
  updated_at: null,
};

const lab: PublicProject = {
  id: '2',
  slug: 'geometry-lab',
  title_th: 'Geometry Lab',
  title_en: 'Geometry Lab',
  type: 'lab',
  topics: ['การวัดและเรขาคณิต'],
  grade_min: 6,
  grade_max: 8,
  cover_url: null,
  short_description: 'สื่อสำรวจเรขาคณิตและรูปหลายเหลี่ยม',
  origin: 'ที่มา',
  learning_benefits: ['สำรวจสมบัติเรขาคณิต'],
  classroom_use: 'สาธิตหน้าชั้นเรียน',
  play_url: null,
  featured: false,
  display_order: 2,
  updated_at: null,
};

const ratio: PublicProject = {
  id: '3',
  slug: 'ratio-potion',
  title_th: 'RATIO POTION',
  type: 'game',
  topics: ['จำนวนและพีชคณิต', 'อัตราส่วน'],
  grade_min: null,
  grade_max: null,
  cover_url: null,
  short_description: 'เกมผสมสัดส่วนและอัตราส่วนที่เท่ากัน',
  origin: 'ที่มา',
  learning_benefits: ['เข้าใจอัตราส่วน'],
  classroom_use: 'ทดลองเป็นกลุ่ม',
  play_url: null,
  featured: false,
  display_order: 3,
  updated_at: null,
};

const software: PublicProject = {
  id: '4',
  slug: 'stat-board',
  title_th: 'ซอฟต์แวร์แผนภาพข้อมูล',
  type: 'software',
  topics: ['สถิติและความน่าจะเป็น'],
  grade_min: 7,
  grade_max: 9,
  cover_url: null,
  short_description: 'เครื่องมือสาธิตการกระจายข้อมูล',
  origin: 'ที่มา',
  learning_benefits: ['อ่านค่ากลางและแผนภาพ'],
  classroom_use: 'ฉายหน้าชั้นเรียน',
  play_url: null,
  featured: false,
  display_order: 4,
  updated_at: null,
};

const ALL = [angle, lab, ratio, software] as const;

describe('formatGrade', () => {
  it('formats unspecified, single grade, and cross-level ranges', () => {
    expect(formatGrade(null, null)).toBe('ไม่ระบุระดับชั้น');
    expect(formatGrade(4, 4)).toBe('ป.4');
    expect(formatGrade(6, 7)).toBe('ป.6–ม.1');
    expect(formatGrade(7, 9)).toBe('ม.1–ม.3');
    expect(formatGrade(12, 12)).toBe('ม.6');
  });
});

describe('formatMediaType', () => {
  it('returns Thai human-readable labels', () => {
    expect(formatMediaType('game')).toBe('เกม');
    expect(formatMediaType('lab')).toBe('สื่อทดลอง');
    expect(formatMediaType('software')).toBe('ซอฟต์แวร์');
  });
});

describe('getTopics', () => {
  it('extracts unique normalized topics without mutating input', () => {
    const topics = getTopics(ALL);
    expect(topics).toHaveLength(5);
    expect(topics).toContain('การวัดและเรขาคณิต');
    expect(topics).toContain('จำนวนและพีชคณิต');
    expect(topics).toContain('สถิติและความน่าจะเป็น');
  });
});

describe('filterProjects', () => {
  it('searches English and Thai case-insensitively with trimmed spaces and Unicode normalization', () => {
    expect(
      filterProjects([angle, lab], {
        q: '  ANGLE ',
        type: 'all',
        topic: 'all',
        grade: null,
      }),
    ).toEqual([angle]);

    expect(
      filterProjects(ALL, {
        q: '  อัตราส่วน  ',
        type: 'all',
        topic: 'all',
        grade: null,
      }),
    ).toEqual([ratio]);
  });

  it('combines type, topic, grade, and search with AND semantics', () => {
    const matched = filterProjects(ALL, {
      q: 'มุม',
      type: 'game',
      topic: 'การวัดและเรขาคณิต',
      grade: 4,
    });
    expect(matched).toEqual([angle]);

    const unmatched = filterProjects(ALL, {
      q: 'มุม',
      type: 'lab',
      topic: 'การวัดและเรขาคณิต',
      grade: 4,
    });
    expect(unmatched).toEqual([]);
  });

  it('includes grade range endpoints and excludes null grades only when grade filter is active', () => {
    expect(
      filterProjects(ALL, { ...DEFAULT_FILTER_QUERY, grade: 6 }).map((p) => p.slug),
    ).toEqual(['geometry-lab']);
    expect(
      filterProjects(ALL, { ...DEFAULT_FILTER_QUERY, grade: 8 }).map((p) => p.slug),
    ).toEqual(['geometry-lab', 'stat-board']);
    expect(filterProjects(ALL, DEFAULT_FILTER_QUERY).map((p) => p.slug)).toEqual([
      'angle-shot',
      'geometry-lab',
      'ratio-potion',
      'stat-board',
    ]);
  });

  it('does not mutate input array and preserves deterministic order', () => {
    const copy = [ratio, angle];
    const result = filterProjects(copy, DEFAULT_FILTER_QUERY);
    expect(copy.map((p) => p.slug)).toEqual(['ratio-potion', 'angle-shot']);
    expect(result.map((p) => p.slug)).toEqual(['angle-shot', 'ratio-potion']);
  });
});

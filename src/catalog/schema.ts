export type MediaType = 'game' | 'lab' | 'software';
export type ProjectStatus = 'draft' | 'published';
export type Grade = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface PublicProject {
  id: string;
  slug: string;
  title_th: string;
  title_en?: string;
  type: MediaType;
  topics: string[];
  grade_min: Grade | null;
  grade_max: Grade | null;
  cover_url: string | null;
  cover_alt?: string;
  short_description: string;
  origin: string;
  learning_benefits: string[];
  classroom_use: string;
  play_url: string | null;
  featured: boolean;
  display_order: number;
  updated_at: string | null;
}

export interface Catalog {
  version: 1;
  generated_at: string;
  projects: PublicProject[];
}

export interface ParseResult {
  catalog: Catalog;
  rejected: string[];
}

export interface FilterQuery {
  q: string;
  type: MediaType | 'all';
  topic: string | 'all';
  grade: Grade | null;
}

export type CatalogState =
  | { status: 'loading' }
  | { status: 'ready'; catalog: Catalog; stale: boolean }
  | { status: 'error'; message: string };

const VALID_TYPES: ReadonlySet<string> = new Set<MediaType>([
  'game',
  'lab',
  'software',
]);

const VALID_STATUSES: ReadonlySet<string> = new Set<ProjectStatus>([
  'draft',
  'published',
]);

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_REGEX =
  /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2}))?$/;

function readTrimmedString(value: unknown): string {
  if (typeof value === 'string') {
    return value.trim();
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value).trim();
  }
  return '';
}

function parsePipeList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => readTrimmedString(item))
      .filter((item) => item.length > 0);
  }
  if (typeof value === 'string') {
    return value
      .split('|')
      .map((segment) => segment.trim())
      .filter((segment) => segment.length > 0);
  }
  return [];
}

function parseGradeNumber(value: unknown): Grade | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const raw = typeof value === 'string' ? value.trim() : value;
  if (raw === '') {
    return null;
  }
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isInteger(num) || num < 1 || num > 12) {
    return null;
  }
  return num as Grade;
}

function parseGradeRange(
  minVal: unknown,
  maxVal: unknown,
): { grade_min: Grade | null; grade_max: Grade | null } {
  const minBlank =
    minVal === null ||
    minVal === undefined ||
    (typeof minVal === 'string' && minVal.trim() === '');
  const maxBlank =
    maxVal === null ||
    maxVal === undefined ||
    (typeof maxVal === 'string' && maxVal.trim() === '');

  if (minBlank || maxBlank) {
    return { grade_min: null, grade_max: null };
  }

  const min = parseGradeNumber(minVal);
  const max = parseGradeNumber(maxVal);

  if (min === null || max === null || min > max) {
    return { grade_min: null, grade_max: null };
  }

  return { grade_min: min, grade_max: max };
}

function parseIsoTimestamp(value: unknown): string | null {
  const str = readTrimmedString(value);
  if (!str || !ISO_DATE_REGEX.test(str)) {
    return null;
  }
  const parsed = Date.parse(str);
  if (!Number.isFinite(parsed)) {
    return null;
  }
  return str;
}

function parseBoolean(value: unknown): boolean {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === 'true' || normalized === '1' || normalized === 'yes';
  }
  if (typeof value === 'number') {
    return value === 1;
  }
  return false;
}

function parseDisplayOrder(value: unknown): number {
  if (value === null || value === undefined) {
    return 999;
  }
  if (typeof value === 'string' && value.trim() === '') {
    return 999;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return 999;
  }
  return num;
}

export function safeUrl(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (parsed.username !== '' || parsed.password !== '') {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

function sortProjects(projects: PublicProject[]): PublicProject[] {
  return [...projects].sort((a, b) => {
    if (a.display_order !== b.display_order) {
      return a.display_order - b.display_order;
    }
    return a.slug.localeCompare(b.slug);
  });
}

function buildPublicProject(
  row: Record<string, unknown>,
): { project: PublicProject } | { error: string } {
  const id = readTrimmedString(row.id);
  const slug = readTrimmedString(row.slug).toLowerCase();
  const titleTh = readTrimmedString(row.title_th);
  const titleEn = readTrimmedString(row.title_en);
  const type = readTrimmedString(row.type).toLowerCase();
  const topics = parsePipeList(row.topics);
  const { grade_min, grade_max } = parseGradeRange(row.grade_min, row.grade_max);
  const coverUrl = safeUrl(row.cover_url);
  const coverAlt = readTrimmedString(row.cover_alt);
  const shortDescription = readTrimmedString(row.short_description);
  const origin = readTrimmedString(row.origin);
  const learningBenefits = parsePipeList(row.learning_benefits);
  const classroomUse = readTrimmedString(row.classroom_use);
  const playUrl = safeUrl(row.play_url);
  const featured = parseBoolean(row.featured);
  const displayOrder = parseDisplayOrder(row.display_order);
  const updatedAt = parseIsoTimestamp(row.updated_at);

  if (!id) return { error: 'missing id' };
  if (!slug || !SLUG_REGEX.test(slug)) return { error: `invalid slug (${id})` };
  if (!titleTh) return { error: `missing title_th (${id})` };
  if (!VALID_TYPES.has(type)) return { error: `invalid type (${id})` };
  if (!shortDescription) return { error: `missing short_description (${id})` };
  if (!origin) return { error: `missing origin (${id})` };
  if (learningBenefits.length === 0) {
    return { error: `missing learning_benefits (${id})` };
  }
  if (!classroomUse) return { error: `missing classroom_use (${id})` };

  const project: PublicProject = {
    id,
    slug,
    title_th: titleTh,
    ...(titleEn ? { title_en: titleEn } : {}),
    type: type as MediaType,
    topics,
    grade_min,
    grade_max,
    cover_url: coverUrl,
    ...(coverAlt ? { cover_alt: coverAlt } : {}),
    short_description: shortDescription,
    origin,
    learning_benefits: learningBenefits,
    classroom_use: classroomUse,
    play_url: playUrl,
    featured,
    display_order: displayOrder,
    updated_at: updatedAt,
  };

  return { project };
}

export function normalizeRows(
  rows: ReadonlyArray<Record<string, unknown>>,
  generatedAt: string,
): ParseResult {
  const validGeneratedAt = parseIsoTimestamp(generatedAt);
  if (!validGeneratedAt) {
    throw new Error('generatedAt must be a valid ISO 8601 timestamp');
  }

  const idCounts = new Map<string, number>();
  const slugCounts = new Map<string, number>();

  for (const row of rows) {
    const id = readTrimmedString(row.id);
    const slug = readTrimmedString(row.slug).toLowerCase();
    if (id) {
      idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
    }
    if (slug) {
      slugCounts.set(slug, (slugCounts.get(slug) ?? 0) + 1);
    }
  }

  const projects: PublicProject[] = [];
  const rejected: string[] = [];

  rows.forEach((row, index) => {
    const rowLabel = `row[${index}]`;
    const id = readTrimmedString(row.id);
    const slug = readTrimmedString(row.slug).toLowerCase();
    const status = readTrimmedString(row.status).toLowerCase();

    if (id && (idCounts.get(id) ?? 0) > 1) {
      rejected.push(`${rowLabel}: duplicate id "${id}"`);
      return;
    }
    if (slug && (slugCounts.get(slug) ?? 0) > 1) {
      rejected.push(`${rowLabel}: duplicate slug "${slug}"`);
      return;
    }

    if (!VALID_STATUSES.has(status)) {
      rejected.push(`${rowLabel}: invalid status`);
      return;
    }

    if (status === 'draft') {
      return;
    }

    const built = buildPublicProject(row);
    if ('error' in built) {
      rejected.push(`${rowLabel}: ${built.error}`);
      return;
    }

    projects.push(built.project);
  });

  return {
    catalog: {
      version: 1,
      generated_at: validGeneratedAt,
      projects: sortProjects(projects),
    },
    rejected,
  };
}

export function parsePublicCatalog(input: unknown): Catalog {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Catalog must be an object');
  }

  const record = input as Record<string, unknown>;
  if (record.version !== 1) {
    throw new Error('Unsupported catalog version');
  }

  const generatedAt = parseIsoTimestamp(record.generated_at);
  if (!generatedAt) {
    throw new Error('Invalid generated_at timestamp');
  }

  if (!Array.isArray(record.projects)) {
    throw new Error('Catalog projects must be an array');
  }

  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  const projects: PublicProject[] = [];

  for (let i = 0; i < record.projects.length; i += 1) {
    const entry = record.projects[i];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new Error(`Invalid project entry at index ${i}`);
    }

    const entryRecord = entry as Record<string, unknown>;
    if (
      !Array.isArray(entryRecord.topics) ||
      !Array.isArray(entryRecord.learning_benefits)
    ) {
      throw new Error(`Invalid list fields at index ${i}`);
    }

    const built = buildPublicProject(entryRecord);
    if ('error' in built) {
      throw new Error(`Invalid project at index ${i}: ${built.error}`);
    }

    if (seenIds.has(built.project.id)) {
      throw new Error(`Duplicate public project id: ${built.project.id}`);
    }
    if (seenSlugs.has(built.project.slug)) {
      throw new Error(`Duplicate public project slug: ${built.project.slug}`);
    }

    seenIds.add(built.project.id);
    seenSlugs.add(built.project.slug);
    projects.push(built.project);
  }

  return {
    version: 1,
    generated_at: generatedAt,
    projects: sortProjects(projects),
  };
}

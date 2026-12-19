import type { FilterQuery, Grade, MediaType, PublicProject } from './schema';

export const DEFAULT_FILTER_QUERY: FilterQuery = {
  q: '',
  type: 'all',
  topic: 'all',
  grade: null,
};

export const ALL_GRADES: readonly Grade[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
] as const;

export const MEDIA_TYPE_LABELS: Readonly<Record<MediaType, string>> = {
  game: 'เกม',
  lab: 'สื่อทดลอง',
  software: 'ซอฟต์แวร์',
};

export const MEDIA_TYPE_EN_LABELS: Readonly<Record<MediaType, string>> = {
  game: 'Games',
  lab: 'Interactive Labs',
  software: 'Teaching Software',
};

export const CORE_TOPICS: readonly string[] = [
  'จำนวนและพีชคณิต',
  'การวัดและเรขาคณิต',
  'สถิติและความน่าจะเป็น',
] as const;

function normalizeText(value: string): string {
  return value.trim().normalize('NFC').toLowerCase();
}

export function formatMediaType(type: MediaType): string {
  return MEDIA_TYPE_LABELS[type];
}

export function formatGradeLabel(grade: Grade): string {
  if (grade <= 6) {
    return `ป.${grade}`;
  }
  return `ม.${grade - 6}`;
}

export function formatGrade(min: Grade | null, max: Grade | null): string {
  if (min === null || max === null) {
    return 'ไม่ระบุระดับชั้น';
  }
  if (min === max) {
    return formatGradeLabel(min);
  }
  return `${formatGradeLabel(min)}–${formatGradeLabel(max)}`;
}

export function getTopics(projects: readonly PublicProject[]): string[] {
  const seen = new Map<string, string>();
  for (const project of projects) {
    for (const rawTopic of project.topics) {
      const cleaned = rawTopic.trim().normalize('NFC');
      if (!cleaned) continue;
      const key = cleaned.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, cleaned);
      }
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b, 'th'));
}

function matchesSearch(project: PublicProject, normalizedQ: string): boolean {
  if (!normalizedQ) {
    return true;
  }
  const fields: string[] = [
    project.title_th,
    project.title_en ?? '',
    project.short_description,
    ...project.topics,
  ];
  return fields.some((field) => normalizeText(field).includes(normalizedQ));
}

function matchesTopic(project: PublicProject, normalizedTopic: string): boolean {
  return project.topics.some(
    (topic) => normalizeText(topic) === normalizedTopic,
  );
}

function matchesGrade(project: PublicProject, grade: Grade): boolean {
  if (project.grade_min === null || project.grade_max === null) {
    return false;
  }
  return project.grade_min <= grade && grade <= project.grade_max;
}

export function filterProjects(
  projects: readonly PublicProject[],
  query: FilterQuery,
): PublicProject[] {
  const normalizedQ = normalizeText(query.q);
  const normalizedTopic =
    query.topic === 'all' ? '' : normalizeText(query.topic);

  const filtered = projects.filter((project) => {
    if (query.type !== 'all' && project.type !== query.type) {
      return false;
    }
    if (normalizedTopic && !matchesTopic(project, normalizedTopic)) {
      return false;
    }
    if (query.grade !== null && !matchesGrade(project, query.grade)) {
      return false;
    }
    if (!matchesSearch(project, normalizedQ)) {
      return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    if (a.display_order !== b.display_order) {
      return a.display_order - b.display_order;
    }
    return a.slug.localeCompare(b.slug);
  });
}

export function parseFilterSearchParams(
  params: URLSearchParams,
  availableTopics?: readonly string[],
): FilterQuery {
  const q = params.get('q') ?? '';
  const rawType = (params.get('type') ?? '').trim().toLowerCase();
  const type: FilterQuery['type'] =
    rawType === 'game' || rawType === 'lab' || rawType === 'software'
      ? rawType
      : 'all';

  const rawTopic = (params.get('topic') ?? '').trim().normalize('NFC');
  let topic: string | 'all' = 'all';
  if (rawTopic && rawTopic.toLowerCase() !== 'all') {
    if (!availableTopics || availableTopics.length === 0) {
      topic = rawTopic;
    } else {
      const matched = availableTopics.find(
        (candidate) => normalizeText(candidate) === normalizeText(rawTopic),
      );
      topic = matched ?? 'all';
    }
  }

  const rawGrade = (params.get('grade') ?? '').trim();
  const parsedGrade = rawGrade ? Number(rawGrade) : NaN;
  const grade: Grade | null =
    Number.isInteger(parsedGrade) && parsedGrade >= 1 && parsedGrade <= 12
      ? (parsedGrade as Grade)
      : null;

  return { q, type, topic, grade };
}

export function buildFilterSearchParams(query: FilterQuery): URLSearchParams {
  const params = new URLSearchParams();
  const trimmedQ = query.q.trim();
  if (trimmedQ) {
    params.set('q', trimmedQ);
  }
  if (query.type !== 'all') {
    params.set('type', query.type);
  }
  if (query.topic !== 'all' && query.topic.trim()) {
    params.set('topic', query.topic.trim());
  }
  if (query.grade !== null) {
    params.set('grade', String(query.grade));
  }
  return params;
}

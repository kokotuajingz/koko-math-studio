#!/usr/bin/env node
/**
 * Build-time validator and public catalog generator for KOKO Math Studio.
 *
 * Reads:  src/data/projects.json (editable source containing published & draft)
 * Writes: public/data/projects.json (strictly published-only, allowlisted JSON)
 *
 * Fails with non-zero exit code if any row has invalid schema, duplicate id/slug,
 * or invalid JSON so broken data can never be published to GitHub Pages.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const SOURCE_PATH = path.join(ROOT, 'src', 'data', 'projects.json');
const OUTPUT_PATH = path.join(ROOT, 'public', 'data', 'projects.json');

const VALID_TYPES = new Set(['game', 'lab', 'software']);
const VALID_STATUSES = new Set(['draft', 'published']);
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_REGEX =
  /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2}))?$/;

function readTrimmedString(value) {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value).trim();
  }
  return '';
}

function parseList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => readTrimmedString(item)).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function parseGradeNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const raw = typeof value === 'string' ? value.trim() : value;
  if (raw === '') return null;
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isInteger(num) || num < 1 || num > 12) return null;
  return num;
}

function parseGradeRange(minVal, maxVal) {
  const minBlank =
    minVal === null ||
    minVal === undefined ||
    (typeof minVal === 'string' && minVal.trim() === '');
  const maxBlank =
    maxVal === null ||
    maxVal === undefined ||
    (typeof maxVal === 'string' && maxVal.trim() === '');

  if (minBlank && maxBlank) {
    return { grade_min: null, grade_max: null, error: null };
  }
  if (minBlank || maxBlank) {
    return {
      grade_min: null,
      grade_max: null,
      error: 'grade_min and grade_max must both be set or both be null',
    };
  }

  const min = parseGradeNumber(minVal);
  const max = parseGradeNumber(maxVal);
  if (min === null || max === null || min > max) {
    return {
      grade_min: null,
      grade_max: null,
      error: 'grade_min/grade_max must be integers 1..12 with grade_min <= grade_max',
    };
  }
  return { grade_min: min, grade_max: max, error: null };
}

function parseIsoTimestamp(value) {
  const str = readTrimmedString(value);
  if (!str) return null;
  if (!ISO_DATE_REGEX.test(str) || !Number.isFinite(Date.parse(str))) {
    return undefined;
  }
  return str;
}

function safeUrl(value) {
  if (value === null || value === undefined) return { url: null, invalid: false };
  if (typeof value !== 'string') return { url: null, invalid: true };
  const trimmed = value.trim();
  if (!trimmed) return { url: null, invalid: false };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { url: null, invalid: true };
    }
    if (parsed.username !== '' || parsed.password !== '') {
      return { url: null, invalid: true };
    }
    return { url: trimmed, invalid: false };
  } catch {
    return { url: null, invalid: true };
  }
}

export function buildValidatedPublicCatalog(sourceData) {
  if (!sourceData || typeof sourceData !== 'object' || Array.isArray(sourceData)) {
    throw new Error('projects.json root must be a JSON object');
  }
  if (!Array.isArray(sourceData.projects)) {
    throw new Error('projects.json must contain a "projects" array');
  }

  const generatedAt =
    parseIsoTimestamp(sourceData.generated_at) || new Date().toISOString();

  const errors = [];
  const idCounts = new Map();
  const slugCounts = new Map();

  for (const row of sourceData.projects) {
    if (!row || typeof row !== 'object' || Array.isArray(row)) continue;
    const id = readTrimmedString(row.id);
    const slug = readTrimmedString(row.slug).toLowerCase();
    if (id) idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
    if (slug) slugCounts.set(slug, (slugCounts.get(slug) ?? 0) + 1);
  }

  const publishedProjects = [];
  let draftCount = 0;

  sourceData.projects.forEach((row, index) => {
    const label = `projects[${index}]`;
    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      errors.push(`${label}: must be an object`);
      return;
    }

    const id = readTrimmedString(row.id);
    const slug = readTrimmedString(row.slug).toLowerCase();
    const status = readTrimmedString(row.status).toLowerCase();

    if (!id) errors.push(`${label}: missing required "id"`);
    if (!slug || !SLUG_REGEX.test(slug)) {
      errors.push(`${label}: invalid "slug" (lowercase ASCII letters, digits, hyphens only)`);
    }
    if (id && (idCounts.get(id) ?? 0) > 1) {
      errors.push(`${label}: duplicate id "${id}"`);
    }
    if (slug && (slugCounts.get(slug) ?? 0) > 1) {
      errors.push(`${label}: duplicate slug "${slug}"`);
    }
    if (!VALID_STATUSES.has(status)) {
      errors.push(`${label}: invalid status "${row.status}" (expected "draft" or "published")`);
      return;
    }

    if (status === 'draft') {
      draftCount += 1;
      return;
    }

    const titleTh = readTrimmedString(row.title_th);
    const titleEn = readTrimmedString(row.title_en);
    const type = readTrimmedString(row.type).toLowerCase();
    const topics = parseList(row.topics);
    const grades = parseGradeRange(row.grade_min, row.grade_max);
    const cover = safeUrl(row.cover_url);
    const coverAlt = readTrimmedString(row.cover_alt);
    const shortDescription = readTrimmedString(row.short_description);
    const origin = readTrimmedString(row.origin);
    const learningBenefits = parseList(row.learning_benefits);
    const classroomUse = readTrimmedString(row.classroom_use);
    const play = safeUrl(row.play_url);
    const featured = Boolean(row.featured === true || row.featured === 'true');
    const displayOrder =
      row.display_order === null ||
      row.display_order === undefined ||
      row.display_order === ''
        ? 999
        : Number(row.display_order);
    const updatedAt = parseIsoTimestamp(row.updated_at);

    if (!titleTh) errors.push(`${label} (${id}): missing "title_th"`);
    if (!VALID_TYPES.has(type)) {
      errors.push(`${label} (${id}): invalid "type" "${row.type}"`);
    }
    if (grades.error) errors.push(`${label} (${id}): ${grades.error}`);
    if (cover.invalid) {
      errors.push(`${label} (${id}): invalid "cover_url" (must be http/https without credentials)`);
    }
    if (play.invalid) {
      errors.push(`${label} (${id}): invalid "play_url" (must be http/https without credentials)`);
    }
    if (!shortDescription) errors.push(`${label} (${id}): missing "short_description"`);
    if (!origin) errors.push(`${label} (${id}): missing "origin"`);
    if (learningBenefits.length === 0) {
      errors.push(`${label} (${id}): requires at least 1 item in "learning_benefits"`);
    }
    if (!classroomUse) errors.push(`${label} (${id}): missing "classroom_use"`);
    if (!Number.isFinite(displayOrder)) {
      errors.push(`${label} (${id}): invalid "display_order"`);
    }
    if (updatedAt === undefined) {
      errors.push(`${label} (${id}): invalid ISO 8601 "updated_at"`);
    }

    publishedProjects.push({
      id,
      slug,
      title_th: titleTh,
      ...(titleEn ? { title_en: titleEn } : {}),
      type,
      topics,
      grade_min: grades.grade_min,
      grade_max: grades.grade_max,
      cover_url: cover.url,
      ...(coverAlt ? { cover_alt: coverAlt } : {}),
      short_description: shortDescription,
      origin,
      learning_benefits: learningBenefits,
      classroom_use: classroomUse,
      play_url: play.url,
      featured,
      display_order: displayOrder,
      updated_at: updatedAt ?? null,
    });
  });

  if (errors.length > 0) {
    throw new Error(`projects.json validation failed:\n- ${errors.join('\n- ')}`);
  }

  publishedProjects.sort((a, b) => {
    if (a.display_order !== b.display_order) {
      return a.display_order - b.display_order;
    }
    return a.slug.localeCompare(b.slug);
  });

  return {
    catalog: {
      version: 1,
      generated_at: generatedAt,
      projects: publishedProjects,
    },
    draftCount,
  };
}

function main() {
  const raw = fs.readFileSync(SOURCE_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  const { catalog, draftCount } = buildValidatedPublicCatalog(parsed);

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');

  console.log(
    `[validate:projects] OK — ${catalog.projects.length} published exported to public/data/projects.json (${draftCount} draft excluded).`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  try {
    main();
  } catch (error) {
    console.error(`[validate:projects] ERROR:\n${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}

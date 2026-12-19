/**
 * KOKO Math Studio — Pure Public Catalog Serializer (Google Apps Script)
 *
 * Parity contract with src/catalog/schema.ts.
 * Zero Google Apps Script service calls in this file so it can be unit-tested
 * directly in an isolated JS runtime.
 */

var VALID_MEDIA_TYPES = {
  game: true,
  lab: true,
  software: true,
};

var VALID_PROJECT_STATUSES = {
  draft: true,
  published: true,
};

var SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
var ISO_DATE_PATTERN =
  /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2}))?$/;
var SAFE_HTTP_URL_PATTERN =
  /^https?:\/\/([^/\s?#]+)(?:[/?#][^\s]*)?$/i;

function readTrimmedString(value) {
  if (typeof value === 'string') {
    return value.trim();
  }
  if (typeof value === 'number' && isFinite(value)) {
    return String(value).trim();
  }
  return '';
}

function parsePipeList(value) {
  var items = [];
  if (Array.isArray(value)) {
    for (var i = 0; i < value.length; i += 1) {
      var trimmedItem = readTrimmedString(value[i]);
      if (trimmedItem.length > 0) {
        items.push(trimmedItem);
      }
    }
    return items;
  }
  if (typeof value === 'string') {
    var segments = value.split('|');
    for (var j = 0; j < segments.length; j += 1) {
      var trimmedSegment = segments[j].trim();
      if (trimmedSegment.length > 0) {
        items.push(trimmedSegment);
      }
    }
  }
  return items;
}

function parseGradeNumber(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  var raw = typeof value === 'string' ? value.trim() : value;
  if (raw === '') {
    return null;
  }
  var num = typeof raw === 'number' ? raw : Number(raw);
  if (!isFinite(num) || Math.floor(num) !== num || num < 1 || num > 12) {
    return null;
  }
  return num;
}

function parseGradeRange(minVal, maxVal) {
  var minBlank =
    minVal === null ||
    minVal === undefined ||
    (typeof minVal === 'string' && minVal.trim() === '');
  var maxBlank =
    maxVal === null ||
    maxVal === undefined ||
    (typeof maxVal === 'string' && maxVal.trim() === '');

  if (minBlank || maxBlank) {
    return { grade_min: null, grade_max: null };
  }

  var min = parseGradeNumber(minVal);
  var max = parseGradeNumber(maxVal);

  if (min === null || max === null || min > max) {
    return { grade_min: null, grade_max: null };
  }

  return { grade_min: min, grade_max: max };
}

function parseIsoTimestamp(value) {
  if (value instanceof Date && isFinite(value.getTime())) {
    return value.toISOString();
  }
  if (
    value &&
    typeof value === 'object' &&
    typeof value.toISOString === 'function' &&
    typeof value.getTime === 'function' &&
    isFinite(value.getTime())
  ) {
    return value.toISOString();
  }
  var str = readTrimmedString(value);
  if (!str || !ISO_DATE_PATTERN.test(str)) {
    return null;
  }
  var parsed = Date.parse(str);
  if (!isFinite(parsed)) {
    return null;
  }
  return str;
}

function parseBooleanFlag(value) {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    var normalized = value.trim().toLowerCase();
    return normalized === 'true' || normalized === '1' || normalized === 'yes';
  }
  if (typeof value === 'number') {
    return value === 1;
  }
  return false;
}

function parseDisplayOrder(value) {
  if (value === null || value === undefined) {
    return 999;
  }
  if (typeof value === 'string' && value.trim() === '') {
    return 999;
  }
  var num = Number(value);
  if (!isFinite(num)) {
    return 999;
  }
  return num;
}

/**
 * Allows strictly http:// or https:// URLs without embedded credentials.
 */
function safeUrl(value) {
  if (typeof value !== 'string') {
    return null;
  }
  var trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  var match = SAFE_HTTP_URL_PATTERN.exec(trimmed);
  if (!match) {
    return null;
  }
  var authority = match[1];
  // Reject userinfo/credentials such as user:pass@host or user@host
  if (authority.indexOf('@') !== -1) {
    return null;
  }
  // Reject invalid host characters or empty host
  if (!authority || authority.indexOf('\\') !== -1) {
    return null;
  }
  return trimmed;
}

function sortPublicProjects(projects) {
  var copy = projects.slice();
  copy.sort(function (a, b) {
    if (a.display_order !== b.display_order) {
      return a.display_order - b.display_order;
    }
    if (a.slug < b.slug) return -1;
    if (a.slug > b.slug) return 1;
    return 0;
  });
  return copy;
}

function buildPublicProject(row) {
  var id = readTrimmedString(row.id);
  var slug = readTrimmedString(row.slug).toLowerCase();
  var titleTh = readTrimmedString(row.title_th);
  var titleEn = readTrimmedString(row.title_en);
  var type = readTrimmedString(row.type).toLowerCase();
  var topics = parsePipeList(row.topics);
  var grades = parseGradeRange(row.grade_min, row.grade_max);
  var coverUrl = safeUrl(row.cover_url);
  var coverAlt = readTrimmedString(row.cover_alt);
  var shortDescription = readTrimmedString(row.short_description);
  var origin = readTrimmedString(row.origin);
  var learningBenefits = parsePipeList(row.learning_benefits);
  var classroomUse = readTrimmedString(row.classroom_use);
  var playUrl = safeUrl(row.play_url);
  var featured = parseBooleanFlag(row.featured);
  var displayOrder = parseDisplayOrder(row.display_order);
  var updatedAt = parseIsoTimestamp(row.updated_at);

  if (!id) return { error: 'missing id' };
  if (!slug || !SLUG_PATTERN.test(slug)) {
    return { error: 'invalid slug (' + id + ')' };
  }
  if (!titleTh) return { error: 'missing title_th (' + id + ')' };
  if (!VALID_MEDIA_TYPES[type]) {
    return { error: 'invalid type (' + id + ')' };
  }
  if (!shortDescription) {
    return { error: 'missing short_description (' + id + ')' };
  }
  if (!origin) return { error: 'missing origin (' + id + ')' };
  if (learningBenefits.length === 0) {
    return { error: 'missing learning_benefits (' + id + ')' };
  }
  if (!classroomUse) return { error: 'missing classroom_use (' + id + ')' };

  var project = {
    id: id,
    slug: slug,
    title_th: titleTh,
  };

  if (titleEn) {
    project.title_en = titleEn;
  }

  project.type = type;
  project.topics = topics;
  project.grade_min = grades.grade_min;
  project.grade_max = grades.grade_max;
  project.cover_url = coverUrl;

  if (coverAlt) {
    project.cover_alt = coverAlt;
  }

  project.short_description = shortDescription;
  project.origin = origin;
  project.learning_benefits = learningBenefits;
  project.classroom_use = classroomUse;
  project.play_url = playUrl;
  project.featured = featured;
  project.display_order = displayOrder;
  project.updated_at = updatedAt;

  return { project: project };
}

/**
 * Converts a 2D Google Sheets value matrix into row objects.
 * Rejects empty sheets or duplicate header names.
 */
function mapSheetValuesToRows(values) {
  if (!Array.isArray(values) || values.length === 0) {
    return { error: 'EMPTY_SHEET' };
  }

  var rawHeaders = values[0];
  if (!Array.isArray(rawHeaders) || rawHeaders.length === 0) {
    return { error: 'MISSING_HEADERS' };
  }

  var headers = [];
  var seenHeaders = {};
  for (var c = 0; c < rawHeaders.length; c += 1) {
    var headerName = readTrimmedString(rawHeaders[c]).toLowerCase();
    if (headerName) {
      if (seenHeaders[headerName]) {
        return { error: 'DUPLICATE_HEADER' };
      }
      seenHeaders[headerName] = true;
    }
    headers.push(headerName);
  }

  var rows = [];
  for (var r = 1; r < values.length; r += 1) {
    var rawRow = values[r];
    if (!Array.isArray(rawRow)) {
      continue;
    }
    var hasAnyValue = false;
    var record = {};
    for (var col = 0; col < headers.length; col += 1) {
      var key = headers[col];
      if (!key) {
        continue;
      }
      var cellValue = col < rawRow.length ? rawRow[col] : '';
      if (
        cellValue !== '' &&
        cellValue !== null &&
        cellValue !== undefined
      ) {
        hasAnyValue = true;
      }
      record[key] = cellValue;
    }
    if (hasAnyValue) {
      rows.push(record);
    }
  }

  return { rows: rows };
}

/**
 * Normalizes raw Sheet rows into the public catalog contract.
 * Strips draft rows, private columns, status, and colliding id/slug rows.
 */
function serializePublicCatalog(rows, generatedAt) {
  var validGeneratedAt = parseIsoTimestamp(generatedAt);
  if (!validGeneratedAt) {
    throw new Error('generatedAt must be a valid ISO 8601 timestamp');
  }

  var idCounts = {};
  var slugCounts = {};

  for (var i = 0; i < rows.length; i += 1) {
    var r = rows[i] || {};
    var idKey = readTrimmedString(r.id);
    var slugKey = readTrimmedString(r.slug).toLowerCase();
    if (idKey) {
      idCounts[idKey] = (idCounts[idKey] || 0) + 1;
    }
    if (slugKey) {
      slugCounts[slugKey] = (slugCounts[slugKey] || 0) + 1;
    }
  }

  var projects = [];
  var rejected = [];

  for (var idx = 0; idx < rows.length; idx += 1) {
    var row = rows[idx] || {};
    var rowLabel = 'row[' + idx + ']';
    var id = readTrimmedString(row.id);
    var slug = readTrimmedString(row.slug).toLowerCase();
    var status = readTrimmedString(row.status).toLowerCase();

    if (id && idCounts[id] > 1) {
      rejected.push(rowLabel + ': duplicate id "' + id + '"');
      continue;
    }
    if (slug && slugCounts[slug] > 1) {
      rejected.push(rowLabel + ': duplicate slug "' + slug + '"');
      continue;
    }

    if (!VALID_PROJECT_STATUSES[status]) {
      rejected.push(rowLabel + ': invalid status');
      continue;
    }

    if (status === 'draft') {
      continue;
    }

    var built = buildPublicProject(row);
    if (built.error) {
      rejected.push(rowLabel + ': ' + built.error);
      continue;
    }

    projects.push(built.project);
  }

  return {
    catalog: {
      version: 1,
      generated_at: validGeneratedAt,
      projects: sortPublicProjects(projects),
    },
    rejected: rejected,
  };
}

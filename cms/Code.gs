/**
 * KOKO Math Studio — Read-only Google Sheets CMS Adapter (Apps Script)
 *
 * Security model:
 * - Source Google Sheet remains PRIVATE (Restricted to Owner).
 * - Sheet ID is stored ONLY in Apps Script Properties (SPREADSHEET_ID).
 * - Optional tab name stored in Script Properties (SHEET_NAME, default: "Projects").
 * - Strictly read-only: exposes only doGet() returning allowlisted published JSON.
 * - Never accepts caller-supplied sheet IDs, tab names, or ranges.
 * - Never exposes draft rows, rejected row details, credentials, or stack traces.
 */

var DEFAULT_SHEET_NAME = 'Projects';

function buildJsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function buildErrorResponse(code) {
  return buildJsonResponse({
    error: true,
    code: code,
  });
}

function readConfiguredCatalog() {
  var props = PropertiesService.getScriptProperties();
  var spreadsheetId = readTrimmedString(props.getProperty('SPREADSHEET_ID'));
  var sheetName =
    readTrimmedString(props.getProperty('SHEET_NAME')) || DEFAULT_SHEET_NAME;

  if (!spreadsheetId) {
    return { errorCode: 'CMS_NOT_CONFIGURED' };
  }

  var spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  var sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    return { errorCode: 'SHEET_NOT_FOUND' };
  }

  var values = sheet.getDataRange().getValues();
  var mapped = mapSheetValuesToRows(values);
  if (mapped.error) {
    return { errorCode: 'INVALID_SHEET_SCHEMA' };
  }

  var result = serializePublicCatalog(mapped.rows, new Date().toISOString());
  return {
    catalog: result.catalog,
    rejected: result.rejected,
  };
}

/**
 * Public read-only HTTP GET endpoint.
 * Ignores all query parameters (no caller-controlled sheet/range, no JSONP).
 */
function doGet() {
  try {
    var outcome = readConfiguredCatalog();
    if (outcome.errorCode) {
      return buildErrorResponse(outcome.errorCode);
    }
    return buildJsonResponse(outcome.catalog);
  } catch (_err) {
    return buildErrorResponse('CATALOG_READ_FAILED');
  }
}

/**
 * Owner-only diagnostic helper: run manually inside Apps Script Editor
 * to inspect published count and any rejected rows in Execution Logs.
 */
function validateSheetPreview() {
  var outcome = readConfiguredCatalog();
  if (outcome.errorCode) {
    Logger.log('Validation failed with code: ' + outcome.errorCode);
    return outcome;
  }
  Logger.log(
    'Published projects: ' +
      outcome.catalog.projects.length +
      ' | Rejected rows: ' +
      outcome.rejected.length,
  );
  if (outcome.rejected.length > 0) {
    Logger.log('Rejected details:\n' + outcome.rejected.join('\n'));
  }
  return {
    publishedCount: outcome.catalog.projects.length,
    rejectedCount: outcome.rejected.length,
    rejected: outcome.rejected,
  };
}

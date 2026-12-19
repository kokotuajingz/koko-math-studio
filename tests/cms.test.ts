import { describe, expect, it } from 'vitest';
import catalogSource from '../cms/catalog.gs?raw';
import codeSource from '../cms/Code.gs?raw';
import { normalizeRows, parsePublicCatalog } from '../src/catalog/schema';
import {
  CONTRACT_BASE_ROWS,
  CONTRACT_GENERATED_AT,
  CONTRACT_SHEET_HEADERS,
} from './contractFixtures';

interface CmsCatalogModule {
  safeUrl: (value: unknown) => string | null;
  mapSheetValuesToRows: (
    values: unknown[][],
  ) => { rows: Record<string, unknown>[] } | { error: string };
  serializePublicCatalog: (
    rows: ReadonlyArray<Record<string, unknown>>,
    generatedAt: string,
  ) => {
    catalog: {
      version: number;
      generated_at: string;
      projects: Record<string, unknown>[];
    };
    rejected: string[];
  };
}

function loadCmsCatalog(): CmsCatalogModule {
  const factory = new Function(
    `${catalogSource}\nreturn { safeUrl, mapSheetValuesToRows, serializePublicCatalog };`,
  );
  return factory() as CmsCatalogModule;
}

describe('Google Apps Script CMS serializer (cms/catalog.gs)', () => {
  it('produces byte-for-byte identical public catalog to TypeScript normalizeRows', () => {
    const cms = loadCmsCatalog();
    const tsResult = normalizeRows(CONTRACT_BASE_ROWS, CONTRACT_GENERATED_AT);
    const gsResult = cms.serializePublicCatalog(
      CONTRACT_BASE_ROWS,
      CONTRACT_GENERATED_AT,
    );

    expect(gsResult.catalog).toEqual(tsResult.catalog);
    expect(() => parsePublicCatalog(gsResult.catalog)).not.toThrow();
    expect(gsResult.catalog.projects.map((p) => p.slug)).toEqual([
      'angle-shot',
      'geometry-lab',
    ]);
  });

  it('supports adding a new published project and editing an existing project', () => {
    const cms = loadCmsCatalog();
    const addedRow = {
      id: 'koko-ratio-potion',
      slug: 'ratio-potion',
      title_th: 'RATIO POTION',
      title_en: 'Ratio Potion',
      type: 'game',
      topics: 'จำนวนและพีชคณิต | อัตราส่วน',
      grade_min: '6',
      grade_max: '7',
      cover_url: '',
      cover_alt: '',
      short_description: 'เกมผสมสัดส่วนและอัตราส่วนที่เท่ากัน',
      origin: 'ออกแบบเพื่อฝึกการให้เหตุผลเชิงสัดส่วน',
      learning_benefits: 'เข้าใจอัตราส่วนที่เท่ากัน',
      classroom_use: 'ใช้ทดลองเป็นคู่ในชั้นเรียน',
      play_url: '',
      status: 'published',
      featured: 'false',
      display_order: '2',
      updated_at: '2026-12-19T10:00:00.000Z',
    };

    const editedBase = CONTRACT_BASE_ROWS.map((row) =>
      row.id === 'koko-angle-shot'
        ? { ...row, short_description: 'คำอธิบายใหม่ที่แก้ไขจาก Google Sheets' }
        : row,
    );

    const result = cms.serializePublicCatalog(
      [...editedBase, addedRow],
      CONTRACT_GENERATED_AT,
    );

    expect(result.catalog.projects.map((p) => p.slug)).toEqual([
      'angle-shot',
      'ratio-potion',
      'geometry-lab',
    ]);
    expect(result.catalog.projects[0].short_description).toBe(
      'คำอธิบายใหม่ที่แก้ไขจาก Google Sheets',
    );
    expect(result.catalog.projects[1].grade_min).toBe(6);
    expect(result.catalog.projects[1].grade_max).toBe(7);
  });

  it('excludes draft rows and rejects colliding id/slug even across draft and published', () => {
    const cms = loadCmsCatalog();
    const collidingSlug = [
      CONTRACT_BASE_ROWS[0],
      { ...CONTRACT_BASE_ROWS[2], slug: '  ANGLE-SHOT ' },
    ];
    const slugResult = cms.serializePublicCatalog(
      collidingSlug,
      CONTRACT_GENERATED_AT,
    );
    expect(slugResult.catalog.projects).toEqual([]);
    expect(slugResult.rejected.length).toBeGreaterThan(0);

    const collidingId = [
      CONTRACT_BASE_ROWS[0],
      { ...CONTRACT_BASE_ROWS[2], id: CONTRACT_BASE_ROWS[0].id },
    ];
    const idResult = cms.serializePublicCatalog(
      collidingId,
      CONTRACT_GENERATED_AT,
    );
    expect(idResult.catalog.projects).toEqual([]);
    expect(idResult.rejected.length).toBeGreaterThan(0);
  });

  it('strips private columns and status, and sanitizes unsafe URLs', () => {
    const cms = loadCmsCatalog();
    const result = cms.serializePublicCatalog(
      CONTRACT_BASE_ROWS,
      CONTRACT_GENERATED_AT,
    );

    for (const project of result.catalog.projects) {
      expect('status' in project).toBe(false);
      expect('owner_private_note' in project).toBe(false);
      expect('internal_email' in project).toBe(false);
    }

    const lab = result.catalog.projects.find((p) => p.slug === 'geometry-lab');
    expect(lab?.cover_url).toBeNull();
    expect(lab?.play_url).toBeNull();
    expect(cms.safeUrl('javascript:alert(1)')).toBeNull();
    expect(cms.safeUrl('data:text/html,hi')).toBeNull();
    expect(cms.safeUrl('https://user:pass@example.com')).toBeNull();
    expect(cms.safeUrl('https://play.kokomath.studio/game?id=1')).toBe(
      'https://play.kokomath.studio/game?id=1',
    );
  });

  it('rejects malformed rows and invalid grades safely without crashing', () => {
    const cms = loadCmsCatalog();
    const malformed = [
      { ...CONTRACT_BASE_ROWS[0], id: 'bad-type', slug: 'bad-type', type: 'pdf' },
      {
        ...CONTRACT_BASE_ROWS[0],
        id: 'missing-origin',
        slug: 'missing-origin',
        origin: '   ',
      },
      {
        ...CONTRACT_BASE_ROWS[0],
        id: 'bad-grade',
        slug: 'bad-grade',
        grade_min: '9',
        grade_max: '4',
      },
    ];

    const result = cms.serializePublicCatalog(malformed, CONTRACT_GENERATED_AT);
    expect(result.catalog.projects.map((p) => p.slug)).toEqual(['bad-grade']);
    expect(result.catalog.projects[0].grade_min).toBeNull();
    expect(result.catalog.projects[0].grade_max).toBeNull();
    expect(result.rejected).toHaveLength(2);
  });

  it('maps 2D Google Sheets values to row objects and detects duplicate headers', () => {
    const cms = loadCmsCatalog();
    const matrix: unknown[][] = [
      [...CONTRACT_SHEET_HEADERS],
      [
        'koko-1',
        'set-factory',
        'SET FACTORY',
        'Set Factory',
        'game',
        'จำนวนและพีชคณิต | เซต',
        '',
        '',
        '',
        '',
        'เกมจัดกลุ่มเซต',
        'ที่มาของเกม',
        'เข้าใจยูเนียน | เข้าใจอินเตอร์เซกชัน',
        'ใช้ทบทวนในชั้นเรียน',
        '',
        'published',
        false,
        2,
        new Date('2026-12-19T08:00:00.000Z'),
      ],
    ];

    const mapped = cms.mapSheetValuesToRows(matrix);
    expect('rows' in mapped).toBe(true);
    if ('rows' in mapped) {
      const serialized = cms.serializePublicCatalog(
        mapped.rows,
        CONTRACT_GENERATED_AT,
      );
      expect(serialized.catalog.projects).toHaveLength(1);
      expect(serialized.catalog.projects[0].slug).toBe('set-factory');
      expect(serialized.catalog.projects[0].updated_at).toBe(
        '2026-12-19T08:00:00.000Z',
      );
    }

    const dupHeader = cms.mapSheetValuesToRows([
      ['id', 'slug', 'slug'],
      ['1', 'a', 'b'],
    ]);
    expect('error' in dupHeader).toBe(true);
  });
});

interface MockAdapterOptions {
  spreadsheetId?: string | null;
  sheetName?: string | null;
  values?: unknown[][] | null;
  throwOnOpen?: boolean;
}

function loadCmsAdapter(options: MockAdapterOptions) {
  const PropertiesService = {
    getScriptProperties: () => ({
      getProperty: (key: string) => {
        if (key === 'SPREADSHEET_ID') return options.spreadsheetId ?? null;
        if (key === 'SHEET_NAME') return options.sheetName ?? null;
        return null;
      },
    }),
  };

  const SpreadsheetApp = {
    openById: () => {
      if (options.throwOnOpen) {
        throw new Error('Sensitive internal sheet ID: secret-12345');
      }
      return {
        getSheetByName: () => {
          if (options.values === null) {
            return null;
          }
          return {
            getDataRange: () => ({
              getValues: () => options.values ?? [],
            }),
          };
        },
      };
    },
  };

  const ContentService = {
    MimeType: { JSON: 'application/json' },
    createTextOutput: (content: string) => ({
      _content: content,
      _mimeType: '',
      setMimeType(mime: string) {
        this._mimeType = mime;
        return this;
      },
    }),
  };

  const Logger = {
    log: () => {},
  };

  const factory = new Function(
    'PropertiesService',
    'SpreadsheetApp',
    'ContentService',
    'Logger',
    `${catalogSource}\n${codeSource}\nreturn { doGet, doPost: typeof doPost === 'undefined' ? undefined : doPost };`,
  );

  return factory(
    PropertiesService,
    SpreadsheetApp,
    ContentService,
    Logger,
  ) as {
    doGet: () => { _content: string; _mimeType: string };
    doPost?: unknown;
  };
}

describe('Google Apps Script Web App adapter (cms/Code.gs)', () => {
  it('is strictly read-only (exposes doGet and no doPost)', () => {
    const adapter = loadCmsAdapter({ spreadsheetId: 'sheet-1', values: [] });
    expect(typeof adapter.doGet).toBe('function');
    expect(adapter.doPost).toBeUndefined();
  });

  it('returns valid public JSON catalog on success and hides drafts', () => {
    const matrix: unknown[][] = [
      [...CONTRACT_SHEET_HEADERS],
      CONTRACT_SHEET_HEADERS.map((h) => CONTRACT_BASE_ROWS[0][h] ?? ''),
      CONTRACT_SHEET_HEADERS.map((h) => CONTRACT_BASE_ROWS[2][h] ?? ''),
    ];
    const adapter = loadCmsAdapter({
      spreadsheetId: 'private-sheet-id',
      values: matrix,
    });

    const response = adapter.doGet();
    expect(response._mimeType).toBe('application/json');
    const payload = JSON.parse(response._content);
    const validated = parsePublicCatalog(payload);
    expect(validated.projects.map((p) => p.slug)).toEqual(['angle-shot']);
    expect(response._content).not.toContain('prime-slime');
    expect(response._content).not.toContain('private-sheet-id');
  });

  it('returns generic non-catalog error JSON on config/read errors without leaking secrets', () => {
    const missingConfig = loadCmsAdapter({ spreadsheetId: null, values: [] });
    expect(JSON.parse(missingConfig.doGet()._content)).toEqual({
      error: true,
      code: 'CMS_NOT_CONFIGURED',
    });

    const missingSheet = loadCmsAdapter({
      spreadsheetId: 'secret-sheet-id',
      values: null,
    });
    expect(JSON.parse(missingSheet.doGet()._content)).toEqual({
      error: true,
      code: 'SHEET_NOT_FOUND',
    });

    const thrown = loadCmsAdapter({
      spreadsheetId: 'secret-sheet-id',
      throwOnOpen: true,
    });
    const thrownText = thrown.doGet()._content;
    expect(JSON.parse(thrownText)).toEqual({
      error: true,
      code: 'CATALOG_READ_FAILED',
    });
    expect(thrownText).not.toContain('secret-12345');
  });
});

import { describe, expect, it, vi } from 'vitest';
import projectsSource from '../src/data/projects.json';
import { normalizeRows, parsePublicCatalog } from '../src/catalog/schema';
import {
  fetchStaticCatalog,
  resolveStaticCatalogUrl,
} from '../src/catalog/staticLoader';

describe('Static projects.json data source', () => {
  it('validates src/data/projects.json, keeps only published rows, and excludes drafts', () => {
    const result = normalizeRows(
      projectsSource.projects,
      projectsSource.generated_at,
    );

    expect(result.rejected).toEqual([]);
    expect(() => parsePublicCatalog(result.catalog)).not.toThrow();

    const slugs = result.catalog.projects.map((p) => p.slug);
    expect(slugs).toEqual([
      'angle-shot',
      'set-factory',
      'ratio-potion',
      'geometry-lab',
    ]);
    expect(slugs).not.toContain('prime-slime');
    expect(result.catalog.projects[0].play_url).toBe(
      'https://kokotuajingz.github.io/angle-shot/',
    );
  });

  it('resolves catalog URL cleanly for root dev and GitHub Pages subpath', () => {
    expect(resolveStaticCatalogUrl('/')).toBe('/data/projects.json');
    expect(resolveStaticCatalogUrl('/koko-math-studio/')).toBe(
      '/koko-math-studio/data/projects.json',
    );
    expect(resolveStaticCatalogUrl('/koko-math-studio')).toBe(
      '/koko-math-studio/data/projects.json',
    );
  });

  it('loads valid static catalog JSON and handles network or schema errors safely', async () => {
    const validCatalog = normalizeRows(
      projectsSource.projects,
      projectsSource.generated_at,
    ).catalog;

    const okFetcher = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => validCatalog,
    }) as unknown as typeof fetch;

    const ready = await fetchStaticCatalog('/koko-math-studio/data/projects.json', okFetcher);
    expect(ready.status).toBe('ready');
    if (ready.status === 'ready') {
      expect(ready.catalog.projects).toHaveLength(4);
      expect(ready.stale).toBe(false);
    }

    const notFoundFetcher = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
    }) as unknown as typeof fetch;
    const httpErr = await fetchStaticCatalog('/data/projects.json', notFoundFetcher);
    expect(httpErr.status).toBe('error');

    const badPayloadFetcher = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ version: 99, projects: [] }),
    }) as unknown as typeof fetch;
    const schemaErr = await fetchStaticCatalog('/data/projects.json', badPayloadFetcher);
    expect(schemaErr.status).toBe('error');
  });
});

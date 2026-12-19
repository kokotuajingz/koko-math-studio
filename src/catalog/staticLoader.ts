import { useCallback, useEffect, useState } from 'react';
import { parsePublicCatalog, type CatalogState } from './schema';

export function resolveStaticCatalogUrl(baseUrl: string): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}data/projects.json`;
}

export async function fetchStaticCatalog(
  url: string,
  fetcher: typeof fetch = fetch,
): Promise<CatalogState> {
  try {
    const response = await fetcher(url, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return {
        status: 'error',
        message: `ไม่สามารถโหลดข้อมูลคลังสื่อได้ (HTTP ${response.status})`,
      };
    }
    const raw: unknown = await response.json();
    const catalog = parsePublicCatalog(raw);
    return { status: 'ready', catalog, stale: false };
  } catch {
    return {
      status: 'error',
      message: 'ไม่สามารถโหลดหรืออ่านข้อมูลคลังสื่อได้ กรุณาลองใหม่อีกครั้ง',
    };
  }
}

export function useStaticCatalog(url: string): {
  state: CatalogState;
  retry: () => void;
} {
  const [state, setState] = useState<CatalogState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchStaticCatalog(url).then((nextState) => {
      if (active) {
        setState(nextState);
      }
    });
    return () => {
      active = false;
    };
  }, [url, attempt]);

  return { state, retry };
}

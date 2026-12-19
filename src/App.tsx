import { useEffect, type JSX } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { createDemoCatalog } from './catalog/fixtures';
import type { CatalogState } from './catalog/schema';
import { CatalogStateView } from './components/CatalogState';
import { Shell } from './components/Shell';
import { SITE_CONFIG } from './config/site';
import { AboutPage } from './pages/About';
import { HomePage } from './pages/Home';
import { LibraryPage } from './pages/Library';
import { NotFoundPage } from './pages/NotFound';
import { ProjectDetailPage } from './pages/ProjectDetail';
import { TeachersPage } from './pages/Teachers';

export interface StudioAppProps {
  catalogState: CatalogState;
  retry: () => void;
  supportUrl: string | null;
  demo: boolean;
}

function DocumentTitleSync() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname === '/' || pathname === '') {
      document.title = 'KOKO Math Studio — Making Mathematics Tangible.';
    } else if (pathname.startsWith('/library')) {
      document.title = 'คลังสื่อ (Library) — KOKO Math Studio';
    } else if (pathname.startsWith('/teachers')) {
      document.title = 'สำหรับครู (For Teachers) — KOKO Math Studio';
    } else if (pathname.startsWith('/about')) {
      document.title = 'เกี่ยวกับสตูดิโอ — KOKO Math Studio';
    } else if (pathname.startsWith('/project/')) {
      document.title = 'รายละเอียดสื่อ — KOKO Math Studio';
    } else {
      document.title = 'ไม่พบหน้าที่ต้องการ — KOKO Math Studio';
    }
  }, [pathname]);

  return null;
}

export function StudioApp({
  catalogState,
  retry,
  supportUrl,
  demo,
}: StudioAppProps): JSX.Element {
  const renderCatalogRoute = (
    renderReady: (
      catalog: Extract<CatalogState, { status: 'ready' }>['catalog'],
      stale: boolean,
    ) => JSX.Element,
  ) => {
    if (catalogState.status !== 'ready') {
      return <CatalogStateView state={catalogState} onRetry={retry} />;
    }
    return renderReady(catalogState.catalog, catalogState.stale);
  };

  return (
    <Shell supportUrl={supportUrl} demo={demo}>
      <DocumentTitleSync />
      <Routes>
        <Route
          path="/"
          element={renderCatalogRoute((catalog, stale) => (
            <HomePage catalog={catalog} stale={stale} onRetry={retry} />
          ))}
        />
        <Route
          path="/library"
          element={renderCatalogRoute((catalog, stale) => (
            <LibraryPage catalog={catalog} stale={stale} onRetry={retry} />
          ))}
        />
        <Route
          path="/project/:slug"
          element={renderCatalogRoute((catalog, stale) => (
            <ProjectDetailPage
              catalog={catalog}
              stale={stale}
              onRetry={retry}
            />
          ))}
        />
        <Route path="/teachers" element={<TeachersPage />} />
        <Route path="/about" element={<AboutPage supportUrl={supportUrl} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Shell>
  );
}

const DEMO_CATALOG_STATE: CatalogState = {
  status: 'ready',
  catalog: createDemoCatalog(),
  stale: false,
};

export default function App() {
  return (
    <HashRouter>
      <StudioApp
        catalogState={DEMO_CATALOG_STATE}
        retry={() => {}}
        supportUrl={SITE_CONFIG.supportUrl}
        demo={SITE_CONFIG.demoMode}
      />
    </HashRouter>
  );
}

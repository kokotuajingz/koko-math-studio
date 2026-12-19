import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  buildFilterSearchParams,
  DEFAULT_FILTER_QUERY,
  filterProjects,
  getTopics,
  parseFilterSearchParams,
} from '../catalog/filter';
import type { Catalog, FilterQuery } from '../catalog/schema';
import { StaleCatalogBanner } from '../components/CatalogState';
import { Filters } from '../components/Filters';
import { ProjectCard } from '../components/ProjectCard';

interface LibraryPageProps {
  catalog: Catalog;
  stale: boolean;
  onRetry: () => void;
}

export function LibraryPage({ catalog, stale, onRetry }: LibraryPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const topics = useMemo(() => getTopics(catalog.projects), [catalog.projects]);

  const query = useMemo(
    () => parseFilterSearchParams(searchParams, topics),
    [searchParams, topics],
  );

  const filtered = useMemo(
    () => filterProjects(catalog.projects, query),
    [catalog.projects, query],
  );

  const updateQuery = (next: FilterQuery) => {
    const nextParams = buildFilterSearchParams(next);
    setSearchParams(nextParams, { replace: true });
  };

  const clearFilters = () => {
    setSearchParams(buildFilterSearchParams(DEFAULT_FILTER_QUERY), {
      replace: true,
    });
  };

  return (
    <div className="container" style={{ paddingBottom: '3.5rem' }}>
      <header className="page-header">
        <h1 className="page-header__title">คลังสื่อคณิตศาสตร์ (Library)</h1>
        <p className="page-header__desc">
          ค้นหาเกม สื่อทดลอง และซอฟต์แวร์ช่วยสอนตามประเภท เนื้อหาคณิตศาสตร์ และระดับชั้น
        </p>
      </header>

      {stale && (
        <StaleCatalogBanner
          generatedAt={catalog.generated_at}
          onRetry={onRetry}
        />
      )}

      <Filters
        query={query}
        topics={topics}
        totalCount={catalog.projects.length}
        filteredCount={filtered.length}
        onChange={updateQuery}
        onClear={clearFilters}
      />

      {filtered.length === 0 ? (
        <div className="state-panel" role="status">
          <h2 className="state-panel__title">ไม่พบสื่อที่ตรงกับเงื่อนไขที่เลือก</h2>
          <p className="state-panel__text">
            ลองเปลี่ยนคำค้นหา ปรับระดับชั้น หรือกดล้างตัวกรองเพื่อดูสื่อทั้งหมดในคลัง
          </p>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={clearFilters}
          >
            ล้างตัวกรอง
          </button>
        </div>
      ) : (
        <div className="project-grid">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}

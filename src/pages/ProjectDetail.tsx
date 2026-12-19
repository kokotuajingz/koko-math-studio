import { Link, useParams } from 'react-router-dom';
import { formatGrade, formatMediaType } from '../catalog/filter';
import type { Catalog } from '../catalog/schema';
import { StaleCatalogBanner } from '../components/CatalogState';
import { ArrowLeftIcon, ExternalLinkIcon } from '../components/Icons';
import { ProjectCover } from '../components/ProjectCard';
import { NotFoundPage } from './NotFound';

interface ProjectDetailPageProps {
  catalog: Catalog;
  stale: boolean;
  onRetry: () => void;
}

export function ProjectDetailPage({
  catalog,
  stale,
  onRetry,
}: ProjectDetailPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const normalizedSlug = (slug ?? '').trim().toLowerCase();
  const project = catalog.projects.find((p) => p.slug === normalizedSlug);

  if (!project) {
    return <NotFoundPage />;
  }

  const showEnSubtitle =
    Boolean(project.title_en) &&
    project.title_en!.trim().toLowerCase() !==
      project.title_th.trim().toLowerCase();

  return (
    <div className="container">
      <Link className="detail-breadcrumb" to="/library">
        <ArrowLeftIcon />
        <span>กลับไปคลังสื่อ</span>
      </Link>

      {stale && (
        <StaleCatalogBanner
          generatedAt={catalog.generated_at}
          onRetry={onRetry}
        />
      )}

      <div className="detail-layout">
        <div>
          <ProjectCover project={project} variant="detail" />

          <div className="detail-header" style={{ marginTop: '1.5rem' }}>
            <div className="project-card__meta" style={{ justifyContent: 'flex-start' }}>
              <span className="badge badge--type">
                {formatMediaType(project.type)}
              </span>
              <span className="badge badge--grade">
                {formatGrade(project.grade_min, project.grade_max)}
              </span>
            </div>

            <h1 className="detail-title">{project.title_th}</h1>
            {showEnSubtitle && (
              <p className="detail-title-en">{project.title_en}</p>
            )}
            <p className="detail-lead">{project.short_description}</p>
          </div>

          <section className="detail-section">
            <h2 className="detail-section__title">ที่มาของสื่อ</h2>
            <p>{project.origin}</p>
          </section>

          <section className="detail-section">
            <h2 className="detail-section__title">ประโยชน์ทางการเรียนรู้</h2>
            <ul className="benefit-list">
              {project.learning_benefits.map((benefit) => (
                <li key={benefit}>{benefit}</li>
              ))}
            </ul>
          </section>

          <section className="detail-section">
            <h2 className="detail-section__title">แนวทางการนำไปใช้ในห้องเรียน</h2>
            <p>{project.classroom_use}</p>
          </section>
        </div>

        <aside className="action-panel" aria-label="สถานะและข้อมูลสื่อ">
          {project.play_url ? (
            <a
              className="btn btn--primary"
              href={project.play_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {project.type === 'game' ? 'เล่นเกม' : 'เปิดใช้งาน'}
              <ExternalLinkIcon />
            </a>
          ) : (
            <div className="status-box" role="status">
              <p className="status-box__title">ยังไม่พร้อมเปิดใช้งาน</p>
              <p>
                สื่อนี้ยังไม่มีลิงก์เปิดใช้งานที่ยืนยันแล้วในระบบ
                เมื่อตรวจสอบลิงก์จริงเรียบร้อย ปุ่มเปิดใช้งานจะปรากฏที่นี่
              </p>
            </div>
          )}

          <dl className="meta-table">
            <dt>ประเภท</dt>
            <dd>{formatMediaType(project.type)}</dd>
            <dt>ระดับชั้นแนะนำ</dt>
            <dd>{formatGrade(project.grade_min, project.grade_max)}</dd>
            <dt>การเข้าถึง</dt>
            <dd>เปิดใช้งานฟรี ไม่ต้องสมัครสมาชิก</dd>
          </dl>

          {project.topics.length > 0 && (
            <div>
              <p className="field__label" style={{ marginBottom: '0.5rem' }}>
                หัวข้อคณิตศาสตร์
              </p>
              <ul className="topic-list">
                {project.topics.map((topic) => (
                  <li key={topic}>
                    <Link
                      className="topic-chip"
                      to={`/library?topic=${encodeURIComponent(topic)}`}
                    >
                      {topic}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

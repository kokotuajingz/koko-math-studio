import { Link } from 'react-router-dom';
import {
  formatGrade,
  formatMediaType,
  MEDIA_TYPE_EN_LABELS,
  MEDIA_TYPE_LABELS,
} from '../catalog/filter';
import type { Catalog, MediaType } from '../catalog/schema';
import { StaleCatalogBanner } from '../components/CatalogState';
import { ArrowRightIcon, ExternalLinkIcon } from '../components/Icons';
import { ProjectCard, ProjectCover } from '../components/ProjectCard';

interface HomePageProps {
  catalog: Catalog;
  stale: boolean;
  onRetry: () => void;
}

const CATEGORY_ENTRIES: ReadonlyArray<{
  type: MediaType;
  desc: string;
}> = [
  {
    type: 'game',
    desc: 'เกมคณิตศาสตร์ที่ฝึกการสังเกต การคาดคะเน และการตัดสินใจผ่านการเล่นโดยตรง',
  },
  {
    type: 'lab',
    desc: 'พื้นที่ทดลองเชิงโต้ตอบสำหรับขยับตัวแปรและสำรวจสมบัติทางคณิตศาสตร์ด้วยภาพ',
  },
  {
    type: 'software',
    desc: 'ซอฟต์แวร์ช่วยสอนสำหรับครูใช้สาธิตแนวคิดหน้าชั้นเรียนหรือประกอบกิจกรรมกลุ่ม',
  },
];

export function HomePage({ catalog, stale, onRetry }: HomePageProps) {
  const featuredProject =
    catalog.projects.find((p) => p.featured) ?? catalog.projects[0] ?? null;

  const countByType = (type: MediaType) =>
    catalog.projects.filter((project) => project.type === type).length;

  return (
    <>
      <section className="hero lab-grid-surface">
        <div className="container">
          {stale && (
            <StaleCatalogBanner
              generatedAt={catalog.generated_at}
              onRetry={onRetry}
            />
          )}

          <div className="hero__intro">
            <p className="hero__kicker">KOKO Math Studio</p>
            <h1 className="hero__title">Making Mathematics Tangible.</h1>
            <p className="hero__subtitle">
              สื่อเกมและซอฟต์แวร์เพื่อการเรียนรู้คณิตศาสตร์
              ที่เปลี่ยนแนวคิดนามธรรมให้จับต้องได้จริงสำหรับนักเรียนและครู
            </p>

            <div className="hero__actions">
              <Link className="btn btn--primary" to="/library">
                สำรวจผลงาน
                <ArrowRightIcon />
              </Link>
              <Link className="btn btn--secondary" to="/teachers">
                แนวทางสำหรับครู
              </Link>
            </div>

            <ul className="hero__principles" aria-label="หลักการของสตูดิโอ">
              <li>เปิดใช้งานฟรีทุกสื่อ</li>
              <li>ไม่ต้องสมัครสมาชิก</li>
              <li>ไม่มีโฆษณาคั่น</li>
            </ul>
          </div>
        </div>
      </section>

      {featuredProject && (
        <section
          className="section section--featured"
          aria-labelledby="featured-heading"
        >
          <div className="container">
            <div className="section-header">
              <div>
                <p className="section-eyebrow">Featured Project</p>
                <h2 id="featured-heading" className="section-header__title">
                  ผลงานแนะนำจากสตูดิโอ
                </h2>
              </div>
              <span className="featured-meta-tag">
                {formatMediaType(featuredProject.type)} ·{' '}
                {formatGrade(
                  featuredProject.grade_min,
                  featuredProject.grade_max,
                )}
              </span>
            </div>

            <article className="featured-showcase">
              <Link
                className="featured-showcase__media"
                to={`/project/${featuredProject.slug}`}
                aria-label={`ดูรายละเอียด ${featuredProject.title_th}`}
              >
                <ProjectCover project={featuredProject} variant="featured" />
              </Link>

              <div className="featured-showcase__content">
                <div className="project-card__meta" style={{ justifyContent: 'flex-start' }}>
                  <span className="badge badge--type">
                    {formatMediaType(featuredProject.type)}
                  </span>
                  <span className="badge badge--grade">
                    {formatGrade(
                      featuredProject.grade_min,
                      featuredProject.grade_max,
                    )}
                  </span>
                </div>

                <h3 className="featured-showcase__title">
                  {featuredProject.title_th}
                </h3>
                <p className="featured-showcase__desc">
                  {featuredProject.short_description}
                </p>

                {featuredProject.topics.length > 0 && (
                  <ul className="topic-list" aria-label="หัวข้อคณิตศาสตร์">
                    {featuredProject.topics.map((topic) => (
                      <li key={topic} className="topic-chip">
                        {topic}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="featured-showcase__actions">
                  <Link
                    className="btn btn--primary"
                    to={`/project/${featuredProject.slug}`}
                  >
                    เปิดดูรายละเอียด
                    <ArrowRightIcon />
                  </Link>
                  {featuredProject.play_url ? (
                    <a
                      className="btn btn--secondary"
                      href={featuredProject.play_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {featuredProject.type === 'game' ? 'เล่นเกม' : 'เปิดใช้งาน'}
                      <ExternalLinkIcon />
                    </a>
                  ) : (
                    <span className="featured-showcase__status">
                      ยังไม่พร้อมเปิดใช้งาน
                    </span>
                  )}
                </div>
              </div>
            </article>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="categories-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="categories-heading" className="section-header__title">
                ประเภทสื่อในสตูดิโอ
              </h2>
              <p className="section-header__sub">
                เลือกเข้าสู่คลังสื่อตามรูปแบบการเรียนรู้ที่ต้องการ
              </p>
            </div>
          </div>

          <div className="category-grid">
            {CATEGORY_ENTRIES.map((item) => (
              <Link
                key={item.type}
                className="category-card"
                to={`/library?type=${item.type}`}
              >
                <div>
                  <div className="category-card__top">
                    <span className="category-card__en">
                      {MEDIA_TYPE_EN_LABELS[item.type]}
                    </span>
                    <span className="category-card__count">
                      {countByType(item.type)} รายการ
                    </span>
                  </div>
                  <h3 className="category-card__title">
                    {MEDIA_TYPE_LABELS[item.type]}
                  </h3>
                  <p className="category-card__desc">{item.desc}</p>
                </div>
                <span className="category-card__cta">
                  เปิดดูหมวดนี้
                  <ArrowRightIcon />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="published-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="published-heading" className="section-header__title">
                ผลงานที่เผยแพร่
              </h2>
              <p className="section-header__sub">
                เกมและสื่อทดลองคณิตศาสตร์จาก KOKO Math Studio
              </p>
            </div>
            <Link className="btn btn--ghost" to="/library">
              ดูคลังสื่อทั้งหมด
              <ArrowRightIcon />
            </Link>
          </div>

          {catalog.projects.length === 0 ? (
            <div className="state-panel">
              <h3 className="state-panel__title">ยังไม่มีผลงานที่เผยแพร่</h3>
              <p className="state-panel__text">
                เมื่อมีการเผยแพร่สื่อในคลัง รายการผลงานจะปรากฏในส่วนนี้
              </p>
            </div>
          ) : (
            <div className="project-grid">
              {catalog.projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section" aria-labelledby="studio-note-heading">
        <div className="container">
          <div className="studio-footer-cta">
            <div>
              <h2 id="studio-note-heading" className="section-header__title">
                รู้จักแนวคิดของ KOKO Math Studio
              </h2>
              <p className="section-header__sub">
                อ่านวิสัยทัศน์การออกแบบสื่อคณิตศาสตร์และที่มาของสตูดิโอ
              </p>
            </div>
            <Link className="btn btn--secondary" to="/about">
              เกี่ยวกับสตูดิโอ
              <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

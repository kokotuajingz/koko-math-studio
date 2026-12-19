import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatGrade, formatMediaType } from '../catalog/filter';
import type { PublicProject } from '../catalog/schema';
import { ArrowRightIcon } from './Icons';

interface ProjectCoverProps {
  project: PublicProject;
  variant?: 'card' | 'featured' | 'detail';
}

export function ProjectCover({ project, variant = 'card' }: ProjectCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project.cover_url]);

  const frameClass = [
    'media-frame',
    variant === 'detail' ? 'media-frame--detail' : '',
    variant === 'featured' ? 'media-frame--featured' : '',
    'lab-grid-surface',
  ]
    .filter(Boolean)
    .join(' ');

  if (project.cover_url && !imgFailed) {
    return (
      <div className={frameClass}>
        <img
          className="media-frame__img"
          src={project.cover_url}
          alt={project.cover_alt || `ภาพตัวอย่างของ ${project.title_th}`}
          loading={variant === 'card' ? 'lazy' : 'eager'}
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div className={frameClass} aria-hidden="true">
      <div className="media-placeholder lab-grid-surface">
        <div className="media-placeholder__top">
          <span className="media-placeholder__tag">
            {formatMediaType(project.type)}
          </span>
          <span className="media-placeholder__ratio">16:9</span>
        </div>

        <div className="media-placeholder__axis" />

        <div className="media-placeholder__text">
          <span className="media-placeholder__note">
            ยังไม่มีภาพหน้าจอจริงจากผลงาน
          </span>
        </div>
      </div>
    </div>
  );
}

export function ProjectCard({ project }: { project: PublicProject }) {
  return (
    <article className="project-card">
      <Link className="project-card__link" to={`/project/${project.slug}`}>
        <div className="project-card__media">
          <ProjectCover project={project} variant="card" />
        </div>
        <div className="project-card__body">
          <div className="project-card__meta">
            <span className="badge badge--type">
              {formatMediaType(project.type)}
            </span>
            <span className="badge badge--grade">
              {formatGrade(project.grade_min, project.grade_max)}
            </span>
          </div>

          <h3 className="project-card__title">{project.title_th}</h3>
          <p className="project-card__desc">{project.short_description}</p>

          {project.topics.length > 0 && (
            <ul className="topic-list" aria-label="หัวข้อคณิตศาสตร์">
              {project.topics.map((topic) => (
                <li key={topic} className="topic-chip">
                  {topic}
                </li>
              ))}
            </ul>
          )}

          <div className="project-card__footer">
            <span
              className={
                project.play_url
                  ? 'badge badge--ready'
                  : 'badge badge--pending'
              }
            >
              {project.play_url ? 'พร้อมเปิดใช้งาน' : 'ยังไม่พร้อมเปิดใช้งาน'}
            </span>
            <span className="project-card__cta">
              ดูรายละเอียด
              <ArrowRightIcon />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

import {
  ALL_GRADES,
  DEFAULT_FILTER_QUERY,
  formatGradeLabel,
  MEDIA_TYPE_LABELS,
} from '../catalog/filter';
import type { FilterQuery, Grade, MediaType } from '../catalog/schema';

interface FiltersProps {
  query: FilterQuery;
  topics: readonly string[];
  totalCount: number;
  filteredCount: number;
  onChange: (next: FilterQuery) => void;
  onClear: () => void;
}

const TYPE_OPTIONS: ReadonlyArray<{ value: MediaType | 'all'; label: string }> = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'game', label: MEDIA_TYPE_LABELS.game },
  { value: 'lab', label: MEDIA_TYPE_LABELS.lab },
  { value: 'software', label: MEDIA_TYPE_LABELS.software },
];

export function Filters({
  query,
  topics,
  totalCount,
  filteredCount,
  onChange,
  onClear,
}: FiltersProps) {
  const hasActiveFilter =
    query.q.trim() !== DEFAULT_FILTER_QUERY.q ||
    query.type !== DEFAULT_FILTER_QUERY.type ||
    query.topic !== DEFAULT_FILTER_QUERY.topic ||
    query.grade !== DEFAULT_FILTER_QUERY.grade;

  return (
    <section className="filters-panel" aria-label="ตัวกรองและค้นหาคลังสื่อ">
      <div className="type-tabs" role="group" aria-label="ประเภทสื่อ">
        {TYPE_OPTIONS.map((option) => {
          const active = query.type === option.value;
          return (
            <button
              key={option.value}
              type="button"
              className={active ? 'type-tab type-tab--active' : 'type-tab'}
              aria-pressed={active}
              onClick={() => onChange({ ...query, type: option.value })}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="filters-row">
        <div className="field">
          <label className="field__label" htmlFor="library-search">
            ค้นหาสื่อ (ชื่อ หรือคำสำคัญ)
          </label>
          <input
            id="library-search"
            type="search"
            className="field__input"
            placeholder="เช่น ANGLE SHOT, มุม, อัตราส่วน, เรขาคณิต"
            value={query.q}
            onChange={(event) => onChange({ ...query, q: event.target.value })}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="library-topic">
            เนื้อหาคณิตศาสตร์
          </label>
          <select
            id="library-topic"
            className="field__select"
            value={query.topic}
            onChange={(event) =>
              onChange({ ...query, topic: event.target.value })
            }
          >
            <option value="all">ทุกเนื้อหา</option>
            {topics.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="library-grade">
            ระดับชั้น
          </label>
          <select
            id="library-grade"
            className="field__select"
            value={query.grade === null ? '' : String(query.grade)}
            onChange={(event) => {
              const raw = event.target.value;
              const nextGrade = raw ? (Number(raw) as Grade) : null;
              onChange({ ...query, grade: nextGrade });
            }}
          >
            <option value="">ทุกระดับชั้น</option>
            {ALL_GRADES.map((grade) => (
              <option key={grade} value={String(grade)}>
                {formatGradeLabel(grade)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filters-summary">
        <p className="result-count" aria-live="polite">
          แสดง {filteredCount} จาก {totalCount} รายการ
        </p>
        {hasActiveFilter && (
          <button type="button" className="btn btn--ghost" onClick={onClear}>
            ล้างตัวกรอง
          </button>
        )}
      </div>
    </section>
  );
}

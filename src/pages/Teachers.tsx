import { Link } from 'react-router-dom';
import {
  ALL_GRADES,
  CORE_TOPICS,
  formatGradeLabel,
  MEDIA_TYPE_LABELS,
} from '../catalog/filter';
import { ArrowRightIcon } from '../components/Icons';

const TOPIC_DESCRIPTIONS: Readonly<Record<string, string>> = {
  จำนวนและพีชคณิต: 'เซต อัตราส่วน ความสัมพันธ์เชิงจำนวน และการให้เหตุผลเชิงพีชคณิต',
  การวัดและเรขาคณิต: 'การประมาณมุม รูปเรขาคณิต และการสำรวจสมบัติเชิงพื้นที่',
  สถิติและความน่าจะเป็น: 'การอ่านข้อมูล การกระจาย และความเข้าใจเชิงโอกาส',
};

export function TeachersPage() {
  return (
    <div className="container" style={{ paddingBottom: '3.5rem' }}>
      <header className="page-header">
        <h1 className="page-header__title">สำหรับครู (For Teachers)</h1>
        <p className="page-header__desc">
          เลือกทางลัดเข้าสู่คลังสื่อตามเนื้อหา ประเภทสื่อ หรือระดับชั้น
          เพื่ออ่านที่มา ประโยชน์ทางการเรียนรู้ และแนวทางนำไปใช้สอนได้อย่างรวดเร็ว
        </p>
      </header>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="section-header">
          <div>
            <h2 className="section-header__title">ค้นหาตามเนื้อหาคณิตศาสตร์</h2>
            <p className="section-header__sub">
              กดเลือกสาระการเรียนรู้เพื่อเปิดคลังสื่อที่กรองไว้ล่วงหน้า
            </p>
          </div>
          <Link className="btn btn--primary" to="/library">
            เปิดคลังสื่อทั้งหมด
            <ArrowRightIcon />
          </Link>
        </div>

        <div className="shortcut-grid">
          {CORE_TOPICS.map((topic) => (
            <Link
              key={topic}
              className="shortcut-card"
              to={`/library?topic=${encodeURIComponent(topic)}`}
            >
              <div>
                <h3 className="shortcut-card__title">{topic}</h3>
                <p className="shortcut-card__desc">
                  {TOPIC_DESCRIPTIONS[topic] ?? 'ดูสื่อทั้งหมดในหมวดหัวข้อนี้'}
                </p>
              </div>
              <span className="category-card__cta">
                ดูสื่อในหัวข้อนี้
                <ArrowRightIcon />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <h2 className="section-header__title">เลือกตามระดับชั้น</h2>
            <p className="section-header__sub">
              แสดงสื่อที่ช่วงระดับชั้นแนะนำครอบคลุมชั้นที่เลือก
              (สื่อที่ยังไม่ระบุระดับชั้นสามารถดูได้ในคลังสื่อทั้งหมด)
            </p>
          </div>
        </div>

        <div className="grade-band-links">
          {ALL_GRADES.map((grade) => (
            <Link
              key={grade}
              className="grade-pill"
              to={`/library?grade=${grade}`}
            >
              {formatGradeLabel(grade)}
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <h2 className="section-header__title">เลือกตามรูปแบบการใช้งานในชั้นเรียน</h2>
          </div>
        </div>

        <div className="shortcut-grid">
          <Link className="shortcut-card" to="/library?type=game">
            <div>
              <h3 className="shortcut-card__title">{MEDIA_TYPE_LABELS.game}</h3>
              <p className="shortcut-card__desc">
                เหมาะสำหรับนำเข้าสู่บทเรียน ฝึกทักษะ หรือให้นักเรียนทดลองเล่นเป็นคู่และอภิปรายร่วมกัน
              </p>
            </div>
            <span className="category-card__cta">
              กรองเฉพาะเกม
              <ArrowRightIcon />
            </span>
          </Link>

          <Link className="shortcut-card" to="/library?type=lab">
            <div>
              <h3 className="shortcut-card__title">{MEDIA_TYPE_LABELS.lab}</h3>
              <p className="shortcut-card__desc">
                เหมาะสำหรับสาธิตหน้าชั้นเรียนหรือให้นักเรียนปรับค่าเพื่อตั้งข้อคาดการณ์และตรวจสอบด้วยภาพ
              </p>
            </div>
            <span className="category-card__cta">
              กรองเฉพาะสื่อทดลอง
              <ArrowRightIcon />
            </span>
          </Link>

          <Link className="shortcut-card" to="/library?type=software">
            <div>
              <h3 className="shortcut-card__title">
                {MEDIA_TYPE_LABELS.software}
              </h3>
              <p className="shortcut-card__desc">
                ซอฟต์แวร์ช่วยสอนสำหรับจัดการกิจกรรมหรืออธิบายโครงสร้างทางคณิตศาสตร์อย่างเป็นระบบ
              </p>
            </div>
            <span className="category-card__cta">
              กรองเฉพาะซอฟต์แวร์
              <ArrowRightIcon />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}

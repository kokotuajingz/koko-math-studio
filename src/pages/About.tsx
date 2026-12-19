import { Link } from 'react-router-dom';
import { ArrowRightIcon, ExternalLinkIcon } from '../components/Icons';

interface AboutPageProps {
  supportUrl: string | null;
}

export function AboutPage({ supportUrl }: AboutPageProps) {
  return (
    <div className="container editorial-shell">
      <header className="editorial-masthead">
        <p className="section-eyebrow">About the Studio</p>
        <h1 className="editorial-masthead__title">KOKO Math Studio</h1>
        <p className="editorial-masthead__tagline">
          Making Mathematics Tangible.
        </p>
        <p className="editorial-masthead__lead">
          สตูดิโอสื่อคณิตศาสตร์อิสระที่เปลี่ยนแนวคิดทางคณิตศาสตร์ให้จับต้องได้ผ่านเกม
          สื่อทดลองเชิงโต้ตอบ และซอฟต์แวร์ช่วยสอน
        </p>
      </header>

      <div className="editorial-body">
        <section className="editorial-section" aria-labelledby="vision-heading">
          <h2 id="vision-heading" className="editorial-section__title">
            วิสัยทัศน์และที่มา
          </h2>
          <p>
            แนวคิดทางคณิตศาสตร์จำนวนมากเข้าใจได้ลึกซึ้งขึ้นเมื่อผู้เรียนได้ลองขยับ
            คาดคะเน และเห็นผลลัพธ์ตรงหน้าด้วยตนเอง แทนการจำสัญลักษณ์หรือสูตรเพียงอย่างเดียว
          </p>
          <p>
            KOKO Math Studio จึงออกแบบสื่อแต่ละชิ้นให้เปิดใช้งานได้ทันทีในห้องเรียนหรือที่บ้าน
            เพื่อช่วยให้ครูมีทางเลือกใหม่ในการชวนนักเรียนคิดและอภิปราย
            พร้อมเปิดโอกาสให้นักเรียนได้ทดลองและเรียนรู้ผ่านการเล่นอย่างเป็นธรรมชาติ
          </p>
        </section>

        <section
          className="editorial-section"
          aria-labelledby="principles-heading"
        >
          <h2 id="principles-heading" className="editorial-section__title">
            แนวทางการเปิดใช้งานสื่อ
          </h2>
          <ul className="editorial-principles">
            <li>
              <strong>เปิดใช้งานฟรี</strong>
              <span>เข้าถึงสื่อการเรียนรู้ทุกชิ้นได้โดยไม่มีค่าใช้จ่าย</span>
            </li>
            <li>
              <strong>ไม่ต้องสมัครสมาชิก</strong>
              <span>เปิดลิงก์แล้วเริ่มทดลองหรือเล่นได้ทันที ไม่เก็บข้อมูลผู้เรียน</span>
            </li>
            <li>
              <strong>ไม่มีโฆษณาคั่น</strong>
              <span>รักษาสมาธิและบรรยากาศการเรียนรู้ทั้งบนคอมพิวเตอร์และแท็บเล็ต</span>
            </li>
          </ul>
        </section>

        <section
          className="editorial-creator"
          aria-labelledby="creator-heading"
        >
          <h2 id="creator-heading" className="editorial-creator__title">
            ผู้สร้างสตูดิโอ
          </h2>
          <p className="editorial-creator__text">
            KOKO Math Studio พัฒนาและดูแลในฐานะสตูดิโออิสระขนาดเล็ก
            โดยยึดผลงานและประโยชน์ในห้องเรียนเป็นศูนย์กลาง
          </p>
          <Link className="project-card__cta" to="/library">
            สำรวจผลงานในคลังสื่อ
            <ArrowRightIcon />
          </Link>
        </section>

        <aside
          className="editorial-support"
          aria-labelledby="support-heading"
        >
          <h2 id="support-heading" className="editorial-support__title">
            การสนับสนุนตามสมัครใจ
          </h2>
          {supportUrl ? (
            <div className="editorial-support__row">
              <p className="editorial-support__text">
                สื่อทั้งหมดเปิดใช้งานฟรี หากต้องการร่วมสนับสนุนการพัฒนาสื่อใหม่ ๆ
                สามารถสนับสนุนตามสมัครใจได้ที่ลิงก์ภายนอก
              </p>
              <a
                className="btn btn--secondary"
                href={supportUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                สนับสนุนสตูดิโอ
                <ExternalLinkIcon />
              </a>
            </div>
          ) : (
            <p className="editorial-support__text">
              สื่อทั้งหมดเปิดใช้งานฟรี ขณะนี้ยังไม่ได้เปิดช่องทางสนับสนุนภายนอก
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}

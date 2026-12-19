import { Link } from 'react-router-dom';
import { ArrowRightIcon, ExternalLinkIcon } from '../components/Icons';

interface AboutPageProps {
  supportUrl: string | null;
}

export function AboutPage({ supportUrl }: AboutPageProps) {
  return (
    <div className="container" style={{ paddingBottom: '3.5rem' }}>
      <header className="page-header">
        <h1 className="page-header__title">เกี่ยวกับ KOKO Math Studio</h1>
        <p className="page-header__desc">
          Making Mathematics Tangible. — สตูดิโอสื่อคณิตศาสตร์ที่ทำให้แนวคิดทางคณิตศาสตร์เป็นรูปธรรมผ่านเกม ซอฟต์แวร์ และสื่อโต้ตอบ
        </p>
      </header>

      <div className="prose-grid">
        <section className="info-card">
          <h2>วิสัยทัศน์ของสตูดิโอ</h2>
          <p>
            KOKO Math Studio สร้างขึ้นเพื่อออกแบบเกมคณิตศาสตร์ สื่อทดลองเชิงโต้ตอบ
            และซอฟต์แวร์ช่วยสอนที่ช่วยให้ครูเห็นทางเลือกใหม่ในการจัดการเรียนรู้
            และช่วยให้นักเรียนเข้าถึงสื่อได้สะดวกโดยไม่มีกำแพงด้านบัญชีผู้ใช้
          </p>
          <p>
            ทุกสื่อในสตูดิโอเปิดใช้งานฟรี ไม่บังคับลงทะเบียน ไม่คั่นด้วยโฆษณา
            และไม่ล็อกฟีเจอร์หลักของการเรียนรู้
          </p>
        </section>

        <section className="info-card">
          <h2>ผู้สร้างสตูดิโอ</h2>
          <p>
            KOKO Math Studio พัฒนาและดูแลในฐานะสตูดิโอสื่อการเรียนรู้คณิตศาสตร์อิสระ
            โดยให้ความสำคัญกับตัวผลงานและประสบการณ์การเรียนรู้ในห้องเรียนเป็นหลัก
          </p>
          <p>
            <Link className="category-card__cta" to="/library">
              สำรวจผลงานทั้งหมดในคลังสื่อ
              <ArrowRightIcon />
            </Link>
          </p>
        </section>

        <section className="info-card">
          <h2>การสนับสนุนตามสมัครใจ</h2>
          {supportUrl ? (
            <>
              <p>
                สื่อทั้งหมดเปิดใช้งานฟรี หากต้องการสนับสนุนการพัฒนาเกมและสื่อคณิตศาสตร์ใหม่
                ๆ ของสตูดิโอ สามารถสนับสนุนตามสมัครใจผ่านลิงก์ภายนอกด้านล่าง
              </p>
              <a
                className="btn btn--primary"
                href={supportUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                สนับสนุนสตูดิโอ
                <ExternalLinkIcon />
              </a>
            </>
          ) : (
            <p>
              สื่อทั้งหมดเปิดใช้งานฟรี ขณะนี้ยังไม่ได้เปิดช่องทางสนับสนุนภายนอก
              เมื่อเจ้าของสตูดิโอยืนยันลิงก์ที่ใช้งานได้จริงแล้ว ช่องทางสนับสนุนจะปรากฏในหน้านี้
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from '../components/Icons';

export function NotFoundPage() {
  return (
    <div className="container">
      <div className="state-panel">
        <h1 className="state-panel__title">ไม่พบหน้าที่ต้องการ</h1>
        <p className="state-panel__text">
          ลิงก์นี้อาจไม่ถูกต้อง หรือผลงานดังกล่าวยังไม่ได้เผยแพร่ในคลังสื่อสาธารณะ
        </p>
        <div className="hero__actions" style={{ marginBottom: 0 }}>
          <Link className="btn btn--primary" to="/library">
            <ArrowLeftIcon />
            ไปที่คลังสื่อ
          </Link>
          <Link className="btn btn--secondary" to="/">
            กลับหน้าแรก
          </Link>
        </div>
      </div>
    </div>
  );
}

import type { CatalogState } from '../catalog/schema';

interface CatalogStateNoticeProps {
  state: CatalogState;
  onRetry: () => void;
}

export function CatalogStateView({ state, onRetry }: CatalogStateNoticeProps) {
  if (state.status === 'loading') {
    return (
      <div className="container">
        <div className="state-panel" role="status" aria-live="polite">
          <h2 className="state-panel__title">กำลังโหลดข้อมูลคลังสื่อ</h2>
          <p className="state-panel__text">
            กรุณารอสักครู่ ระบบกำลังเตรียมรายการเกมและสื่อการเรียนรู้คณิตศาสตร์
          </p>
        </div>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="container">
        <div className="state-panel state-panel--error" role="alert">
          <h2 className="state-panel__title">ไม่สามารถโหลดข้อมูลคลังสื่อได้</h2>
          <p className="state-panel__text">{state.message}</p>
          <button type="button" className="btn btn--secondary" onClick={onRetry}>
            ลองใหม่
          </button>
        </div>
      </div>
    );
  }

  return null;
}

export function StaleCatalogBanner({
  generatedAt,
  onRetry,
}: {
  generatedAt: string;
  onRetry: () => void;
}) {
  return (
    <div className="stale-banner" role="status">
      <span>
        กำลังแสดงข้อมูลสำรองล่าสุด (อัปเดตเมื่อ {generatedAt}) ข้อมูลอาจไม่ล่าสุดในขณะนี้
      </span>
      <button type="button" className="btn btn--ghost" onClick={onRetry}>
        ลองอัปเดตอีกครั้ง
      </button>
    </div>
  );
}

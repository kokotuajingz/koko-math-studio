import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ExternalLinkIcon, MenuIcon, StudioMarkIcon } from './Icons';

interface ShellProps {
  children: ReactNode;
  supportUrl: string | null;
  demo: boolean;
}

const NAV_ITEMS = [
  { to: '/library', label: 'คลังสื่อ' },
  { to: '/teachers', label: 'สำหรับครู' },
  { to: '/about', label: 'เกี่ยวกับสตูดิโอ' },
] as const;

export function Shell({ children, supportUrl, demo }: ShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    setMenuOpen(false);
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    mainRef.current?.focus();
    window.scrollTo?.(0, 0);
  }, [location.pathname]);

  return (
    <div className="studio-shell">
      <a className="skip-link" href="#main-content">
        ข้ามไปยังเนื้อหาหลัก
      </a>

      {demo && (
        <div className="demo-banner" role="status">
          <div className="container demo-banner__inner">
            <span className="demo-banner__badge">Preview Fixture</span>
            <span>
              กำลังแสดงข้อมูลตัวอย่างสำหรับการพัฒนาบนเครื่อง (Localhost) — ยังไม่ได้เชื่อมต่อ Google Sheets หรือลิงก์เกมจริง
            </span>
          </div>
        </div>
      )}

      <header className="site-header">
        <div className="container site-header__inner">
          <Link className="brand-mark" to="/">
            <StudioMarkIcon className="brand-mark__glyph" />
            <span>KOKO Math Studio</span>
          </Link>

          <nav className="nav-desktop" aria-label="เมนูหลัก">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive ? 'nav-link nav-link--active' : 'nav-link'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? 'ปิดเมนูนำทาง' : 'เปิดเมนูนำทาง'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <MenuIcon open={menuOpen} />
            <span>เมนู</span>
          </button>
        </div>

        <nav
          id="mobile-navigation"
          aria-label="เมนูนำทางบนมือถือ"
          className={menuOpen ? 'nav-mobile nav-mobile--open' : 'nav-mobile'}
        >
          <div className="container nav-mobile__list">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? 'nav-link nav-link--active' : 'nav-link'
              }
            >
              หน้าแรก
            </NavLink>
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive ? 'nav-link nav-link--active' : 'nav-link'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className="studio-main"
      >
        <div key={location.pathname} className="page-transition">
          {children}
        </div>
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div className="site-footer__brand">
            <span className="site-footer__name">KOKO Math Studio</span>
            <span className="site-footer__tagline">
              Making Mathematics Tangible. — สื่อคณิตศาสตร์เปิดใช้งานฟรี ไม่บังคับลงทะเบียน
            </span>
          </div>

          <nav className="site-footer__nav" aria-label="ลิงก์ท้ายหน้า">
            <Link className="site-footer__link" to="/library">
              คลังสื่อ
            </Link>
            <Link className="site-footer__link" to="/teachers">
              สำหรับครู
            </Link>
            <Link className="site-footer__link" to="/about">
              เกี่ยวกับสตูดิโอ
            </Link>
            {supportUrl && (
              <a
                className="site-footer__link"
                href={supportUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                สนับสนุนสตูดิโอ
                <ExternalLinkIcon />
              </a>
            )}
          </nav>
        </div>
      </footer>
    </div>
  );
}

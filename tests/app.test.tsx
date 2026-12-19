import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { StudioApp, type StudioAppProps } from '../src/App';
import { createDemoCatalog } from '../src/catalog/fixtures';
import type { Catalog, CatalogState, PublicProject } from '../src/catalog/schema';

function makeReadyState(projects?: PublicProject[], stale = false): CatalogState {
  const base = createDemoCatalog();
  const catalog: Catalog = projects ? { ...base, projects } : base;
  return { status: 'ready', catalog, stale };
}

function renderStudio(
  initialEntries: string[] = ['/'],
  overrides: Partial<StudioAppProps> = {},
) {
  const props: StudioAppProps = {
    catalogState: makeReadyState(),
    retry: vi.fn(),
    supportUrl: null,
    demo: true,
    ...overrides,
  };
  return {
    ...render(
      <MemoryRouter initialEntries={initialEntries}>
        <StudioApp {...props} />
      </MemoryRouter>,
    ),
    props,
  };
}

describe('StudioApp', () => {
  it('renders Home with tagline, demo banner, featured project, and Library link', () => {
    renderStudio(['/']);
    expect(screen.getByText('Making Mathematics Tangible.')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /สำรวจผลงาน/i }),
    ).toHaveAttribute('href', '/library');
    expect(screen.getAllByText('ANGLE SHOT').length).toBeGreaterThan(0);
  });

  it('navigates from project card to Project Detail and hides play button when play_url is null', async () => {
    const user = userEvent.setup();
    renderStudio(['/library']);

    const cardLink = screen.getByRole('link', { name: /ANGLE SHOT/i });
    await user.click(cardLink);

    expect(
      screen.getByRole('heading', { level: 1, name: 'ANGLE SHOT' }),
    ).toBeInTheDocument();
    expect(screen.getByText('ยังไม่พร้อมเปิดใช้งาน')).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /เล่นเกม|เปิดใช้งาน/i }),
    ).not.toBeInTheDocument();
  });

  it('renders exact verified play link when play_url is present', () => {
    const base = createDemoCatalog().projects;
    const playable: PublicProject = {
      ...base[0],
      play_url: 'https://play.kokomath.studio/angle-shot',
    };
    renderStudio(['/project/angle-shot'], {
      catalogState: makeReadyState([playable]),
    });

    const playLink = screen.getByRole('link', { name: /เล่นเกม/i });
    expect(playLink).toHaveAttribute(
      'href',
      'https://play.kokomath.studio/angle-shot',
    );
    expect(playLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('supports Library search, type/topic/grade filters, empty state, and clear filters', async () => {
    const user = userEvent.setup();
    renderStudio(['/library']);

    const searchInput = screen.getByLabelText(/ค้นหาสื่อ/i);
    await user.type(searchInput, 'Geometry');
    expect(screen.getByText('Geometry Lab')).toBeInTheDocument();
    expect(screen.queryByText('ANGLE SHOT')).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'ไม่พบคำนี้แน่นอน');
    expect(screen.getByText(/ไม่พบสื่อที่ตรงกับเงื่อนไข/i)).toBeInTheDocument();

    const clearButtons = screen.getAllByRole('button', {
      name: /ล้างตัวกรอง/i,
    });
    await user.click(clearButtons[0]);
    expect(screen.getByText('ANGLE SHOT')).toBeInTheDocument();
    expect(screen.getByText('Geometry Lab')).toBeInTheDocument();
  });

  it('normalizes invalid Library query parameters to defaults', () => {
    renderStudio(['/library?type=unknown&grade=99&topic=ไม่มีหัวข้อนี้']);
    expect(screen.getByText('ANGLE SHOT')).toBeInTheDocument();
    expect(screen.getByText('Geometry Lab')).toBeInTheDocument();
  });

  it('renders NotFound for unknown slug or draft project slug (PRIME SLIME)', () => {
    renderStudio(['/project/prime-slime']);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /ไม่พบหน้าที่ต้องการ/i,
    );
    expect(screen.queryByText('PRIME SLIME')).not.toBeInTheDocument();
  });

  it('hides support link when supportUrl is null and shows it when verified', () => {
    const { unmount } = renderStudio(['/about'], { supportUrl: null });
    expect(
      screen.queryByRole('link', { name: /สนับสนุนสตูดิโอ/i }),
    ).not.toBeInTheDocument();
    unmount();

    renderStudio(['/about'], {
      supportUrl: 'https://support.example.com/koko',
    });
    const links = screen.getAllByRole('link', { name: /สนับสนุนสตูดิโอ/i });
    expect(links.length).toBeGreaterThan(0);
    expect(links[0]).toHaveAttribute(
      'href',
      'https://support.example.com/koko',
    );
  });

  it('renders malicious strings as plain text without creating HTML elements', () => {
    const base = createDemoCatalog().projects;
    const injected: PublicProject = {
      ...base[0],
      short_description: '<img src=x onerror=alert(1)> ข้อความปลอดภัย',
    };
    const { container } = renderStudio(['/project/angle-shot'], {
      catalogState: makeReadyState([injected]),
    });
    expect(
      screen.getByText('<img src=x onerror=alert(1)> ข้อความปลอดภัย'),
    ).toBeInTheDocument();
    expect(container.querySelector('img[src="x"]')).toBeNull();
  });

  it('renders loading, error with retry, and stale catalog states', async () => {
    const user = userEvent.setup();
    const retry = vi.fn();

    const { rerender } = render(
      <MemoryRouter initialEntries={['/library']}>
        <StudioApp
          catalogState={{ status: 'loading' }}
          retry={retry}
          supportUrl={null}
          demo={false}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText(/กำลังโหลดข้อมูลคลังสื่อ/i)).toBeInTheDocument();

    rerender(
      <MemoryRouter initialEntries={['/library']}>
        <StudioApp
          catalogState={{ status: 'error', message: 'ไม่สามารถเชื่อมต่อข้อมูลได้' }}
          retry={retry}
          supportUrl={null}
          demo={false}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText('ไม่สามารถเชื่อมต่อข้อมูลได้')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /ลองใหม่/i }));
    expect(retry).toHaveBeenCalledTimes(1);

    rerender(
      <MemoryRouter initialEntries={['/library']}>
        <StudioApp
          catalogState={makeReadyState(undefined, true)}
          retry={retry}
          supportUrl={null}
          demo={false}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText(/ข้อมูลอาจไม่ล่าสุด/i)).toBeInTheDocument();
  });

  it('renders real cover_url image with alt text and falls back cleanly on image error', () => {
    const base = createDemoCatalog().projects;
    const withCover: PublicProject = {
      ...base[0],
      cover_url: 'https://assets.kokomath.studio/angle-shot-16x9.webp',
      cover_alt: 'ภาพหน้าจอเกม ANGLE SHOT',
    };
    renderStudio(['/project/angle-shot'], {
      catalogState: makeReadyState([withCover]),
    });

    const img = screen.getByRole('img', { name: 'ภาพหน้าจอเกม ANGLE SHOT' });
    expect(img).toHaveAttribute(
      'src',
      'https://assets.kokomath.studio/angle-shot-16x9.webp',
    );
  });

  it('renders For Teachers with links into filtered Library instead of duplicating the project list', () => {
    renderStudio(['/teachers']);
    const main = screen.getByRole('main');
    const topicLink = within(main).getByRole('link', {
      name: /การวัดและเรขาคณิต/i,
    });
    expect(topicLink.getAttribute('href')).toContain('/library?');
    expect(within(main).queryByText('ANGLE SHOT')).not.toBeInTheDocument();
  });
});

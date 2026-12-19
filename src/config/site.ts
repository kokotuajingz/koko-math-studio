import { safeUrl } from '../catalog/schema';
import { resolveStaticCatalogUrl } from '../catalog/staticLoader';

export interface SiteConfig {
  studioName: string;
  taglineEn: string;
  taglineTh: string;
  catalogUrl: string;
  supportUrl: string | null;
  demoMode: boolean;
}

export const SITE_CONFIG: SiteConfig = {
  studioName: 'KOKO Math Studio',
  taglineEn: 'Making Mathematics Tangible.',
  taglineTh: 'ทำให้คณิตศาสตร์เป็นสิ่งที่จับต้องได้',
  catalogUrl: resolveStaticCatalogUrl(import.meta.env.BASE_URL),
  supportUrl: safeUrl(import.meta.env.VITE_SUPPORT_URL),
  demoMode: false,
};

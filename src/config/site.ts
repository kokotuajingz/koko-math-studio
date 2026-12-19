import { safeUrl } from '../catalog/schema';

export interface SiteConfig {
  studioName: string;
  taglineEn: string;
  taglineTh: string;
  supportUrl: string | null;
  demoMode: boolean;
}

export const SITE_CONFIG: SiteConfig = {
  studioName: 'KOKO Math Studio',
  taglineEn: 'Making Mathematics Tangible.',
  taglineTh: 'ทำให้คณิตศาสตร์เป็นสิ่งที่จับต้องได้',
  supportUrl: safeUrl(import.meta.env.VITE_SUPPORT_URL),
  demoMode: true,
};

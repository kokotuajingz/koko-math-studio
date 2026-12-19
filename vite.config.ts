import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const DEFAULT_REPO_NAME = 'koko-math-studio';

function resolveBasePath(mode: string): string {
  const explicitBase = process.env.VITE_BASE_PATH?.trim();
  if (explicitBase) {
    return explicitBase.endsWith('/') ? explicitBase : `${explicitBase}/`;
  }
  if (mode !== 'production') {
    return '/';
  }
  const ghRepo = process.env.GITHUB_REPOSITORY?.split('/')[1]?.trim();
  const repoName = ghRepo || DEFAULT_REPO_NAME;
  return `/${repoName}/`;
}

export default defineConfig(({ mode }) => ({
  base: resolveBasePath(mode),
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
  },
}));

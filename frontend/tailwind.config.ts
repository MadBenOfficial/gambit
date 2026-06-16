import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'var(--ink)',
        panel: 'var(--panel)',
        manila: 'var(--manila)',
        manilaEdge: 'var(--manila-edge)',
        cork: 'var(--cork)',
        caution: 'var(--caution)',
        alarm: 'var(--alarm)',
        stamp: 'var(--stamp)',
        cream: 'var(--cream)',
        muted: 'var(--muted)',
        success: 'var(--success)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;

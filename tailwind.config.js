/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--dv-bg)',
        surface: 'var(--dv-surface)',
        card: 'var(--dv-card)',
        accent: 'var(--dv-accent)',
        'accent-hover': 'var(--dv-accent-hover)',
        ink: 'var(--dv-text)',
        muted: 'var(--dv-muted)',
        line: 'var(--dv-border)',
        danger: '#FF5C5C',
        warn: '#FFB84D',
        ok: '#C6FF4D',
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        brutal: '3px 3px 0px 0px #000000',
        'brutal-sm': '2px 2px 0px 0px #000000',
        'brutal-accent': '3px 3px 0px 0px var(--dv-accent)',
      },
    },
  },
  plugins: [],
};

import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      colors: {
        bg: 'var(--bg)',
        fg: 'var(--fg)',
        muted: {
          DEFAULT: 'var(--muted)',
          bg: 'var(--muted-bg)',
        },
        border: 'var(--border)',
        card: {
          DEFAULT: 'var(--card)',
          border: 'var(--card-border)',
        },
        ring: 'var(--ring)',
        'focus-ring': 'var(--focus-ring)',
        input: {
          DEFAULT: 'var(--input)',
          border: 'var(--input-border)',
        },
        hover: {
          bg: 'var(--hover-bg)',
        },
        active: {
          bg: 'var(--active-bg)',
        },
        // Monochrome palette
        'mono-black': 'var(--black)',
        'mono-900': 'var(--gray-900)',
        'mono-800': 'var(--gray-800)',
        'mono-700': 'var(--gray-700)',
        'mono-600': 'var(--gray-600)',
        'mono-500': 'var(--gray-500)',
        'mono-400': 'var(--gray-400)',
        'mono-300': 'var(--gray-300)',
        'mono-200': 'var(--gray-200)',
        'mono-white': 'var(--white)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      typography: {
        DEFAULT: {
          css: {
            color: 'var(--fg)',
            lineHeight: '1.75',
            maxWidth: 'none',
          },
        },
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
export default config;
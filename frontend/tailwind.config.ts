import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1F3864',
          dark: '#162A4C',
          light: '#2D4F8A',
          soft: '#EBF0F8',
        },
        surface: '#F4F6FA',
        muted: '#56677F',
        borderSoft: '#CCD5E2',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;

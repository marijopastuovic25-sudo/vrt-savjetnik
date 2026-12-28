/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#f7f6f1',
        forest: {
          DEFAULT: '#1c4d32',
          dark: '#143824',
          light: '#286946',
        },
        sage: {
          DEFAULT: '#e9f0ea',
          mid: '#d4e2d6',
          dark: '#4e6f57',
        },
        terracotta: {
          DEFAULT: '#c66b3d',
          dark: '#a9562d',
          soft: '#f9ede6',
        },
        ink: '#1f2b24',
        muted: '#59685f',
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 28px -12px rgba(28, 77, 50, 0.16)',
        card: '0 4px 18px -6px rgba(28, 77, 50, 0.10)',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1440px',
    },
    extend: {
      colors: {
        bg: 'var(--bg)',
        'bg-2': 'var(--bg-2)',
        surface: 'var(--surface)',
        'surface-strong': 'var(--surface-strong)',
        border: 'var(--border)',
        'border-glow': 'var(--border-glow)',
        violet: {
          accent: 'var(--violet)',
          deep: 'var(--violet-deep)',
        },
        blue: {
          glow: 'var(--blue)',
        },
        ink: 'var(--text)',
        muted: 'var(--muted)',
      },
      fontFamily: {
        display: ['Sora', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '20px',
        pill: '999px',
      },
      maxWidth: {
        content: '1200px',
      },
      boxShadow: {
        'violet-soft': '0 0 32px rgba(139, 92, 246, 0.32)',
        'violet-card': '0 12px 40px rgba(5, 6, 15, 0.55), 0 0 24px rgba(139, 92, 246, 0.22)',
      },
    },
  },
  plugins: [],
};

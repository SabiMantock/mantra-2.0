import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
      colors: {
        income: '#10B981',
        expense: '#EF4444',
        accent: '#6366F1',
        navy: {
          50: '#f0f4ff',
          100: '#e0e9ff',
          200: '#c7d4f5',
          300: '#a3b8eb',
          400: '#7a94dd',
          500: '#5672cc',
          600: '#3d53b8',
          700: '#2d3e9e',
          800: '#1e2d7a',
          900: '#0F172A',
          950: '#080e1a',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out both',
        'slide-up': 'slideUp 0.45s ease-out both',
        'slide-in-left': 'slideInLeft 0.35s ease-out both',
        'scale-in': 'scaleIn 0.25s ease-out both',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.04)',
        'card-hover': '0 8px 24px 0 rgba(0,0,0,0.10), 0 2px 8px -2px rgba(0,0,0,0.06)',
        sidebar: '4px 0 24px 0 rgba(0,0,0,0.05)',
      },
    },
  },
  plugins: [],
}

export default config

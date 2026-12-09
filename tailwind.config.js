/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FBF8F3',
          100: '#F5F0E8',
          200: '#EDE5D8',
          300: '#E2D6C3',
        },
        burgundy: {
          100: '#F0E2E4',
          200: '#DFC2C6',
          300: '#C49A9A',
          400: '#9A5C68',
          500: '#7E3E4D',
          600: '#682C3B',
          700: '#55222F',
          800: '#431A25',
        },
        chocolate: {
          100: '#E8E0DC',
          200: '#CBBFB8',
          300: '#A8968D',
          400: '#7A6259',
          500: '#49352F',
          600: '#3A2A25',
          700: '#2C201C',
        },
        rose: {
          200: '#E3CBCB',
          300: '#C49A9A',
          400: '#B07E7E',
        },
        sage: {
          200: '#D3D7CA',
          300: '#A3A995',
          400: '#8A9078',
          500: '#6E745E',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        body: ['"Outfit"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-in': { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'fade-in-slow': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': { from: { opacity: '0', transform: 'translateY(32px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'slide-in-right': { from: { opacity: '0', transform: 'translateX(40px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        shimmer: { '0%': { backgroundPosition: '-400px 0' }, '100%': { backgroundPosition: '400px 0' } },
        'pop-in': { '0%': { opacity: '0', transform: 'scale(0.85)' }, '70%': { transform: 'scale(1.04)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        'float-slow': { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        'pulse-soft': { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.6' } },
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease-out both',
        'fade-in-slow': 'fade-in-slow 1s ease-out both',
        'slide-up': 'slide-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-in-right': 'slide-in-right 0.5s cubic-bezier(0.22, 1, 0.36, 1) both',
        'pop-in': 'pop-in 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'float-slow': 'float-slow 6s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
};

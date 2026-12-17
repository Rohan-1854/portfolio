/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#0f0f0f', 900: '#161616', 800: '#1e1e1e', 700: '#2a2a2a', 600: '#3a3a3a', 500: '#555555' },
        sand: { 50: '#faf6ef', 100: '#f3ebdd', 200: '#e8dcc6', 300: '#d9c6a5', 400: '#c8aa7e', 500: '#b8925f', 600: '#9c7746' },
        clay: { 400: '#d08a6a', 500: '#bf6f4f' },
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        drift: {
          '0%,100%': { transform: 'translate(0,0) scale(1)' },
          '33%': { transform: 'translate(6%,-8%) scale(1.15)' },
          '66%': { transform: 'translate(-6%,6%) scale(0.9)' },
        },
      },
      animation: { marquee: 'marquee 40s linear infinite', drift: 'drift 22s ease-in-out infinite' },
    },
  },
  plugins: [],
};

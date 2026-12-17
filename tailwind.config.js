/** @type {import('tailwindcss').Config} */
// Colors come from CSS variables (see src/themes.css), so every theme can
// recolor the whole site. Names stay semantic: ink = surfaces, sand = text and
// accents, clay = secondary accent.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;
const scale = (prefix, steps) => Object.fromEntries(steps.map((s) => [s, v(`${prefix}-${s}`)]));

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: scale('ink', [950, 900, 800, 700, 600, 500]),
        sand: scale('sand', [50, 100, 200, 300, 400, 500, 600]),
        clay: scale('clay', [400, 500]),
        ok: v('easy'),
      },
      fontFamily: {
        display: ['var(--font-display)', '"Fraunces"', 'serif'],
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
        aurora: {
          '0%': { transform: 'translate(-10%, -5%) rotate(0deg) scale(1)' },
          '50%': { transform: 'translate(10%, 5%) rotate(180deg) scale(1.2)' },
          '100%': { transform: 'translate(-10%, -5%) rotate(360deg) scale(1)' },
        },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
        drift: 'drift 22s ease-in-out infinite',
        aurora: 'aurora 26s linear infinite',
      },
    },
  },
  plugins: [],
};

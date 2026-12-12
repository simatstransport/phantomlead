import plugin from 'tailwindcss/plugin';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        cinematic: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serifDisplay: ['"Cinzel"', 'serif'],
      },
      colors: {
        forest: {
          bg: '#0C1612',
          pine: '#16241E',
          elevated: '#1E3028',
          parchment: '#EAE6D8',
          muted: '#B5BCAD',
          dim: '#879688',
          gold: '#D4AF5A',
          'gold-soft': '#E2C275',
          'gold-deep': '#9A7422',
          ink: '#111111',
          'light-bg': '#F6F4EC',
          'light-card': '#FFFFFF',
          'light-ink': '#12211B',
        },
        cinema: {
          black: '#0C1612',
          dark: '#0C1612',
          panel: '#16241E',
          paper: '#EAE6D8',
          dim: '#B5BCAD',
          dimmer: '#879688',
          red: '#D4AF5A',
          'red-hot': '#E2C275',
          amber: '#E5A93B',
          gold: '#D4AF5A',
        },
        fincher: {
          obsidian: '#0C1612',
          gunmetal: '#16241E',
          steel: '#1E3028',
          border: 'rgba(234, 230, 216, 0.11)',
          'light-bg': '#F6F4EC',
          'light-panel': '#FFFFFF',
          'light-border': '#DDD7C5',
        },
        cyber: {
          50: '#fbf8ee',
          100: '#f5edd4',
          200: '#ebd8a6',
          300: '#e2c275',
          400: '#D4AF5A',
          500: '#C49A3E',
          600: '#9A7422',
          700: '#785819',
          800: '#5c4214',
          900: '#453211',
          neon: '#D4AF5A',
        },
        electric: {
          violet: '#8b5cf6',
          purple: '#a855f7',
          fuchsia: '#d946ef',
          pink: '#ec4899',
          indigo: '#6366f1',
          emerald: '#2BA876',
          amber: '#D4AF5A',
        }
      },
      boxShadow: {
        'glow-gold': '0 0 24px rgba(212, 175, 90, 0.30)',
        'glow-mint': '0 0 24px rgba(43, 168, 118, 0.28)',
        'glow-cyan': '0 0 24px rgba(212, 175, 90, 0.28)',
        'glow-indigo': '0 0 24px rgba(124, 131, 255, 0.28)',
        'glow-purple': '0 0 24px rgba(168, 85, 247, 0.28)',
        'glow-emerald': '0 0 24px rgba(43, 168, 118, 0.30)',
        'glow-amber': '0 0 24px rgba(212, 175, 90, 0.32)',
        'glass-card': '0 10px 30px rgba(6, 11, 9, 0.36)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float-slow': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s infinite linear',
        'glow-pulse': 'glowPulse 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: 0.4 },
          '50%': { opacity: 0.8 },
        }
      }
    },
  },
  plugins: [
    plugin(function ({ addVariant }) {
      // Enables `light:...` utility variants whenever <html class="light"> is active
      addVariant('light', 'html.light &');
    }),
  ],
}

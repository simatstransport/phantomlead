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
        obsidian: {
          bg: '#0A0F0D',
          surface: '#141C18',
          elevated: '#1B2621',
          frost: '#E3F2EC',
          muted: '#9BB5A9',
          dim: '#6F8B7E',
          mint: '#3DDC97',
          'mint-soft': '#5CE5AA',
          ink: '#111111',
        },
        cinema: {
          black: '#0A0F0D',
          dark: '#0A0F0D',
          panel: '#141C18',
          paper: '#E3F2EC',
          dim: '#9BB5A9',
          dimmer: '#6F8B7E',
          red: '#3DDC97',
          'red-hot': '#5CE5AA',
          amber: '#FFB020',
          gold: '#D4AF5A',
        },
        fincher: {
          obsidian: '#0A0F0D',
          gunmetal: '#141C18',
          steel: '#1B2621',
          border: 'rgba(227, 242, 236, 0.09)',
          'light-bg': '#F4F9F6',
          'light-panel': '#FFFFFF',
          'light-border': '#DCE7E1',
        },
        cyber: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#3DDC97',
          500: '#27C483',
          600: '#18A86B',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          neon: '#3DDC97',
        },
        electric: {
          violet: '#8b5cf6',
          purple: '#a855f7',
          fuchsia: '#d946ef',
          pink: '#ec4899',
          indigo: '#6366f1',
          emerald: '#3DDC97',
          amber: '#FFB020',
        }
      },
      boxShadow: {
        'glow-mint': '0 0 24px rgba(61, 220, 151, 0.32)',
        'glow-cyan': '0 0 24px rgba(34, 195, 230, 0.32)',
        'glow-indigo': '0 0 24px rgba(124, 131, 255, 0.32)',
        'glow-purple': '0 0 24px rgba(168, 85, 247, 0.32)',
        'glow-pink': '0 0 24px rgba(236, 72, 153, 0.32)',
        'glow-emerald': '0 0 24px rgba(61, 220, 151, 0.35)',
        'glow-amber': '0 0 24px rgba(255, 176, 32, 0.35)',
        'glass-card': '0 8px 28px rgba(4, 8, 6, 0.32)',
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
          '0%, 100%': { opacity: '0.45' },
          '50%': { opacity: '0.85' },
        }
      }
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      addVariant('light', 'html.light &');
    }),
  ],
};

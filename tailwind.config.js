/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0B101B',
        panel: '#111827',
        'panel-light': '#151D2E',
        'panel-card': '#162032',
        border: '#1E293B',
        'border-light': '#2A374A',
        primary: {
          DEFAULT: '#00B074',
          hover: '#059669',
          light: '#86EFAC',
          dark: '#064E3B',
        },
        danger: {
          DEFAULT: '#EF4444',
          hover: '#DC2626',
          light: '#F87171',
          bg: '#451A1A',
        },
        amber: {
          DEFAULT: '#F59E0B',
          light: '#FCD34D',
          bg: '#3D2808',
        },
        accent: {
          blue: '#3B82F6',
          purple: '#8B5CF6',
        },
        text: {
          primary: '#F8FAFC',
          secondary: '#94A3B8',
          muted: '#64748B',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      }
    },
  },
  plugins: [],
}

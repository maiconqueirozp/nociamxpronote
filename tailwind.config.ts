import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        nx: {
          bg: 'var(--nx-bg)',
          panel: 'var(--nx-panel)',
          panel2: 'var(--nx-panel2)',
          text: 'var(--nx-text)',
          muted: 'var(--nx-muted)',
          line: 'var(--nx-line)',
          glow: 'var(--nx-glow)',
          accent: 'var(--nx-accent)',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Consolas', 'Monaco', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 5px var(--nx-glow)' },
          '50%': { boxShadow: '0 0 20px var(--nx-glow), 0 0 40px var(--nx-glow)' },
        },
        'slide-in': {
          from: { opacity: '0', transform: 'translateY(-4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'scan': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'slide-in': 'slide-in 0.2s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
        'scan': 'scan 4s linear infinite',
      },
    },
  },
  plugins: [],
}

export default config

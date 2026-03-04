/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ['Plus Jakarta Sans', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        'bg-primary': '#080D1A',
        'bg-secondary': '#0D1526',
        'bg-card': '#111C35',
        'accent-blue': '#4F8EF7',
        'accent-green': '#10CF7A',
        'accent-red': '#F05252',
        'accent-amber': '#F59E0B',
        'accent-purple': '#A78BFA',
        'border-subtle': 'rgba(79, 142, 247, 0.12)',
        'text-primary': '#E2E8F0',
        'text-secondary': '#94A3B8',
        'text-muted': '#475569',
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '20px',
      },
      boxShadow: {
        'glow-blue': '0 0 24px rgba(79, 142, 247, 0.25)',
        'glow-green': '0 0 24px rgba(16, 207, 122, 0.25)',
        'glow-red': '0 0 24px rgba(240, 82, 82, 0.25)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.25)',
        'card-hover': '0 12px 40px rgba(0, 0, 0, 0.35)',
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards',
        'fade-in': 'fadeIn 0.5s ease forwards',
        'pulse-ring': 'pulse-ring 2s infinite',
        'pulse-red': 'pulse-red 1.5s infinite',
        'glow': 'glow-blue 3s ease-in-out infinite',
        'float': 'float 4s ease-in-out infinite',
        'shimmer': 'shimmer 2s infinite',
        'marquee': 'marquee 30s linear infinite',
        'scanline': 'scanline 2s linear infinite',
      },
      backdropBlur: {
        xs: '4px',
      },
      maxWidth: {
        '8xl': '88rem',
      },
    },
  },
  plugins: [],
};
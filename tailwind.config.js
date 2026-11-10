/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F5F5F4',
        card: '#FFFFFF',
        plum: {
          DEFAULT: '#4B355A',
          dark: '#3A2846',
          light: '#5D4370',
          subtle: '#F4EFF7',
        },
        tangerine: {
          DEFAULT: '#F59E42',
          light: '#F79433',
          dark: '#E08728',
          subtle: '#FFF6ED',
        },
        obsidian: {
          DEFAULT: '#18181B',
          surface: '#27272A',
        },
        badge: {
          red: '#E14942',
          green: '#10B981',
          amber: '#F59E0B',
        }
      },
      borderRadius: {
        '32': '32px',
        '24': '24px',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(0,0,0,0.03)',
        'float': '0 10px 30px rgba(0,0,0,0.06)',
        'modal': '0 20px 50px rgba(0,0,0,0.15)',
      }
    },
  },
  plugins: [],
}


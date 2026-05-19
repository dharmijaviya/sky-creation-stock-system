/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef5ff',
          100: '#dbeafe',
          200: '#bfd6ff',
          300: '#8fb0ff',
          400: '#4f7dff',
          500: '#295ff0',
          600: '#1f4ed8',
          700: '#1e40af',
          800: '#19357e',
          900: '#10234d',
          950: '#081225'
        }
      },
      boxShadow: {
        soft: '0 10px 30px rgba(15, 23, 42, 0.08)',
        glow: '0 0 0 1px rgba(41, 95, 240, 0.15), 0 20px 40px rgba(41, 95, 240, 0.12)'
      }
    }
  },
  plugins: []
};

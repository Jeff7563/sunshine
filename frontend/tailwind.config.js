/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff8f1',
          100: '#ffedd5',
          200: '#ffd6a5',
          300: '#ffb86c',
          400: '#ff9100',
          500: '#ff6200',
          600: '#e55800',
          700: '#bf4a00',
          800: '#993b00',
          900: '#7a2f00',
          950: '#4a1c00',
        },
      },
      fontFamily: {
        sans: ['Kanit', 'sans-serif'],
      },
    },
  },
  plugins: [],
  corePlugins: {
    preflight: true,
  },
}
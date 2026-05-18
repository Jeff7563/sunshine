/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
        },

        neutralTrue: {
          50: "#f8f9fb",
          100: "#eef0f3",
          200: "#dde1e7",
          300: "#c5ccd6",
          400: "#9aa3b2",
          500: "#6b7280",
          600: "#4b5563",
          700: "#374151",
          800: "#1f2937",
          900: "#111827",
        },

        uiukh: {
          bg: "#ffffff",
          text: "#111111",
          textDark: "#1f2937",
          textGray: "#6b7280",
          hover: "#f97316",
        },
      },

      fontFamily: {
        sans: ["Kanit", "sans-serif"],
      },
      fontWeight: {
        black: "500",
        extrabold: "600",
      },
    },
  },

  plugins: [],

  corePlugins: {
    preflight: true,
  },
};
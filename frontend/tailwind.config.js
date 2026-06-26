/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      // ─── McLaren Color System (70/20/5/5) ───────────────────────────────
      colors: {
        // Dynamic Primary Color (Loaded from Backend Web Setting)
        primary: {
          50: 'rgb(var(--color-primary-50-rgb) / <alpha-value>)',
          100: 'rgb(var(--color-primary-100-rgb) / <alpha-value>)',
          200: 'rgb(var(--color-primary-200-rgb) / <alpha-value>)',
          300: 'rgb(var(--color-primary-300-rgb) / <alpha-value>)',
          400: 'rgb(var(--color-primary-400-rgb) / <alpha-value>)',
          500: 'rgb(var(--color-primary-500-rgb) / <alpha-value>)',
          600: 'rgb(var(--color-primary-600-rgb) / <alpha-value>)',
          700: 'rgb(var(--color-primary-700-rgb) / <alpha-value>)',
          800: 'rgb(var(--color-primary-800-rgb) / <alpha-value>)',
          900: 'rgb(var(--color-primary-900-rgb) / <alpha-value>)',
          text: 'var(--color-primary-text)',
        },

        // Primary Brand (Orange — 20% usage, accent/buttons/active)
        brand: {
          50: "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#f97316",  // ← Main orange
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
        },
        orangeUKH: '#f97316',

        // Deep Black (5% — headers, nav, table headers)
        ink: {
          DEFAULT: '#0A0A0A',
          soft:    '#111111',
          muted:   '#1a1a1a',
        },

        // Neutral Gray (5% — subtext, borders, disabled)
        sub: {
          DEFAULT: '#9CA3AF',
          light:   '#E5E7EB',
          lighter: '#F3F4F6',
          border:  '#E5E7EB',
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

        // ─── Status Colors (muted / on-tone — ไม่ฉูด) ─────────────────────
        status: {
          // รอดำเนินการ / pending
          pending:    { bg: '#FEF3C7', text: '#92400E', border: '#FDE68A' },
          // สำเร็จ / completed / approved
          done:       { bg: '#D1FAE5', text: '#065F46', border: '#6EE7B7' },
          // ยกเลิก / cancelled
          cancel:     { bg: '#FFE4E6', text: '#9F1239', border: '#FECDD3' },
          // แบบร่าง / draft
          draft:      { bg: '#F3F4F6', text: '#374151', border: '#D1D5DB' },
          // อนุมัติแล้ว
          approved:   { bg: '#DBEAFE', text: '#1E40AF', border: '#BFDBFE' },
          // กำลังดำเนินการ
          inprogress: { bg: '#EDE9FE', text: '#5B21B6', border: '#DDD6FE' },
        },
      },

      // ─── Border Radius Scale (ERP UI — ไม่กลมเกินไป) ───────────────────
      borderRadius: {
        'none':  '0px',
        'sm':    '4px',
        'DEFAULT': '6px',
        'md':    '8px',    // ← form inputs, badges
        'lg':    '10px',   // ← buttons, small cards
        'xl':    '12px',   // ← cards, modals (main card radius)
        '2xl':   '16px',   // ← section wrappers (ใช้น้อยลง)
        '3xl':   '20px',   // ← reserved
        'full':  '9999px', // ← pills, tags
      },

      fontFamily: {
        sans: ["var(--font-family-base)", "Kanit", "sans-serif"],
      },

      // ─── Z-Index Layer System ──────────────────────────────────────────────
      // z-sticky z-navbar z-dropdown z-sheet z-sheet-content z-modal z-modal-content z-toast
      zIndex: {
        'sticky':        '100',
        'navbar':        '200',
        'dropdown':      '300',
        'sheet':         '400',
        'sheet-content': '401',
        'modal':         '500',
        'modal-content': '501',
        'toast':         '600',
      },

      // fontSize: ใช้ค่า Tailwind default (ไม่ override)
      // text-2xl = 24px, text-xl = 20px, text-base = 16px
      // ตรงกับ Typography system (ui-title / ui-section / ui-body)
    },
  },

  plugins: [],

  corePlugins: {
    preflight: true,
  },
};
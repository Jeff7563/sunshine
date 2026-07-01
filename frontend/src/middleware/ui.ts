export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

/**
 * Middleware Status UI "macro" (design tokens)
 * เปลี่ยนธีม/ขนาด/spacing ให้แก้ไฟล์นี้จุดเดียว
 */
export const mwUI = {
  page: {
    // slightly stronger background to avoid UI being "washed out"
    root: 'min-h-screen bg-gradient-to-br from-neutralTrue-50 via-neutralTrue-100 to-primary-100/40 text-ink',
    main: 'mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12',
    footer: 'border-t border-sub-border py-6 text-center',
    footerText: 'flex items-center justify-center gap-2 text-xs text-sub',
  },

  card: {
    // slightly darker border + stronger shadow for better separation from background
    base: 'rounded-2xl border border-neutralTrue-200 bg-white shadow-md',
    pad4: 'p-4',
    pad5: 'p-5',
  },

  button: {
    ghost: 'inline-flex items-center gap-2 rounded-xl border border-neutralTrue-200 bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-primary-300 hover:bg-neutralTrue-50 shadow-sm',
    pill: 'inline-flex items-center gap-2 rounded-xl border border-neutralTrue-200 bg-white px-3 py-2 text-xs font-semibold text-ink hover:border-primary-300 hover:bg-neutralTrue-50 shadow-sm',
    primary: 'inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2 text-sm font-semibold text-primary-text hover:bg-primary-600 shadow-md',
    primarySm: 'inline-flex items-center gap-2 rounded-xl bg-primary-500 px-3 py-2 text-xs font-semibold text-primary-text hover:bg-primary-600 shadow-md',
    link: 'inline-flex items-center gap-2 text-sm text-neutralTrue-600 transition-colors hover:text-ink',
  },

  text: {
    h1: 'text-3xl font-bold tracking-tight text-ink sm:text-4xl',
    h2: 'text-2xl font-bold text-ink sm:text-3xl',
    body: 'text-base leading-relaxed text-neutralTrue-700',
    sub: 'text-sm text-neutralTrue-600',
    microTitle: 'text-xs font-bold uppercase tracking-widest text-sub',
    cardTitle: 'text-sm font-semibold text-ink',
  },

  input: {
    search:
      'w-full rounded-2xl border border-sub-border bg-white py-4 pl-12 pr-12 text-base text-ink placeholder:text-sub focus:border-primary-500/60 focus:outline-none focus:ring-2 focus:ring-primary-500/20 shadow-sm',
  },
} as const;


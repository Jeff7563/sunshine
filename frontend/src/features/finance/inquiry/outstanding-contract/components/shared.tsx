import type { ReactNode } from 'react'

interface SectionBlockProps {
  title: string
  children: ReactNode
  className?: string
  noBorderTop?: boolean
}

export const SectionBlock = ({ title, children, className = '', noBorderTop }: SectionBlockProps) => (
  <div className={`${noBorderTop ? '' : 'border-t border-zinc-100'} ${className}`.trim()}>
    <div className="px-6 py-3 bg-gray-50/80 border-b border-zinc-100">
      <h2 className="text-sm font-bold text-zinc-800">{title}</h2>
    </div>
    <div className="p-6">{children}</div>
  </div>
)

/** @deprecated ใช้ SectionBlock แทน — คงไว้เพื่อ backward compat */
export const FieldsetSection = ({ title, children, className = '' }: SectionBlockProps) => (
  <SectionBlock title={title} className={className} noBorderTop>
    {children}
  </SectionBlock>
)

export const TABLE_TH =
  'px-4 py-3 text-sm font-bold text-gray-600 bg-gray-50 border-b border-r border-gray-200 last:border-r-0 whitespace-nowrap text-left align-middle'
export const TABLE_TD = 'px-4 py-2 text-sm text-gray-700 border-r border-gray-100 last:border-r-0 align-middle'
export const TABLE_TR = 'border-b border-gray-100 transition-colors even:bg-slate-50/50 hover:bg-primary-50/40'
export const TABLE_EMPTY =
  'px-6 py-12 text-center text-sm text-gray-400 bg-gray-50/50'

interface ReadOnlyFieldProps {
  label: string
  value: string | number
  highlight?: boolean
  className?: string
}

export const ReadOnlyField = ({ label, value, highlight, className = '' }: ReadOnlyFieldProps) => (
  <div className={`flex flex-col gap-1 min-w-0 ${className}`.trim()}>
    <label className="text-xs font-medium text-gray-600">{label}</label>
    <div
      className={`flex items-center px-3 py-2 border rounded-lg text-sm min-h-[42px] truncate ${
        highlight
          ? 'bg-rose-50 border-rose-200 text-rose-700 font-semibold'
          : 'bg-gray-50 border-gray-200 text-gray-700'
      }`}
    >
      {value || '—'}
    </div>
  </div>
)

interface ReadOnlyFieldRedLabelProps {
  label: string
  value: string | number
  highlight?: boolean
}

export const ReadOnlyFieldRedLabel = ({ label, value, highlight }: ReadOnlyFieldRedLabelProps) => (
  <div className="flex flex-col gap-1 min-w-0">
    <label className="text-xs font-bold text-rose-600">{label}</label>
    <div
      className={`flex items-center px-3 py-2 border rounded-lg text-sm min-h-[42px] truncate ${
        highlight
          ? 'bg-rose-50 border-rose-200 text-rose-700 font-semibold'
          : 'bg-gray-50 border-gray-200 text-gray-800'
      }`}
    >
      {value || '—'}
    </div>
  </div>
)

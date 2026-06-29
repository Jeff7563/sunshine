/** Compact form tokens — aligned with stock/design-standard-v4 (38px fields) */

export const INST_INPUT =
  'w-full h-[38px] px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500/10 outline-none transition-all text-sm bg-white font-normal';

export const INST_INPUT_RO =
  'w-full h-[38px] px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-normal cursor-default select-none';

export const INST_TEXTAREA =
  'w-full min-h-[72px] px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500/10 outline-none transition-all text-sm bg-white font-normal resize-none';

export const INST_TABLE_INPUT =
  'w-full h-[34px] px-2 py-1 rounded-md border border-slate-200 focus:border-primary-500 outline-none text-sm bg-white font-normal';

export const INST_INLINE_INPUT =
  'w-full h-[34px] px-2 py-1 rounded-md border border-slate-200 bg-white text-sm outline-none focus:border-primary-500 font-normal';

export const INST_TAB_ROOT = 'space-y-4';
export const INST_SECTION_TITLE =
  'text-sm font-semibold text-slate-800 border-b border-slate-100 pb-2 mb-3 flex items-center gap-2';
export const INST_GRID =
  'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-3';
export const INST_GRID_2 = 'grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-3';
export const INST_DIVIDER_SECTION = 'border-t border-slate-100 pt-3';
export const INST_FIELDSET = 'rounded-lg border border-slate-200 p-3 sm:p-4';
export const INST_FIELDSET_LEGEND = 'px-2 text-xs font-semibold text-slate-600';
export const INST_LOOKUP_BTN =
  'shrink-0 inline-flex h-[38px] w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-primary-300 hover:text-primary-600 transition-colors';

export const INST_SIDE_BTN =
  'inline-flex h-[38px] items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap';

/** @deprecated use INST_INPUT — alias for gradual migration */
export const inputCls = INST_INPUT;
export const readOnlyCls = INST_INPUT_RO;

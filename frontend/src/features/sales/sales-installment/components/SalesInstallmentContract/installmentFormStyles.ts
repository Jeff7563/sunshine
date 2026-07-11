/**
 * Tailwind class tokens สำหรับฟอร์ม installment (ความสูงช่อง ~38px)
 * ใช้ร่วมกันใน Contract tabs, conditions, และ CreditApproval
 * เพื่อให้ input / textarea / grid / ปุ่ม lookup หน้าตาเดียวกัน
 *
 * INST_INPUT      — ช่องกรอกปกติ
 * INST_INPUT_RO   — ช่องอ่านอย่างเดียว (พื้นเทา)
 * INST_TEXTAREA   — กล่องข้อความหลายบรรทัด
 * INST_INLINE_INPUT — ช่องในตาราง (เตี้ยกว่า)
 * INST_GRID       — จัดเรียงฟิลด์เป็นกริด responsive
 * INST_FIELDSET / INST_FIELDSET_LEGEND — กรอบกลุ่มฟิลด์
 * INST_LOOKUP_BTN / INST_SIDE_BTN — ปุ่มค้นหา / ปุ่มข้างฟิลด์
 */
export const INST_INPUT =
  'w-full h-[38px] px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500/10 outline-none transition-all text-sm bg-white font-normal';

export const INST_INPUT_RO =
  'w-full h-[38px] px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-normal cursor-default select-none';

export const INST_TEXTAREA =
  'w-full min-h-[72px] px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500/10 outline-none transition-all text-sm bg-white font-normal resize-none';

export const INST_INLINE_INPUT =
  'w-full h-[34px] px-2 py-1 rounded-md border border-slate-200 bg-white text-sm outline-none focus:border-primary-500 font-normal';

export const INST_GRID =
  'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-3';

export const INST_FIELDSET = 'rounded-lg border border-slate-200 p-3 sm:p-4';
export const INST_FIELDSET_LEGEND = 'px-2 text-xs font-semibold text-slate-600';
export const INST_LOOKUP_BTN =
  'shrink-0 inline-flex h-[38px] w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-primary-300 hover:text-primary-600 transition-colors';

export const INST_SIDE_BTN =
  'inline-flex h-[38px] items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap';

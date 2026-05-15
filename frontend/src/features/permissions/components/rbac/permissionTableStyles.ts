/** คลาสร่วมสำหรับตาราง Menu + API Permissions — กว้างพอ ไม่แออัด */
export const PERM_TABLE = 'w-full min-w-[52rem] border-separate border-spacing-0 text-sm';

export const PERM_MENU_COL = 'min-w-[11rem] w-[26%] px-4 py-3.5 text-left align-middle';

export const PERM_ACTION_COL = 'w-[5.5rem] min-w-[5.5rem] px-4 py-3.5 text-center align-middle whitespace-nowrap';

/** คอลัมน์ชื่อยาว (เห็นเมนู, ยกเลิก, Export, พิมพ์) */
export const PERM_ACTION_COL_WIDE = 'w-[7rem] min-w-[7rem] px-4 py-3.5 text-center align-middle whitespace-nowrap';

export const permActionColClass = (label: string) => {
  if (label.length >= 4 || label === 'Export') return PERM_ACTION_COL_WIDE;
  return PERM_ACTION_COL;
};

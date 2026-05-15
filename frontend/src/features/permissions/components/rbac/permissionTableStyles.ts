/** คลาสร่วมสำหรับตาราง Menu + API Permissions */
export const PERM_TABLE = 'w-full text-sm';

export const PERM_MENU_COL = 'px-3 py-2.5 text-left align-middle';

/** คอลัมน์สิทธิ์ — แคบพอดีตามเนื้อหา ไม่บังคับกว้าง */
export const PERM_ACTION_COL = 'w-px px-2.5 py-2.5 text-center align-middle whitespace-nowrap';

export const permActionColClass = (_label?: string) => PERM_ACTION_COL;

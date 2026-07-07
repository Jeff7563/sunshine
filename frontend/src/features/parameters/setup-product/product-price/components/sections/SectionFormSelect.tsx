/**
 * Component: Select dropdown แบบ native <select> สำหรับฟอร์ม section
 *
 * หน้าที่:
 * - แสดง label + select พร้อม placeholder (ใช้กับ options แบบง่าย)
 *
 * เชื่อมกับ:
 * - ใช้ใน section ต่างๆ ที่ยังไม่ได้เปลี่ยนเป็น InlineCreateSelect
 * - Layout: sectionLayout.ts (SECTION_SELECT_CLS)
 */
export const SECTION_SELECT_CLS =
  "w-full h-[42px] rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white";

interface SectionFormSelectProps {
  label: string;
  required?: boolean;
  placeholder?: string;
  value: number | null;
  options: { value: number; label: string }[];
  onChange: (value: number | null) => void;
}

const SectionFormSelect = ({
  label,
  required,
  placeholder = "เลือก...",
  value,
  options,
  onChange,
}: SectionFormSelectProps) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-medium text-gray-600">
      {label}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    <select
      className={SECTION_SELECT_CLS}
      value={value ?? ""}
      onChange={(e) => {
        const raw = e.target.value;
        onChange(raw === "" ? null : Number(raw));
      }}
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

export default SectionFormSelect;

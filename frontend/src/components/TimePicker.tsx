import { useState, useRef, useEffect } from "react";
import { FiClock } from "react-icons/fi";

interface CustomTimePickerProps {
  label: string;
  value: string; // รับค่ารูปแบบ "HH:mm" เช่น "08:30" หรือ "23:59"
  onChange: (value: string) => void;
  required?: boolean;
}

const CustomTimePicker = ({
  label,
  value,
  onChange,
  required = false,
}: CustomTimePickerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // แยกชั่วโมงกับนาทีออกจากค่าดั้งเดิมที่ส่งมา (ถ้าไม่มีให้ตั้งค่าเริ่มต้นเป็น 00:00)
  const [currentHour, currentMinute] = value ? value.split(":") : ["00", "00"];

  // 🌟 สร้าง Array ตัวเลือกชั่วโมงครบระบบ 24 ชม. (00 ถึง 23)
  const hours = Array.from({ length: 24 }, (_, i) =>
    String(i).padStart(2, "0"),
  );

  // 🌟 สร้าง Array ตัวเลือกนาทีแบบละเอียดครบถ้วน (00 ถึง 59)
  const minutes = Array.from({ length: 60 }, (_, i) =>
    String(i).padStart(2, "0"),
  );

  // ปิด Popover อัตโนมัติเมื่อคลิกนอกพื้นที่คอมโพเนนต์
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectHour = (hour: string) => {
    onChange(`${hour}:${currentMinute}`);
  };

  const handleSelectMinute = (minute: string) => {
    onChange(`${currentHour}:${minute}`);
  };

  return (
    <div className="flex flex-col gap-1.5 w-full relative" ref={containerRef}>
      {/* Label */}
      <label className="text-xs font-semibold text-gray-700 flex items-center gap-1">
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>

      {/* กล่องกดเปิดช่องเลือกเวลา */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-3 h-11 w-full bg-white border ${
          isOpen
            ? "border-primary-500 ring-2 ring-primary-100"
            : "border-gray-200"
        } rounded-xl px-4 shadow-sm cursor-pointer transition-all select-none`}
      >
        <FiClock
          className={`text-base ${isOpen ? "text-primary-500" : "text-gray-400"}`}
        />
        <span
          className={`text-sm font-medium ${value ? "text-gray-800" : "text-gray-400"}`}
        >
          {value || "เลือกเวลา..."}
        </span>
      </div>

      {/* หน้าต่างลอย Popover (Dropdown) */}
      {isOpen && (
        <div className="absolute top-[76px] left-0 z-50 w-64 bg-white border border-gray-100 rounded-2xl shadow-xl p-4 flex flex-col gap-3 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="grid grid-cols-2 gap-2 text-center text-[11px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-1.5">
            <div>ชั่วโมง</div>
            <div>นาที</div>
          </div>

          <div className="grid grid-cols-2 gap-2 h-56">
            {/* ช่องเลือกชั่วโมง (24 ชม.) */}
            <div className="overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
              <div className="flex flex-col gap-1">
                {hours.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => handleSelectHour(h)}
                    className={`py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                      currentHour === h
                        ? "bg-primary-500 text-white shadow-sm"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {h} น.
                  </button>
                ))}
              </div>
            </div>

            {/* ช่องเลือกนาที (00-59) */}
            <div className="overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
              <div className="flex flex-col gap-1">
                {minutes.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleSelectMinute(m)}
                    className={`py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                      currentMinute === m
                        ? "bg-gray-950 text-white shadow-sm"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {m} 
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ปุ่มตกลงเพื่อปิดหน้าต่าง */}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-full py-2 bg-primary-50 hover:bg-primary-100 text-primary-600 text-xs font-bold rounded-xl transition-colors text-center"
          >
            ตกลง
          </button>
        </div>
      )}
    </div>
  );
};

export default CustomTimePicker;

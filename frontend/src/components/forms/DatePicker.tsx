import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FiCalendar, FiChevronLeft, FiChevronRight, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { BodyText } from '../data-display/Typography';
import { useCanEditDate } from '@/regionAPI/auth/useCanEditDate';

interface DatePickerProps {
  label?: string;
  value: string; // รับ-ส่งค่าเป็นรูปแบบสากล "YYYY-MM-DD" เช่น "2026-05-23" หรือ "2026-05" ถ้าเป็นโหมดเดือน-ปี
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  viewMode?: 'date' | 'monthYear';
  yearMode?: 'be' | 'ce'; // 'be' = พ.ศ. (add 543), 'ce' = ค.ศ. (no conversion)
  displayFormat?: 'text' | 'DD/MM/YYYY';
  compact?: boolean;
  /**
   * เช็คสิทธิ์ RBAC action `EDIT_DATE` ของเมนูปัจจุบันก่อนให้แก้ค่า (เปิดเป็นค่าเริ่มต้นทุกช่องวันที่)
   * ส่ง false เพื่อยกเว้น เช่น ช่องกรองที่ทุกคนต้องใช้ได้
   */
  rbacEditDate?: boolean;
}

const DatePicker = ({ label, value, onChange, required = false, disabled = false, viewMode = 'date', yearMode = 'ce', displayFormat = 'DD/MM/YYYY', compact = false, rbacEditDate = true }: DatePickerProps) => {
  const canEditDate = useCanEditDate();
  if (rbacEditDate && !canEditDate) {
    disabled = true;
  }
  const [isOpen, setIsOpen] = useState(false);
  const [isYearMode, setIsYearMode] = useState(false); // 🌟 สเตทสำหรับสลับโหมดเลือกปี
  const containerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const yearListRef = useRef<HTMLDivElement>(null);
  const [dropdownStyles, setDropdownStyles] = useState<React.CSSProperties>({});

  // กำหนดวันที่ปัจจุบันเป็นหลักในการคำนวณหน้าปฏิทิน
  const initialDate = value ? new Date(value) : new Date();
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth()); // 0-11

  const monthsTh = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const daysShort = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

  // เจนรายการปีย้อนหลัง 200 ปี และล่วงหน้า 50 ปี
  const currentSystemYear = new Date().getFullYear();
  const yearsPast = 200;
  const yearsFuture = 50;
  const years = Array.from(
    { length: yearsPast + yearsFuture + 1 },
    (_, i) => currentSystemYear - yearsPast + i
  );

  // ปิดหน้าต่างปฏิทินเมื่อคลิกข้างนอก
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const isOutsideContainer = containerRef.current && !containerRef.current.contains(event.target as Node);
      const isOutsidePopup = popupRef.current && !popupRef.current.contains(event.target as Node);

      if (isOutsideContainer && isOutsidePopup) {
        setIsOpen(false);
        setIsYearMode(false); // รีเซ็ตโหมดกลับมาเป็นเลือกวันเสมอเวลาปิด
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // คำนวณตำแหน่งและปิดเมื่อมีการเลื่อน (Scroll)
  useEffect(() => {
    if (isOpen && containerRef.current) {
      const updatePosition = () => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();

        // คำนวณว่าปฏิทินควรอยู่บนหรือล่าง
        const spaceBelow = window.innerHeight - rect.bottom;
        const popupHeight = 350; // ความสูงปฏิทินโดยประมาณ

        const topPosition = spaceBelow < popupHeight && rect.top > popupHeight
          ? rect.top - popupHeight - 8
          : rect.bottom + 8;

        setDropdownStyles({
          position: 'fixed',
          top: topPosition,
          left: rect.left,
          zIndex: 99999,
        });
      };

      updatePosition();

      const handleScroll = (e: Event) => {
        // เลื่อนดูรายชื่อปีได้โดยไม่ปิดปฏิทิน
        if (popupRef.current && popupRef.current.contains(e.target as Node)) return;
        setIsOpen(false);
      };

      window.addEventListener('scroll', handleScroll, true);
      window.addEventListener('resize', updatePosition);

      return () => {
        window.removeEventListener('scroll', handleScroll, true);
        window.removeEventListener('resize', updatePosition);
      };
    }
  }, [isOpen]);

  // เลื่อน Scroll ไปยังปีที่เลือกอยู่โดยอัตโนมัติเมื่อเปิดโหมดเลือกปี
  useEffect(() => {
    if (isYearMode && yearListRef.current) {
      const selectedYearEl = yearListRef.current.querySelector('[data-selected="true"]');
      if (selectedYearEl) {
        selectedYearEl.scrollIntoView({ block: 'center', behavior: 'auto' });
      }
    }
  }, [isYearMode]);

  // อัปเดตหน้าปฏิทินให้ตรงกับค่า value ที่เปลี่ยนจากภายนอก
  useEffect(() => {
    if (value) {
      const d = new Date(value);
      setCurrentYear(d.getFullYear());
      setCurrentMonth(d.getMonth());
    }
  }, [value]);

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayIndex = getFirstDayOfMonth(currentYear, currentMonth);

const displayYear = (year: number) => (yearMode === 'ce' ? year : year + 543);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // เมื่อเลือกปีจากรายชื่อ Dropdown
  const handleSelectYear = (year: number) => {
    setCurrentYear(year);
    setIsYearMode(false); // สลับกลับมาหน้าปฏิทินวันปกติ
  };

  const handleSelectDay = (day: number) => {
    const selectedDate = new Date(currentYear, currentMonth, day);
    const yyyy = selectedDate.getFullYear();
    const mm = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const dd = String(selectedDate.getDate()).padStart(2, '0');

    onChange(`${yyyy}-${mm}-${dd}`);
    setIsOpen(false);
  };

  const handleSelectMonth = (monthIndex: number) => {
    const yyyy = currentYear;
    const mm = String(monthIndex + 1).padStart(2, '0');
    onChange(`${yyyy}-${mm}`);
    setIsOpen(false);
  };

const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return (viewMode === 'monthYear' ? 'เลือกเดือน/ปี...' : 'เลือกวันที่...');
    // If value is YYYY-MM, adding -01 prevents timezone issues
    const d = new Date(dateStr.length === 7 ? `${dateStr}-01` : dateStr);
    const displayY = yearMode === 'ce' ? d.getFullYear() : d.getFullYear() + 543;

    if (displayFormat === 'DD/MM/YYYY') {
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      if (viewMode === 'monthYear') return `${mm}/${displayY}`;
      return `${dd}/${mm}/${displayY}`;
    }

    const monthsShortTh = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    if (viewMode === 'monthYear') {
      return `${monthsShortTh[d.getMonth()]} ${displayY}`;
    }
    return `${d.getDate()} ${monthsShortTh[d.getMonth()]} ${displayY}`;
  };

  return (
    <div className="flex flex-col gap-1.5 w-full relative" ref={containerRef}>
      {/* Label */}
      {label && (<BodyText as="label" className="text-[13px] font-medium text-slate-700 block cursor-pointer px-0.5">
        {label}
        {required && <span className="text-rose-500 ml-1">*</span>}
      </BodyText>)}

      {/* กล่องอินพุตหน้าจอหลัก */}
      <div
        onClick={() => {
          if (!disabled) setIsOpen(!isOpen);
        }}
        className={`flex items-center gap-2 w-full bg-white border ${isOpen ? 'border-primary-500 ring-1 ring-primary-500/10' : 'border-slate-200'
          } ${disabled ? 'bg-slate-50 opacity-70 cursor-not-allowed' : 'cursor-pointer'} ${compact ? 'h-[38px] rounded-lg px-3 py-2' : 'rounded-lg px-4 py-2.5'} shadow-sm transition-all select-none text-sm font-normal text-slate-700 outline-none focus:border-primary-500`}
      >
        <FiCalendar className={`text-base ${isOpen ? 'text-primary-500' : 'text-gray-400'}`} />
        <span className={`text-xs font-normal ${value ? 'text-slate-700' : 'text-slate-400'}`}>
          {formatDisplayDate(value)}
        </span>
      </div>

      {/* 🌟 หน้าต่างลอยปฏิทิน Popover (ย้ายไปเรนเดอร์ใน body เพื่อแก้ปัญหาโดนการ์ดบัง) */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          ref={popupRef}
          style={dropdownStyles}
          className="w-72 bg-white border border-gray-100 rounded-xl shadow-2xl p-4 flex flex-col gap-4 animate-in fade-in duration-150 select-none"
        >

          {/* ส่วนหัวปฏิทิน: แสดงเดือน และปุ่มเลือกปี */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={isYearMode}
              className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors disabled:opacity-30"
            >
              <FiChevronLeft size={16} />
            </button>

            {/* ปุ่มกดเปิด-ปิด โหมดเลือกปี พ.ศ. */}
            <button
              type="button"
              onClick={() => setIsYearMode(!isYearMode)}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-gray-800 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <span>{monthsTh[currentMonth]} {displayYear(currentYear)}</span>
              {isYearMode ? <FiChevronUp size={14} className="text-primary-500" /> : <FiChevronDown size={14} className="text-gray-400" />}
            </button>

            <button
              type="button"
              onClick={handleNextMonth}
              disabled={isYearMode}
              className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors disabled:opacity-30"
            >
              <FiChevronRight size={16} />
            </button>
          </div>

          {/* 🌟 สลับมุมมองตามโหมด: ระหว่าง ตารางวันปกติ กับ ตารางรายชื่อปี */}
          {isYearMode ? (
            /* --- หน้าจอโหมดเลือกปี (Year Selector View) --- */
            <div
              ref={yearListRef}
              className="grid grid-cols-3 gap-2 min-h-[240px] max-h-[240px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent pb-2"
            >
              {years.map((y) => {
                const isSelectedYear = currentYear === y;
                return (
                  <button
                    key={y}
                    type="button"
                    data-selected={isSelectedYear}
                    onClick={() => handleSelectYear(y)}
                    className={`py-2 text-xs font-normal rounded-md transition-all ${isSelectedYear
                      ? 'bg-primary-500 text-white shadow-sm font-semibold'
                      : 'text-gray-600 hover:bg-primary-50 hover:text-primary-600'
                      }`}
                  >
                    {yearMode === 'ce' ? y : y + 543}
                  </button>
                );
              })}
            </div>
          ) : viewMode === 'monthYear' ? (
            /* --- หน้าจอโหมดเลือกเดือน (Month Selector View) --- */
            <div className="grid grid-cols-3 gap-2 min-h-[240px]">
              {monthsTh.map((month, index) => {
                const isSelected = value &&
                  new Date(value.length === 7 ? `${value}-01` : value).getMonth() === index &&
                  new Date(value.length === 7 ? `${value}-01` : value).getFullYear() === currentYear;

                return (
                  <button
                    key={`month-${index}`}
                    type="button"
                    onClick={() => handleSelectMonth(index)}
                    className={`py-3 px-2 text-xs font-normal rounded-md transition-all ${isSelected
                      ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20 font-semibold'
                      : 'text-gray-600 hover:bg-primary-50 hover:text-primary-600'
                      }`}
                  >
                    {month}
                  </button>
                );
              })}
            </div>
          ) : (
            /* --- หน้าจอโหมดปฏิทินวันปกติ (Default Calendar View) --- */
            <>
              {/* ส่วนชื่อวันในสัปดาห์ */}
              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                {daysShort.map((d, index) => (
                  <div key={d} className={index === 0 ? 'text-red-400' : ''}>
                    {d}
                  </div>
                ))}
              </div>

              {/* ส่วนตารางวัน */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {Array.from({ length: firstDayIndex }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}

                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const isSelected = value &&
                    new Date(value).getDate() === day &&
                    new Date(value).getMonth() === currentMonth &&
                    new Date(value).getFullYear() === currentYear;

                  return (
                    <button
                      key={`day-${day}`}
                      type="button"
                      onClick={() => handleSelectDay(day)}
                      className={`h-8 w-8 text-xs font-normal rounded-md flex items-center justify-center transition-all ${isSelected
                        ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20 font-semibold'
                        : 'text-gray-600 hover:bg-primary-50 hover:text-primary-600'
                        }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>,
        document.body
      )}
    </div>
  );
};

export default DatePicker;

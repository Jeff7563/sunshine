import React from 'react';
import thaiIdLogo from '../../assets/logo/ThaiID_logo.png';

export interface ThaiIDCardProps {
  idNumber: string | number | null;
  cardType?: string;
  firstNameEN: string;
  lastNameEN: string;
  birthDateEN: string;
  addressEN: string;
  issueDateEN: string;
  govOfficerEN: string;
  expiryDateEN: string;
  avatarUrl?: string; // รองรับรูปถ่ายจริง ถ้าไม่มีจะแสดงหุ่นเงาดำใส่สูทไทขาวตามรูปเป๊ะๆ
}

export const ThaiIDCard: React.FC<ThaiIDCardProps> = ({
  idNumber,
  cardType,
  firstNameEN,
  lastNameEN,
  birthDateEN,
  addressEN,
  issueDateEN,
  govOfficerEN,
  expiryDateEN,
  avatarUrl,
}) => {
  
  // ฟังก์ชันสเปซซิ่งเลขบัตรประชาชนให้ตรงกับ Format บนบัตร (0 0000 00000 00 0)
  const formatID = (num: string | number | null | undefined): string => {
    const raw = num == null ? '' : String(num);
    const cleaned = raw.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{1})(\d{4})(\d{5})(\d{2})(\d{1})$/);
    if (match) {
      return `${match[1]} ${match[2]} ${match[3]} ${match[4]} ${match[5]}`;
    }
    return raw;
  };

  const formatDateThaiBE = (dateStr: string): string => {
    if (!dateStr) return '';
    // รองรับรูปแบบ YYYY-MM-DD
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const [yearPart, monthPart, dayPart] = parts;
      if (!yearPart || !monthPart || !dayPart) return dateStr;

      const year = parseInt(yearPart, 10);
      const monthIdx = parseInt(monthPart, 10) - 1;
      const day = parseInt(dayPart, 10);
      const monthsTH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      if (monthIdx >= 0 && monthIdx < 12 && !isNaN(year)) {
        // วัน เดือน ปี แบบไทย (e.g. 21 ม.ค. 2549)
        return `${day} ${monthsTH[monthIdx]} ${year + 543}`;
      }
    }
    return dateStr;
  };

  const normalizedCardType = String(cardType ?? '').trim().toLowerCase();
  const cardTitle =
    normalizedCardType === 'passport'
      ? 'Passport'
      : normalizedCardType === 'aliencard' ||
          normalizedCardType === 'alien card' ||
          normalizedCardType === 'บัตรต่างด้าว'
        ? 'Non thai'
        : 'Thai National ID Card';

  return (
    <div className="relative w-[800px] h-[504px] bg-gradient-to-b from-[#bce2f3] via-[#e5f3f9] to-[#ffffff] rounded-2xl p-7 shadow-2xl border border-slate-300/60 select-none overflow-hidden font-sans text-slate-800">
      
      {/* ---------------- BACKGROUND GRAPHIC ---------------- */}
      {/* ลายเส้นเงาวัดพระแก้วด้านหลัง (ใช้ SVG วาดสดเพื่อให้เนียนและตรงตามรูป) */}
      <div className="absolute bottom-[133px] left-[147px] w-[347px] h-[133px] opacity-25 pointer-events-none z-0">
        <svg viewBox="0 0 300 100" fill="#0284c7" className="w-full h-full object-contain object-bottom">
          <path d="M10 100 L30 60 L40 60 L45 30 L50 60 L60 60 L80 100 M85 100 L95 40 L100 10 L105 40 L115 100 M130 100 L145 70 L150 20 L155 70 L170 100 M180 100 L190 50 L195 35 L200 50 L210 100" />
          <rect x="0" y="80" width="300" height="20" opacity="0.5" />
        </svg>
      </div>
      {/* เส้นขอบฟ้าไล่เฉดสีฟ้าอ่อนช่วงล่าง */}
      <div className="absolute bottom-0 left-0 right-0 h-[187px] bg-gradient-to-t from-[#cce9f5]/50 to-transparent pointer-events-none z-0" />

      {/* ---------------- HEADER SECTION ---------------- */}
      <div className="flex items-center justify-between relative z-10 pl-1">
        <div className="flex items-center space-x-5">
          {/* ตราครุฑพรีเมียมในวงกลม */}
          <div className=" w-100 h-100 bg-white/100 rounded-full p-0.5 border border-purple-400/30flex items-center justify-center backdrop-blur-xs">
            <img src={thaiIdLogo} alt="Thai ID Card Logo" className="w-16 h-16 object-contain" />
          </div>

          <div className="space-y-1">
            <h1 className="text-[40px] font-bold text-[#1e40af] tracking-wide font-serif leading-none">{cardTitle}</h1>
            <div className="flex items-center space-x-4 pt-1">
              <span className="text-[19px] font-bold text-[#1e40af] tracking-wide">Identification Number</span>
              <span className="text-[33px] font-mono font-bold text-slate-900 tracking-tight leading-none">
                {formatID(idNumber)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------- MAIN CONTENT SECTION ---------------- */}
      <div className="mt-5 flex justify-between items-start relative z-10 px-1">

        {/* ฝั่งซ้าย: บาร์โค้ด และ สมาร์ทชิป */}
        <div className="flex items-start space-x-4 mt-1">
          {/* Barcode แนวตั้งแบบละเอียด */}
          <div className="w-9 h-[207px] bg-white border border-slate-300/70 flex flex-col justify-between p-0.5 rounded-xs shadow-inner">
            {[...Array(32)].map((_, i) => (
              <div
                key={i}
                className="bg-slate-900 w-full"
                style={{ height: `${(i % 5 === 0 ? 4 : i % 3 === 0 ? 1.33 : 2.67)}px` }}
              />
            ))}
          </div>

          {/* Smart Chip ลายตรงตามบัตร */}
          <div className="w-[109px] h-[83px] bg-gradient-to-br from-[#fcd34d] via-[#fbbf24] to-[#d97706] rounded-xl border border-amber-700/40 shadow-md p-1 relative overflow-hidden mt-3">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#92400e_1px,transparent_1px),linear-gradient(to_bottom,#92400e_1px,transparent_1px)] bg-[size:17px_11px] opacity-20" />
            <div className="w-11 h-12 border border-amber-800/30 rounded-sm mx-auto my-1 bg-amber-500/15" />
          </div>
        </div>

        {/* ฝั่งกลาง: ข้อความรายละเอียดข้อมูลบุคคล (ตรงตามสเปกรูปภาพที่ไม่มีไอคอน) */}
        <div className="flex-1 ml-9 mt-4 space-y-3 text-[20px] font-bold text-[#1e3a8a]">

          {/* Name */}
          <div className="grid grid-cols-[147px_1fr] items-baseline">
            <span>Name</span>
            <span className="text-slate-900 uppercase font-extrabold tracking-wide pl-2">{firstNameEN}</span>
          </div>

          {/* Last Name */}
          <div className="grid grid-cols-[147px_1fr] items-baseline">
            <span>Last Name</span>
            <span className="text-slate-900 uppercase font-extrabold tracking-wide pl-2">{lastNameEN}</span>
          </div>

          {/* Date of Birth */}
          <div className="grid grid-cols-[147px_1fr] items-baseline">
            <span>Date of Birth</span>
            <span className="text-slate-900 font-mono tracking-wide pl-2">{formatDateThaiBE(birthDateEN)}</span>
          </div>

        </div>

        {/* ฝั่งขวา: รูปถ่ายบุคคลขอบเหลี่ยมตรง และสเกลความสูง */}
        <div className="flex flex-col items-center">
          <div className="relative w-[155px] h-[195px] bg-gradient-to-b from-white to-slate-100 border border-slate-300 shadow-sm overflow-hidden">

            {/* เส้นบอกระดับความสูงด้านหลัง */}
            <div className="absolute inset-0 flex flex-col justify-between py-5 text-[12px] font-mono font-bold text-slate-400/90 pointer-events-none z-0">
              <div className="w-full border-t border-slate-300/80 flex justify-between px-1"><span>180</span><span>180</span></div>
              <div className="w-full border-t border-slate-300/80 flex justify-between px-1"><span>170</span><span>170</span></div>
              <div className="w-full border-t border-slate-300/80 flex justify-between px-1"><span>160</span><span>160</span></div>
            </div>

            {/* ส่วนสลับรูปถ่าย หรือหุ่นจำลองสูทดำ/ไทขาวตามรูปเป๊ะๆ */}
            {avatarUrl ? (
              <img src={avatarUrl} alt="Identity" className="w-full h-full object-cover relative z-10" />
            ) : (
              /* เงาหุ่นคนสีเทาเข้มเกือบดำ ใส่เสื้อเชิ้ตขาว สูทดำ เนคไทขาว */
              <div className="w-full h-full flex items-end justify-center relative z-10 pt-8">
                <div className="w-[109px] h-[120px] bg-[#334155] rounded-t-full relative flex justify-center shadow-inner">
                  {/* หัวรูปทรงวงรีไข่ */}
                  <div className="w-20 h-20 bg-[#334155] rounded-full absolute -top-16" />
                  
                </div>
              </div>
            )}
          </div>

          {/* ตัวเลขประจำตัวใต้รูปภาพ */}
          <span className="text-[17px] font-mono font-bold text-slate-900 mt-2 tracking-tight">
            {formatID(idNumber)}
          </span>
        </div>

      </div>

      {/* ---------------- LOWER SECTION (ADDRESS BLOCK) ---------------- */}
      {/* ขยับส่วน Address ลงมาด้านล่างตามรูปภาพที่สอง แยกหัวข้อและเนื้อหาชัดเจน */}
      <div className="absolute bottom-[88px] left-8 right-8 z-10 text-[19px]">
        <div className="grid grid-cols-[113px_1fr] items-start">
          <span className="text-[#1e3a8a] font-bold">Address</span>
          <p className="text-slate-900 font-extrabold uppercase leading-snug tracking-wide pl-1">
            {addressEN}
          </p>
        </div>
      </div>

      {/* ---------------- FOOTER SECTION ---------------- */}
      {/* แถวล่างสุด: วันออกบัตร, ผู้รับรอง, วันหมดอายุ และโครงสร้างช่องว่าง */}
      <div className="absolute bottom-3 left-6 right-6 flex justify-between items-end text-[14px] font-bold z-10 border-t border-slate-300/40 pt-2">
        
        {/* Date of Issue */}
        <div className="flex flex-col">
          <span className="text-slate-900 font-mono tracking-wide leading-none">{formatDateThaiBE(issueDateEN)}</span>
          <span className="text-[#1e3a8a] text-[11px] font-bold uppercase mt-1 tracking-wider">Date of Issue</span>
        </div>

        {/* Gov. Officer */}
        <div className="flex flex-col items-center min-w-[140px]">
          <span className="text-slate-900 font-extrabold uppercase tracking-wide leading-none">{govOfficerEN}</span>
          <span className="text-[#1e3a8a] text-[11px] font-bold uppercase mt-1 tracking-wider">Gov. Officer</span>
        </div>

        {/* Date of Expiry */}
        <div className="flex flex-col items-end">
          <span className="text-slate-900 font-mono tracking-wide leading-none">{formatDateThaiBE(expiryDateEN)}</span>
          <span className="text-[#1e3a8a] text-[11px] font-bold uppercase mt-1 tracking-wider">Date of Expiry</span>
        </div>

      </div>

    </div>
  );
};
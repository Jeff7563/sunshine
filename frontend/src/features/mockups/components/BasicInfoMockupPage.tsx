// ใช้ ReactNode เพื่อรับ JSX จาก parent component มาแสดงใน section ที่กำหนด
import type { ReactNode } from 'react';
// ใช้ไอคอนสำหรับหัวข้อและ badge สถานะของหน้า mockup
import { TbChecklist, TbInfoCircle, TbLayoutList } from 'react-icons/tb';

// โครงข้อมูลของกล่องสถิติแต่ละใบในแถว summary
interface MockupStat {
    // ป้ายชื่อหัวข้อของสถิติ เช่น "ข้อมูลเบื้องต้น"
    label: string;
    // ค่าหลักที่ต้องการโชว์เด่นในกล่อง
    value: string;
    // คำอธิบายสั้นใต้ค่า เพื่อบอกความหมายหรือ next step
    note: string;
}

// props หลักที่หน้า parent ต้องส่งเข้ามาเพื่อประกอบหน้า mockup
interface BasicInfoMockupPageProps {
    // ชื่อหน้า (เช่น Sales Management)
    title: string;
    // คำอธิบายสั้นใต้ชื่อหน้า
    description: string;
    // ชื่อเมนูที่ใช้งานอยู่ เพื่อแสดงสถานะเมนู
    menuName: string;
    // รายการสถิติที่จะแสดงถัดจากกล่องสถานะเมนู
    stats: MockupStat[];
    // JSX ของฟอร์มข้อมูลเบื้องต้น (inject จากแต่ละหน้า)
    formSection: ReactNode;
    // JSX ของรายการตัวอย่าง (inject จากแต่ละหน้า)
    listSection: ReactNode;
}

// component กลางสำหรับหน้า mockup ข้อมูลเบื้องต้น
const BasicInfoMockupPage = ({
    // รับชื่อหน้า
    title,
    // รับคำอธิบายหน้า
    description,
    // รับชื่อเมนูปัจจุบัน
    menuName,
    // รับชุดสถิติ
    stats,
    // รับส่วนฟอร์มที่แต่ละหน้าเฉพาะทางส่งมา
    formSection,
    // รับส่วนรายการที่แต่ละหน้าเฉพาะทางส่งมา
    listSection,
}: BasicInfoMockupPageProps) => {
    // render โครงหลักของหน้า mockup
    return (
        // card หลักของหน้า
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 md:p-6 space-y-5">
            {/* ส่วนหัว: ชื่อหน้า + badge สถานะ mockup */}
            <div className="flex items-start justify-between gap-3 flex-wrap">
                {/* block ชื่อและคำอธิบาย */}
                <div>
                    {/* ชื่อหน้า */}
                    <h2 className="text-2xl font-bold text-zinc-900">{title}</h2>
                    {/* คำอธิบายหน้า */}
                    <p className="text-sm text-zinc-600 mt-1">{description}</p>
                </div>
                {/* badge บอกสถานะพร้อมใช้งานในระดับ mockup */}
                <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700 border border-orange-200">
                    <TbInfoCircle size={14} /> Mockup พร้อมใช้งาน
                </span>
            </div>

            {/* ส่วนสรุป: กล่องสถานะเมนู + กล่องสถิติที่ส่งเข้ามา */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* กล่องสถานะเมนู (คงที่ทุกหน้า) */}
                <article className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                    <p className="text-xs text-zinc-500">สถานะเมนู</p>
                    <p className="text-lg font-semibold text-zinc-900 mt-1">{menuName}</p>
                    <p className="text-xs text-zinc-500 mt-1">เชื่อม route และเปิดหน้าได้แล้ว</p>
                </article>
                {/* วน render กล่องสถิติที่ page ปลายทางกำหนดเอง */}
                {stats.map((item) => (
                    // ใช้ label เป็น key เพราะเป็นค่าที่ต้องไม่ซ้ำในชุดสถิติเดียวกัน
                    <article key={item.label} className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                        {/* ชื่อสถิติ */}
                        <p className="text-xs text-zinc-500">{item.label}</p>
                        {/* ค่าหลักของสถิติ */}
                        <p className="text-lg font-semibold text-zinc-900 mt-1">{item.value}</p>
                        {/* หมายเหตุของสถิติ */}
                        <p className="text-xs text-zinc-500 mt-1">{item.note}</p>
                    </article>
                ))}
            </div>

            {/* ส่วนฟอร์ม: แสดงโครงข้อมูลเบื้องต้นจาก page ปลายทาง */}
            <div className="rounded-xl border border-zinc-200 p-4 md:p-5 space-y-4">
                {/* หัวข้อส่วนฟอร์ม */}
                <h3 className="text-base font-semibold text-zinc-800 flex items-center gap-2">
                    <TbChecklist className="text-orange-500" size={18} /> ข้อมูลเบื้องต้น
                </h3>
                {/* จุดแทรกฟอร์มเฉพาะของแต่ละหน้า */}
                {formSection}
            </div>

            {/* ส่วนรายการ: แสดงตัวอย่างรายการจาก page ปลายทาง */}
            <div className="rounded-xl border border-zinc-200 p-4 md:p-5 space-y-3">
                {/* หัวข้อส่วนรายการ */}
                <h3 className="text-base font-semibold text-zinc-800 flex items-center gap-2">
                    <TbLayoutList className="text-orange-500" size={18} /> รายการตัวอย่าง (Mockup)
                </h3>
                {/* จุดแทรกรายการเฉพาะของแต่ละหน้า */}
                {listSection}
            </div>
        </section>
    );
};

// export default เพื่อให้เรียกใช้งาน component นี้ได้สะดวกจากหน้าอื่น
export default BasicInfoMockupPage;

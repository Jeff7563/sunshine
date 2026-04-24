// นำเข้า component กลางสำหรับประกอบหน้า mockup ข้อมูลเบื้องต้น
import BasicInfoMockupPage from '../components/BasicInfoMockupPage';

// ข้อมูลสถิติที่ต้องการแสดงในแถว summary ของหน้า Sales
const salesStats = [
    {
        label: 'ข้อมูลเบื้องต้น',
        value: 'พร้อมกรอก',
        note: 'ใช้เป็นโครงสำหรับพัฒนาต่อ API จริง',
    },
    {
        label: 'ขั้นตอนถัดไป',
        value: 'Integrate Backend',
        note: 'เชื่อม CRUD, ค้นหา และออกเอกสาร',
    },
];

// รายการ mockup ของงานขาย เพื่อแสดงตัวอย่างรูปแบบข้อมูลในอนาคต
const salesListItems = [
    '#SL-26040001 • ลูกค้า: สมชาย • ยอดสุทธิ 18,500 บาท',
    '#SL-26040002 • ลูกค้า: แก้วใจ • ยอดสุทธิ 12,900 บาท',
    '#SL-26040003 • ลูกค้า: วัฒนา • ยอดสุทธิ 9,700 บาท',
];

// หน้า mockup สำหรับเมนู Sales
const SalesBasicInfoMockupPage = () => {
    // ส่งข้อมูลเข้าคอมโพเนนต์กลาง พร้อมกำหนด form/list section เฉพาะงานขาย
    return (
        <BasicInfoMockupPage
            // ชื่อหัวข้อหลักของหน้า
            title="Sales Management"
            // คำอธิบายขอบเขตหน้าที่ของเมนูนี้
            description="หน้าข้อมูลเบื้องต้นสำหรับงานขาย พร้อมโครงข้อมูลและรายการตัวอย่าง"
            // ชื่อเมนูที่จะแสดงในกล่องสถานะ
            menuName="Sales"
            // ชุดสถิติของหน้า Sales
            stats={salesStats}
            // ส่วนฟอร์มข้อมูลเบื้องต้นสำหรับ Sales
            formSection={(
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* ฟิลด์เลขที่เอกสารขาย */}
                    <label className="block text-sm text-zinc-700">
                        เลขที่เอกสารขาย
                        <input className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2" placeholder="เช่น SL-26040001" />
                    </label>
                    {/* ฟิลด์ลูกค้า */}
                    <label className="block text-sm text-zinc-700">
                        ลูกค้า
                        <input className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2" placeholder="ชื่อลูกค้า" />
                    </label>
                    {/* ฟิลด์วันที่ขาย */}
                    <label className="block text-sm text-zinc-700">
                        วันที่ขาย
                        <input type="date" className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2" />
                    </label>
                    {/* ฟิลด์ประเภทการชำระเงิน */}
                    <label className="block text-sm text-zinc-700">
                        ประเภทการชำระเงิน
                        <select className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2">
                            <option>เงินสด</option>
                            <option>โอน</option>
                            <option>ผ่อนชำระ</option>
                        </select>
                    </label>
                    {/* ฟิลด์หมายเหตุ (ยาว) กินทั้งแถว */}
                    <label className="block text-sm text-zinc-700 md:col-span-2">
                        หมายเหตุ
                        <textarea className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2" rows={3} placeholder="รายละเอียดเพิ่มเติม" />
                    </label>
                </div>
            )}
            // ส่วนรายการตัวอย่างของ Sales
            listSection={(
                <div className="space-y-3">
                    {/* รายการเอกสารขายตัวอย่าง */}
                    <ul className="space-y-2">
                        {salesListItems.map((item) => (
                            <li key={item} className="rounded-lg bg-zinc-50 px-3 py-2 text-sm text-zinc-700">{item}</li>
                        ))}
                    </ul>
                    {/* ปุ่ม action ตัวอย่างของเมนูขาย */}
                    <div className="flex flex-wrap gap-2 pt-1">
                        <button type="button" className="rounded-lg bg-orange-500 px-3 py-2 text-sm text-white hover:bg-orange-600">บันทึกการขาย</button>
                        <button type="button" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50">พิมพ์เอกสาร</button>
                    </div>
                </div>
            )}
        />
    );
};

// export หน้า Sales mockup สำหรับ route /sales
export default SalesBasicInfoMockupPage;

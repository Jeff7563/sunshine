// นำเข้า component กลางสำหรับประกอบหน้า mockup ข้อมูลเบื้องต้น
import BasicInfoMockupPage from '../components/BasicInfoMockupPage';

// ข้อมูลสถิติที่ต้องการแสดงในแถว summary ของหน้า Products
const productStats = [
    {
        label: 'ข้อมูลเบื้องต้น',
        value: 'พร้อมกรอก',
        note: 'รองรับโครงเพิ่ม/แก้ไขข้อมูลสินค้า',
    },
    {
        label: 'ขั้นตอนถัดไป',
        value: 'Integrate Backend',
        note: 'เชื่อมหมวดสินค้า, ราคา และสถานะคงคลัง',
    },
];

// รายการสินค้า mockup เพื่อแสดงรูปแบบข้อมูลตัวอย่าง
const productListItems = [
    'PD-0001 • ผ้าเช็ดรถไมโครไฟเบอร์ • 120 บาท • สต็อก 24',
    'PD-0002 • น้ำยาทำความสะอาดโซ่ • 180 บาท • สต็อก 11',
    'PD-0003 • ชุดไฟเลี้ยว LED • 950 บาท • สต็อก 6',
];

// หน้า mockup สำหรับเมนู Products
const ProductsBasicInfoMockupPage = () => {
    // ส่งข้อมูลเข้าคอมโพเนนต์กลาง พร้อมกำหนด form/list section เฉพาะงานสินค้า
    return (
        <BasicInfoMockupPage
            // ชื่อหัวข้อหลักของหน้า
            title="Product Management"
            // คำอธิบายขอบเขตหน้าที่ของเมนูนี้
            description="หน้าข้อมูลเบื้องต้นสำหรับจัดการสินค้า พร้อมโครงสำหรับต่อยอดระบบจริง"
            // ชื่อเมนูที่จะแสดงในกล่องสถานะ
            menuName="Products"
            // ชุดสถิติของหน้า Products
            stats={productStats}
            // ส่วนฟอร์มข้อมูลเบื้องต้นสำหรับ Products
            formSection={(
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* ฟิลด์รหัสสินค้า */}
                    <label className="block text-sm text-zinc-700">
                        รหัสสินค้า
                        <input className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2" placeholder="เช่น PD-0001" />
                    </label>
                    {/* ฟิลด์ชื่อสินค้า */}
                    <label className="block text-sm text-zinc-700">
                        ชื่อสินค้า
                        <input className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2" placeholder="ชื่อสินค้า" />
                    </label>
                    {/* ฟิลด์หมวดสินค้า */}
                    <label className="block text-sm text-zinc-700">
                        หมวดสินค้า
                        <select className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2">
                            <option>อะไหล่</option>
                            <option>ของแถม</option>
                            <option>อุปกรณ์เสริม</option>
                        </select>
                    </label>
                    {/* ฟิลด์ราคาขาย */}
                    <label className="block text-sm text-zinc-700">
                        ราคาขาย
                        <input className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2" placeholder="0.00" />
                    </label>
                    {/* ฟิลด์รายละเอียดสินค้า (ยาว) กินทั้งแถว */}
                    <label className="block text-sm text-zinc-700 md:col-span-2">
                        รายละเอียดสินค้า
                        <textarea className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2" rows={3} placeholder="รายละเอียดสินค้า" />
                    </label>
                </div>
            )}
            // ส่วนรายการตัวอย่างของ Products
            listSection={(
                <div className="space-y-3">
                    {/* รายการสินค้า mockup */}
                    <ul className="space-y-2">
                        {productListItems.map((item) => (
                            <li key={item} className="rounded-lg bg-zinc-50 px-3 py-2 text-sm text-zinc-700">{item}</li>
                        ))}
                    </ul>
                    {/* ปุ่ม action ตัวอย่างของเมนูสินค้า */}
                    <div className="flex flex-wrap gap-2 pt-1">
                        <button type="button" className="rounded-lg bg-orange-500 px-3 py-2 text-sm text-white hover:bg-orange-600">บันทึกสินค้า</button>
                        <button type="button" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50">รีเฟรชรายการ</button>
                    </div>
                </div>
            )}
        />
    );
};

// export หน้า Products mockup สำหรับ route /products
export default ProductsBasicInfoMockupPage;

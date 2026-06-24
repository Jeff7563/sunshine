import { Shield, Sparkles } from 'lucide-react';

export default function ExamplePage() {
  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary-500" />
            หน้าตัวอย่าง (Example Page)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            นี่คือหน้า Template เปล่าๆ ที่สร้างขึ้นมาเป็นตัวอย่างให้ดูว่าเริ่มต้นยังไงครับ
          </p>
        </div>
        <button className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-primary-text rounded-lg text-sm font-bold shadow-sm transition-all flex items-center gap-2">
          ปุ่มทดสอบ
        </button>
      </div>

      {/* Content Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">เนื้อหาหลัก</h2>
          <div className="h-64 bg-slate-50 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-slate-400">
            พื้นที่สำหรับใส่ตาราง กราฟ หรือแบบฟอร์ม
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Shield className="w-5 h-5 text-slate-400" />
            ข้อมูลเพิ่มเติม
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            คุณสามารถเขียนโค้ด React (TSX) เพิ่มเติมที่นี่ ดึงข้อมูลจาก API ฝั่ง Backend มาแสดงผลได้ตามต้องการเลยครับ
          </p>
          <div className="p-4 bg-primary-50 rounded-lg text-primary-800 text-xs leading-relaxed border border-primary-100">
            <strong>คำแนะนำ:</strong> ลองเอาไฟล์หน้านี้ไปแก้ไขต่อที่ <code>src/features/example/ExamplePage.tsx</code> ดูนะครับ
          </div>
        </div>
      </div>
    </div>
  );
}

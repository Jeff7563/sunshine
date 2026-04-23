import React, { useState } from 'react';
import type { IconType } from 'react-icons';
import Swal from 'sweetalert2';
import {
  LuSave,
  LuSettings,
  LuFileText,
  LuTruck,
  LuBox,
  LuCreditCard,
  LuScale,
  LuPercent,
  LuShoppingCart,
  LuReceipt,
  LuFileDiff,
} from 'react-icons/lu';

interface DocumentCode {
  id: number;
  label: string;
  code: string;
  run: boolean;
}

type DocumentCodesByTab = Record<string, DocumentCode[]>;

interface TabItem {
  id: string;
  label: string;
  icon: IconType;
}

const initialDocumentCodesByTab: DocumentCodesByTab = {
  transfer: [
    { id: 1, label: 'รหัสเอกสารโอนย้ายระหว่างสาขา', code: 'MT', run: true },
    { id: 2, label: 'รหัสเอกสารประวัติการโอนย้าย', code: 'MH', run: true },
    { id: 3, label: 'รหัสเอกสารรับคืนจากโอนย้าย', code: 'MR', run: true },
  ],
  'car-reg': [
    { id: 1, label: 'รหัสเอกสารจดทะเบียนรถใหม่', code: 'RG', run: true },
    { id: 2, label: 'รหัสเอกสารโอนทะเบียน', code: 'RT', run: true },
    { id: 3, label: 'รหัสเอกสารต่อภาษีทะเบียน', code: 'RV', run: true },
  ],
  stock: [
    { id: 1, label: 'รหัสเอกสารรับรถเข้าสต็อก', code: 'SR', run: true },
    { id: 2, label: 'รหัสเอกสารย้ายคลังสินค้า', code: 'SM', run: true },
    { id: 3, label: 'รหัสเอกสารปรับยอดสต็อก', code: 'SA', run: false },
  ],
  fine: [
    { id: 1, label: 'รหัสเอกสารเบี้ยปรับค้างชำระ', code: 'FP', run: true },
    { id: 2, label: 'รหัสเอกสารยกเว้นเบี้ยปรับ', code: 'FE', run: true },
    { id: 3, label: 'รหัสเอกสารปรับยอดเบี้ยปรับ', code: 'FA', run: false },
  ],
  cashier: [
    { id: 1, label: 'รหัสเอกสารเปิดเครื่องเก็บเงิน', code: 'CO', run: true },
    { id: 2, label: 'รหัสเอกสารปิดเครื่องเก็บเงิน', code: 'CC', run: true },
    { id: 3, label: 'รหัสเอกสารสรุปยอดเงินสด', code: 'CS', run: true },
  ],
  law: [
    { id: 1, label: 'รหัสเอกสารติดตามคดี', code: 'LT', run: true },
    { id: 2, label: 'รหัสเอกสารแจ้งดำเนินคดี', code: 'LN', run: true },
    { id: 3, label: 'รหัสเอกสารปิดคดี', code: 'LC', run: false },
  ],
  interest: [
    { id: 1, label: 'รหัสเอกสารกำหนดอัตราดอกเบี้ยใหม่', code: 'IN', run: true },
    { id: 2, label: 'รหัสเอกสารปรับอัตราดอกเบี้ยพิเศษ', code: 'IS', run: true },
    { id: 3, label: 'รหัสเอกสารยกเลิกอัตราดอกเบี้ย', code: 'IC', run: false },
  ],
  sales: [
    { id: 1, label: 'รหัสเอกสารอนุมัติการขาย', code: 'SP', run: true },
    { id: 2, label: 'รหัสเอกสารโปรโมชั่นการขาย', code: 'SM', run: true },
    { id: 3, label: 'รหัสเอกสารคืนยอดขาย', code: 'SR', run: false },
  ],
  receipt: [
    { id: 1, label: 'รหัสใบเสร็จรับเงินสด', code: 'RC', run: true },
    { id: 2, label: 'รหัสใบเสร็จรับเงินโอน', code: 'RT', run: true },
    { id: 3, label: 'รหัสใบเสร็จรับเงินเช็ค', code: 'RQ', run: false },
  ],
  tax: [
    { id: 1, label: 'รหัสนำหน้าใบกำกับเงินจอง', code: 'TR', run: true },
    { id: 2, label: 'รหัสนำหน้าใบกำกับขายสด', code: 'TC', run: true },
    { id: 3, label: 'รหัสนำหน้าใบกำกับขายไฟแนนซ์', code: 'TF', run: true },
    { id: 4, label: 'รหัสนำหน้าใบกำกับขายผ่อน', code: 'TH', run: true },
    { id: 5, label: 'รหัสนำหน้าใบกำกับค่างวด', code: 'TP', run: false },
    { id: 6, label: 'รหัสนำหน้าใบกำกับขายส่ง', code: 'TA', run: true },
    { id: 7, label: 'รหัสนำหน้าใบกำกับอุปกรณ์เสริม', code: 'TT', run: true },
    { id: 8, label: 'รหัสนำหน้าใบกำกับค่าอื่นๆ', code: 'TO', run: true },
    { id: 9, label: 'รหัสนำหน้าเอกสารหยุด Vat', code: 'SV', run: true },
    { id: 10, label: 'รหัสนำหน้าเอกสารยกเลิกหยุด Vat', code: 'CV', run: true },
    { id: 11, label: 'รหัสนำหน้าใบกำกับเงินมัดจำ', code: 'TV', run: true },
  ],
  debt: [
    { id: 1, label: 'รหัสใบลดหนี้ค่างวด', code: 'DN', run: true },
    { id: 2, label: 'รหัสใบลดหนี้ค่าส่วนลดพิเศษ', code: 'DS', run: true },
    { id: 3, label: 'รหัสใบลดหนี้ยกเลิกรายการ', code: 'DC', run: false },
  ],
};

const NumberSetup: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('tax');
  const [documentCodesByTab, setDocumentCodesByTab] =
    useState<DocumentCodesByTab>(initialDocumentCodesByTab);

  const tabs: TabItem[] = [
    { id: 'transfer', label: 'โอนย้าย/ประวัติ', icon: LuFileText },
    { id: 'car-reg', label: 'ทะเบียนรถ', icon: LuTruck },
    { id: 'stock', label: 'สต็อกรถ', icon: LuBox },
    { id: 'fine', label: 'เบี้ยปรับ', icon: LuCreditCard },
    { id: 'cashier', label: 'เครื่องเก็บเงิน', icon: LuReceipt },
    { id: 'law', label: 'กฎหมาย', icon: LuScale },
    { id: 'interest', label: 'อัตราดอกเบี้ย', icon: LuPercent },
    { id: 'sales', label: 'หมวดการขาย', icon: LuShoppingCart },
    { id: 'receipt', label: 'ใบเสร็จรับเงิน', icon: LuReceipt },
    { id: 'tax', label: 'ใบกำกับภาษี', icon: LuSettings },
    { id: 'debt', label: 'หมวดใบลดหนี้', icon: LuFileDiff },
  ];

  const activeTabLabel = tabs.find((tab) => tab.id === activeTab)?.label ?? '';
  const activeDocumentCodes = documentCodesByTab[activeTab] ?? [];

  const handleCodeChange = (id: number, newCode: string) => {
    setDocumentCodesByTab((prev) => ({
      ...prev,
      [activeTab]: (prev[activeTab] ?? []).map((item) =>
        item.id === id ? { ...item, code: newCode } : item,
      ),
    }));
  };

  const toggleRun = (id: number) => {
    setDocumentCodesByTab((prev) => ({
      ...prev,
      [activeTab]: (prev[activeTab] ?? []).map((item) =>
        item.id === id ? { ...item, run: !item.run } : item,
      ),
    }));
  };

  const handleSave = async () => {
    const hasInvalidCode = activeDocumentCodes.some(
      (item) => item.code.trim().length !== 2,
    );

    if (hasInvalidCode) {
      await Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ถูกต้อง',
        text: `กรุณากรอกรหัสเอกสารของหมวด ${activeTabLabel} ให้ครบ 2 ตัวอักษร`,
        confirmButtonText: 'ตกลง',
        confirmButtonColor: '#f97316',
      });
      return;
    }

    await Swal.fire({
      icon: 'success',
      title: 'บันทึกสำเร็จ',
      text: `บันทึกการตั้งค่าหมวด ${activeTabLabel} เรียบร้อยแล้ว`,
      confirmButtonText: 'รับทราบ',
      confirmButtonColor: '#f97316',
    });
  };

  return (
    <div className="m-4 min-h-screen w-full overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
        <div className="flex items-center gap-3 bg-orangeUKH p-4 text-white">
          <LuSettings size={24} />
          <h1 className="text-xl font-bold uppercase tracking-wide">Setup รหัสเอกสาร</h1>
        </div>

        <div className="flex flex-wrap border-b border-gray-200 bg-gray-50">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'border-orangeUKH bg-white text-orangeUKH'
                    : 'border-transparent text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                }`}
              >
                <TabIcon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-8 bg-[#fdfdfd] p-6 lg:grid-cols-12">
          <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm lg:col-span-8 lg:col-start-3">
            <p className="mb-3 text-sm font-semibold text-gray-600">หมวดปัจจุบัน: {activeTabLabel}</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
                    <th className="pb-3 font-semibold">ชื่อรายการเอกสาร</th>
                    <th className="w-24 pb-3 text-center font-semibold">รหัส</th>
                    <th className="w-24 pb-3 text-center font-semibold">Run</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {activeDocumentCodes.map((item) => (
                    <tr key={item.id} className="transition-colors hover:bg-orange-50/30">
                      <td className="py-2.5 text-sm font-medium text-gray-700">{item.label}</td>
                      <td className="py-2.5 text-center">
                        <input
                          type="text"
                          value={item.code}
                          onChange={(e) => handleCodeChange(item.id, e.target.value.toUpperCase())}
                          maxLength={2}
                          className="w-12 rounded border border-gray-300 p-1 text-center text-sm font-bold text-orangeUKH outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-orange-500"
                        />
                      </td>
                      <td className="py-2.5 text-center">
                        <button
                          onClick={() => toggleRun(item.id)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                            item.run ? 'bg-green-500' : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              item.run ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] font-bold uppercase text-white">
                            {item.run ? <span className="ml-[-18px]">Y</span> : <span className="ml-[18px]">N</span>}
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {activeDocumentCodes.length === 0 && (
                    <tr>
                      <td className="py-4 text-center text-sm text-gray-500" colSpan={3}>
                        ยังไม่มีข้อมูลเอกสารสำหรับหมวดนี้
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-4 p-4 sm:flex-row">
          <button
            onClick={handleSave}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-orangeUKH px-6 py-2.5 font-bold text-white shadow-md shadow-orange-200 transition-all active:scale-95 hover:bg-orange-600 sm:w-32"
          >
            <LuSave size={18} />
            บันทึก
          </button>
        </div>
    </div>
  );
};

export default NumberSetup;
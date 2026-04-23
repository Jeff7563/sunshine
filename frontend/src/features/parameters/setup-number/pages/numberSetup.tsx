import React, { useState, ChangeEvent } from 'react';
import IsActive from '../../setup-product/shared/components/isActive';

// กำหนด Interface สำหรับข้อมูลตั้งค่า
interface DocConfig {
  branchCode: string;
  docCode: string;
  yearType: string;
  digitCount: number;
  isActive: boolean;
}

const NumberSetup: React.FC = () => {
  // State พร้อมการระบุ Type
  const [config, setConfig] = useState<DocConfig>({
    branchCode: '001',
    docCode: 'INV',
    yearType: '69', // ตัวอย่างปี 2569
    digitCount: 4,
    isActive: true,
  });

  // Handler สำหรับการเปลี่ยนแปลง Input
  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]: name === 'docCode' ? value.toUpperCase() : value
    }));
  };

  // Logic การคำนวณ Preview: [สาขา][ปี][รหัสเอกสาร][เลขรัน]
//   const generatePreview = (): string => {
//     const { branchCode, yearType, docCode, digitCount } = config;
//     const runningNum = '1'.padStart(digitCount, '0');
//     return `${branchCode}${yearType}${docCode}${runningNum}`;
//   };

  return (
    <div className="p-6 bg-gray-50 min-h-screen font-sans">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 tracking-tight">
              ตั้งค่าเลขที่เอกสาร
            </h2>
            <p className="text-gray-500 text-sm">กำหนดโครงสร้างรหัสเอกสารอัตโนมัติของระบบ Sunshine</p>
          </div>
          
        </div>

        {/* Live Preview Card
        <div className="bg-slate-800 rounded-2xl p-8 mb-8 shadow-xl border-b-4 border-orange-500 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-6xl font-bold text-white select-none">
            {config.docCode}
          </div>
          <p className="text-orange-400 text-xs font-bold mb-2 uppercase tracking-widest">Example Output</p>
          <h3 className="text-4xl font-mono font-black text-white tracking-[0.2em]">
            {generatePreview()}
          </h3>
        </div> */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form Area */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                
                {/* รหัสสาขา */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">รหัสสาขา</label>
                  <input 
                    name="branchCode"
                    type="text" 
                    value={config.branchCode}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all font-mono"
                    placeholder="001"
                  />
                </div>

                {/* ปี (2 หลัก) */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">ปี (YY)</label>
                  <input 
                    name="yearType"
                    type="text" 
                    maxLength={2}
                    value={config.yearType}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all font-mono text-blue-600"
                    placeholder="เช่น 69"
                  />
                </div>

                {/* รหัสเอกสาร */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">รหัสเอกสาร </label>
                  <input 
                    name="docCode"
                    type="text" 
                    value={config.docCode}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all font-mono uppercase text-orange-600 font-bold"
                  />
                </div>

                {/* จำนวนหลัก */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">จำนวนเลข Running</label>
                  <select 
                    name="digitCount"
                    value={config.digitCount}
                    onChange={(e) => setConfig(prev => ({ ...prev, digitCount: Number(e.target.value) }))}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                  >
                    <option value={3}>3 หลัก (001)</option>
                    <option value={4}>4 หลัก (0001)</option>
                    <option value={5}>5 หลัก (00001)</option>
                  </select>
                </div>

              </div>
            </div>
          </div>

          {/* Sidebar Actions */}
          <div className="space-y-4">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h4 className="font-bold text-gray-800 mb-4"></h4>
              
            <div className='p-4'>
                <IsActive/>
            </div>

              <button className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold shadow-lg shadow-orange-200 transition-all hover:-translate-y-1 active:translate-y-0">
                บันทึกการตั้งค่า
              </button>
              
              
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NumberSetup;
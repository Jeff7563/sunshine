import React from 'react';
import { TbX, TbFileInvoice, TbCar, TbCalendar, TbMapPin, TbUser, TbCurrencyBaht, TbBuilding } from 'react-icons/tb';

interface ContractDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContractDetailsModal: React.FC<ContractDetailsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const mockDetails = {
    branch: 'สำนักงานใหญ่',
    contractNo: 'CON-001',
    customerCode: 'CUS-001',
    customerName: 'สมชาย ใจดี',
    saleDate: '15/05/2026',
    salePrice: 55000,
    tsale: 55000,
    chassisNo: 'CH-99991',
    engineNo: 'EG-77721',
    refNo: 'REF-001',
    brand: 'Honda',
    model: 'Wave 125i',
    type: 'รถจักรยานยนต์',
    color: 'แดง-ดำ',
    productType: 'MC (รถจักรยานยนต์)',
    condition: 'ใหม่ (N)'
  };

  const formatCurrency = (val: number) => 
    val.toLocaleString('th-TH', { style: 'currency', currency: 'THB', minimumFractionDigits: 0 });

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative bg-gradient-to-b from-zinc-50 to-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-300 border border-zinc-200/50">
        
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-zinc-100 bg-white/50 backdrop-blur-sm rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-50 to-primary-100 text-primary-600 flex items-center justify-center border border-primary-200/50 shadow-inner">
              <TbFileInvoice size={22} />
            </div>
            <div>
              <h2 className="text-lg font-black text-zinc-850 tracking-tight">
                ข้อมูลรายละเอียดสัญญาและตัวรถ
              </h2>
              <p className="text-xs text-zinc-500 font-medium mt-0.5">
                รหัสอ้างอิงสัญญาเลขที่: <span className="font-bold text-zinc-700">{mockDetails.contractNo}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-zinc-150 text-zinc-400 hover:text-zinc-750 flex items-center justify-center transition-all duration-200 border border-transparent hover:border-zinc-200/50"
          >
            <TbX size={18} />
          </button>
        </div>

        {/* Body - Combined Information Cards */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left Column Card: Contract Details */}
            <div className="bg-white rounded-2xl border border-zinc-200/60 p-6 shadow-sm hover:shadow transition-all duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
              <div className="flex items-center gap-2 mb-5 pb-3 border-b border-zinc-100">
                <TbFileInvoice className="text-primary-500 w-5 h-5" />
                <h3 className="text-sm font-bold text-zinc-800">ข้อมูลรายละเอียดสัญญา</h3>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">เลขที่สัญญา</span>
                  <span className="text-sm font-semibold text-zinc-700 font-mono">{mockDetails.contractNo}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">สาขาที่ทำสัญญา</span>
                  <span className="text-sm font-semibold text-zinc-700">{mockDetails.branch}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">วันที่ขาย</span>
                  <span className="text-sm font-semibold text-zinc-700">{mockDetails.saleDate}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">รหัสลูกค้า</span>
                  <span className="text-sm font-semibold text-zinc-700 font-mono">{mockDetails.customerCode}</span>
                </div>
                <div className="space-y-1 sm:col-span-2 bg-zinc-50/50 p-2.5 rounded-xl border border-zinc-100">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">ชื่อลูกค้า</span>
                  <span className="text-sm font-bold text-zinc-800">{mockDetails.customerName}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">ราคาขายรวมภาษี</span>
                  <span className="text-sm font-bold text-primary-600">{formatCurrency(mockDetails.salePrice)}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">ยอดจัด TSALE</span>
                  <span className="text-sm font-bold text-primary-600">{formatCurrency(mockDetails.tsale)}</span>
                </div>
              </div>
            </div>

            {/* Right Column Card: Vehicle Details */}
            <div className="bg-white rounded-2xl border border-zinc-200/60 p-6 shadow-sm hover:shadow transition-all duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
              <div className="flex items-center gap-2 mb-5 pb-3 border-b border-zinc-100">
                <TbCar className="text-cyan-500 w-5 h-5" />
                <h3 className="text-sm font-bold text-zinc-800">รายละเอียดตัวรถ</h3>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
                <div className="space-y-1 sm:col-span-2">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">ยี่ห้อ / รุ่น</span>
                  <span className="text-sm font-bold text-zinc-800">{mockDetails.brand} {mockDetails.model}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">เลขตัวถัง</span>
                  <span className="text-sm font-semibold text-zinc-700 font-mono">{mockDetails.chassisNo}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">เลขเครื่องยนต์</span>
                  <span className="text-sm font-semibold text-zinc-700 font-mono">{mockDetails.engineNo}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">สีตัวรถ</span>
                  <span className="text-sm font-semibold text-zinc-700">{mockDetails.color}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">ประเภทรถ</span>
                  <span className="text-sm font-semibold text-zinc-700">{mockDetails.type}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">ประเภทสินค้า</span>
                  <span className="text-sm font-semibold text-zinc-700 font-mono">{mockDetails.productType}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">สภาพรถ</span>
                  <span className="text-sm font-semibold text-zinc-700">{mockDetails.condition}</span>
                </div>
              </div>
            </div>
            
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-zinc-100 bg-zinc-50/50 rounded-b-3xl flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white border border-zinc-200 text-zinc-700 text-sm font-bold hover:bg-zinc-50 hover:border-zinc-350 transition-all shadow-sm active:scale-95"
          >
            ปิดหน้าต่าง
          </button>
        </div>

      </div>
    </div>
  );
};

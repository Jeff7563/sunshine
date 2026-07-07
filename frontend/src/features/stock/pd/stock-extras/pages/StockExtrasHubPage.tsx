import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, BodyText, SectionTitle, ScrollToTop } from '@/components';
import { 
  TbGridDots, 
  TbEdit, 
  TbArrowsExchange, 
  TbClipboardList,
  TbChevronRight,
  TbLayoutGrid,
  TbList,
  TbEye,
  TbArrowRight,
  TbSearch
} from 'react-icons/tb';

const extrasMenuItems = [
  {
    title: 'แก้ไขรายละเอียดรถ',
    description: 'ปรับปรุงข้อมูลจำเพาะทางเทคนิค เช่น รุ่นสินค้าย่อย สีรถ และขนาดกระบอกสูบให้ถูกต้องตามใบรับรถจริง',
    icon: TbEdit,
    path: '/stock/vehicle-edit/detail',
    colorHex: '#3b82f6', // Blue
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-600',
    borderClass: 'border-blue-100',
    glow: 'rgba(59, 130, 246, 0.12)',
    actionLabel: 'เข้าจัดการรายละเอียดรถ',
    isLog: false
  },
  {
    title: 'โยกรถ (ย้ายคลัง/สาขา)',
    description: 'โยกย้ายรถยนต์ระหว่างคลังสินค้าหรือสาขาแบบเร่งด่วน โดยอ้างอิงใบสั่งโยกย้าย',
    icon: TbArrowsExchange,
    path: '/stock/vehicle-shift',
    colorHex: '#10b981', // Emerald
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-600',
    borderClass: 'border-emerald-100',
    glow: 'rgba(16, 185, 129, 0.12)',
    actionLabel: 'ดำเนินการโยกรถ',
    isLog: false
  },
  {
    title: 'แก้ไขหมายเลขตัวถัง',
    description: 'เปลี่ยนหมายเลขตัวถัง (VIN) ในกรณีที่มีการบันทึกข้อมูลผิดพลาดจากการรับรถเข้าสต็อกแรกเริ่ม',
    icon: TbArrowsExchange,
    path: '/stock/vehicle-edit/chassis',
    colorHex: '#8b5cf6', // Purple
    bgClass: 'bg-purple-50',
    textClass: 'text-purple-600',
    borderClass: 'border-purple-100',
    glow: 'rgba(139, 92, 246, 0.12)',
    actionLabel: 'เข้าแก้ไขเลขตัวถัง',
    isLog: false
  },
  {
    title: 'ตรวจสอบประวัติการยกเลิก',
    description: 'ตรวจสอบเหตุผล ประวัติ และรายละเอียดการยกเลิกเอกสารรับเข้าสต็อกหรือโอนย้ายย้อนหลังทั้งหมด',
    icon: TbClipboardList,
    path: '/stock/report/cancel-log',
    colorHex: '#f43f5e', // Rose
    bgClass: 'bg-rose-50',
    textClass: 'text-rose-600',
    borderClass: 'border-rose-100',
    glow: 'rgba(244, 63, 94, 0.12)',
    actionLabel: 'เข้าตรวจสอบประวัติ',
    isLog: true
  }
];

const StockExtrasHubPage = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPath, setSelectedPath] = useState<string>(extrasMenuItems[0]?.path ?? '');

  const filteredItems = useMemo(() => {
    if (!searchQuery) return extrasMenuItems;
    return extrasMenuItems.filter(item => 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  useEffect(() => {
    if (filteredItems.length > 0 && !filteredItems.find(i => i.path === selectedPath)) {
      setSelectedPath(filteredItems[0]?.path ?? '');
    }
  }, [filteredItems, selectedPath]);

  const selectedItem = useMemo(() => {
    return extrasMenuItems.find(i => i.path === selectedPath) || null;
  }, [selectedPath]);

  const handleItemClick = (item: typeof extrasMenuItems[0]) => {
    setSelectedPath(item.path);
    if (window.innerWidth < 1024) {
      navigate(item.path);
    }
  };

  return (
    <div className="bg-white min-h-[calc(100vh-140px)] flex flex-col gap-6 p-8 max-w-[1600px] mx-auto w-full">
      {/* Top breadcrumbs and title bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <PageHeader 
          icon={TbGridDots}
          title="ส่วนเสริมและระบบตรวจสอบเพิ่มเติม"
          breadcrumbs={[
            { label: 'สต็อกสินค้า', onClick: () => navigate('/stock') },
            { label: 'เพิ่มเติม', active: true }
          ]}
          // className="border-b-0 pb-0"
        />
      </div>

      <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-8 mt-2">
        {/* Main List Section */}
        <div className="flex-1 flex flex-col min-w-0 space-y-6 w-full">
          {/* Search & Toggle Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md group">
              <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={18} />
              <input
                type="text"
                placeholder="ค้นหาฟังก์ชันเพิ่มเติม..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none transition-all focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 placeholder:text-slate-400"
              />
            </div>

            <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200/50 shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-800 shadow-sm font-bold'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
                title="แสดงแบบการ์ด"
              >
                <TbLayoutGrid size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === 'list'
                    ? 'bg-white text-slate-800 shadow-sm font-bold'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
                title="แสดงแบบตาราง"
              >
                <TbList size={16} />
              </button>
            </div>
          </div>

          {/* Grid / List display */}
          {filteredItems.length > 0 ? (
            viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-5">
                {filteredItems.map(item => {
                  const ItemIcon = item.icon;
                  const isSelected = selectedPath === item.path;

                  return (
                    <div
                      key={item.path}
                      onClick={() => handleItemClick(item)}
                      style={{ '--theme-glow': item.glow } as React.CSSProperties}
                      className={`group relative bg-white rounded-2xl border p-6 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer ${
                        isSelected 
                          ? 'border-primary-500 shadow-lg shadow-primary-500/5 ring-2 ring-primary-500/10' 
                          : 'border-slate-200 hover:border-slate-300 hover:shadow-[0_12px_32px_var(--theme-glow)] hover:-translate-y-0.5'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary-500 rounded-r-md" />
                      )}

                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div className={`p-2.5 rounded-xl transition-colors duration-300 border ${
                            isSelected 
                              ? 'bg-primary-500 text-white border-primary-500' 
                              : 'bg-slate-50 border-slate-100 text-slate-500 group-hover:bg-slate-100 group-hover:text-slate-700'
                          }`}>
                            <ItemIcon size={20} />
                          </div>
                          
                          <div className="flex items-center gap-1.5">
                            <BodyText as="span" className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                              item.isLog 
                                ? 'bg-primary-50 text-primary-600 border-primary-100' 
                                : 'bg-slate-50 text-slate-400 border-slate-100'
                            }`}>
                              {item.isLog ? 'Log' : 'Edit'}
                            </BodyText>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <SectionTitle as="h3" className="text-sm font-bold text-slate-800 tracking-tight transition-colors group-hover:text-primary-500">
                            {item.title}
                          </SectionTitle>
                          <BodyText as="p" className="text-xs text-slate-500 font-medium leading-relaxed">
                            {item.description}
                          </BodyText>
                        </div>
                      </div>

                      <div className="border-t border-slate-100/80 mt-4 pt-3.5 flex items-center justify-between text-xs font-bold text-slate-400 group-hover:text-primary-600 transition-all">
                        <BodyText as="span" className="text-xs font-bold text-slate-400 group-hover:text-primary-500">
                          {isSelected ? 'เลือกรายการนี้อยู่' : 'คลิกเพื่อดูตัวอย่าง'}
                        </BodyText>
                        <div className="flex items-center justify-center w-6.5 h-6.5 rounded-lg bg-white border border-slate-200 group-hover:bg-primary-50 group-hover:border-primary-200 text-slate-400 group-hover:text-primary-600 transition-all group-hover:translate-x-0.5">
                          <TbChevronRight size={14} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                        <th className="px-6 py-4 w-14 text-center">#</th>
                        <th className="px-6 py-4 text-left">หัวข้อฟังก์ชัน</th>
                        <th className="px-6 py-4 text-left">รายละเอียด</th>
                        <th className="px-6 py-4 text-center w-32">ประเภท</th>
                        <th className="px-4 py-4 text-center w-28"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                      {filteredItems.map((item, idx) => {
                        const ItemIcon = item.icon;
                        const isSelected = selectedPath === item.path;
                        return (
                          <tr 
                            key={item.path} 
                            className={`transition-colors cursor-pointer ${
                              isSelected ? 'bg-primary-50/30' : 'hover:bg-slate-50/50'
                            }`}
                            onClick={() => handleItemClick(item)}
                          >
                            <td className="px-6 py-4 text-center font-mono text-slate-400">{idx + 1}</td>
                            <td className="px-6 py-4 text-left font-bold text-slate-800">
                              <div className="flex items-center gap-2">
                                <ItemIcon size={16} className="text-slate-400" />
                                {item.title}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-left text-slate-500 font-medium max-w-[320px] truncate" title={item.description}>
                              {item.description}
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                item.isLog 
                                  ? 'bg-primary-50 text-primary-600 border-primary-100' 
                                  : 'bg-slate-50 text-slate-400 border-slate-100'
                              }`}>
                                {item.isLog ? 'Log Data' : 'Editor'}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                              <button 
                                onClick={() => navigate(item.path)}
                                className="inline-flex items-center justify-center whitespace-nowrap px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 text-xs font-bold transition-all active:scale-95 shadow-sm"
                              >
                                เปิดใช้งาน
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200 shadow-sm">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-200/50">
                <TbSearch className="text-slate-400" size={28} />
              </div>
              <SectionTitle as="h4" className="text-xs font-bold text-slate-700">ไม่พบฟังก์ชันที่ค้นหา</SectionTitle>
              <BodyText as="p" className="text-[11px] text-slate-400 mt-2 max-w-xs mx-auto leading-relaxed">
                ลองค้นหาด้วยคำอื่น หรือกดล้างคำค้นหาเพื่อดูข้อมูลทั้งหมด
              </BodyText>
            </div>
          )}
        </div>

        {/* Right Preview Pane */}
        {selectedItem && (
          <div className="hidden lg:flex flex-col w-[340px] xl:w-[380px] bg-white rounded-2xl border border-slate-200 p-6 space-y-8 shadow-sm lg:sticky lg:top-8 animate-in fade-in duration-300">
            <div className="space-y-4 pb-5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-extrabold uppercase tracking-wider ${selectedItem.bgClass} ${selectedItem.textClass} ${selectedItem.borderClass}`}>
                  <selectedItem.icon size={14} />
                  ฟังก์ชันเสริมระบบสต็อก
                </span>
              </div>
              <div className="space-y-2">
                <SectionTitle as="h3" className="text-lg font-bold text-slate-800 leading-tight">
                  {selectedItem.title}
                </SectionTitle>
                <BodyText as="p" className="text-[13px] text-slate-500 leading-relaxed font-medium">
                  {selectedItem.description}
                </BodyText>
              </div>
            </div>

            <div className="space-y-6 flex-1">
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100/80 relative overflow-hidden group/preview">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/60 rounded-full blur-2xl" />
                <div className="relative z-10 flex items-center gap-4 text-slate-600">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400 shrink-0">
                    <TbEye size={24} />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 mb-0.5">พรีวิวการทำงาน</h5>
                    <p className="text-[10px] text-slate-500 font-medium">คลิก "เข้าสู่ฟังก์ชัน" เพื่อเริ่มใช้งานระบบนี้</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button 
                onClick={() => navigate(selectedItem.path)}
                className="w-full relative overflow-hidden group flex items-center justify-center gap-2 bg-slate-900 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-slate-900/20 hover:bg-slate-800 hover:shadow-xl hover:shadow-slate-900/30 transition-all active:scale-[0.98]"
              >
                <span className="relative z-10 text-sm">{selectedItem.actionLabel}</span>
                <TbArrowRight className="relative z-10 transition-transform group-hover:translate-x-1" size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      <ScrollToTop />
    </div>
  );
};

export default StockExtrasHubPage;

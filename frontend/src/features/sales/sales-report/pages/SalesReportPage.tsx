import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ScrollToTop, PageHeader, BodyText } from '@/components';
import { 
  TbChartBar,
  TbLayoutGrid,
  TbList,
  TbX,
  TbRefresh,
  TbFlame,
  TbActivity,
  TbCloudDownload,
  TbSearch
} from 'react-icons/tb';

import { 
  reportCategories, 
  getAllReports, 
  getFeaturedReportsCount, 
  getExcelReportsCount, 
  getTotalReportsCount 
} from '../config/reportCategories';
import { ReportCard, ReportListItem, ReportPreviewPanel } from '../components';

const SalesReportHubPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showOnlyExcel, setShowOnlyExcel] = useState<boolean>(false);
  const [showOnlyFeatured, setShowOnlyFeatured] = useState<boolean>(false);
  const [selectedReportPath, setSelectedReportPath] = useState<string>('');

  const allReports = useMemo(() => getAllReports(), []);
  const featuredReportsCount = getFeaturedReportsCount();
  const excelReportsCount = getExcelReportsCount();
  const totalReportsCount = getTotalReportsCount();

  const filteredReports = useMemo(() => {
    return allReports.filter(report => {
      const matchesTab = activeTab === 'all' || report.categoryId === activeTab;
      const matchesExcel = !showOnlyExcel || report.isExcel;
      const matchesFeatured = !showOnlyFeatured || report.featured;
      const matchesSearch = searchQuery === '' || 
        report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesExcel && matchesFeatured && matchesSearch;
    });
  }, [allReports, activeTab, searchQuery, showOnlyExcel, showOnlyFeatured]);

  useEffect(() => {
    if (filteredReports.length > 0) {
      const isStillInList = filteredReports.some(r => r.path === selectedReportPath);
      if (!isStillInList) {
        setSelectedReportPath(filteredReports[0]?.path ?? '');
      }
    } else {
      setSelectedReportPath('');
    }
  }, [filteredReports, selectedReportPath]);

  const selectedReport = useMemo(() => {
    return allReports.find(r => r.path === selectedReportPath) || null;
  }, [allReports, selectedReportPath]);

  const handleResetFilters = () => {
    setActiveTab('all');
    setSearchQuery('');
    setShowOnlyExcel(false);
    setShowOnlyFeatured(false);
  };

  const handleReportClick = (report: typeof allReports[0]) => {
    setSelectedReportPath(report.path);
    if (window.innerWidth < 1024) {
      navigate(report.path);
    }
  };

  return (
    <div className="bg-white min-h-[calc(100vh-140px)] flex flex-col gap-6 p-8 max-w-[1600px] mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <PageHeader 
          icon={TbChartBar}
          title="ศูนย์รายงานระบบฝ่ายขาย"
          breadcrumbs={[
            { label: 'ฝ่ายขาย', onClick: () => navigate('/sales') },
            { label: 'ศูนย์รวมรายงาน', active: true }
          ]}
        />
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => { setShowOnlyFeatured(!showOnlyFeatured); setShowOnlyExcel(false); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
              showOnlyFeatured 
                ? 'bg-primary-50 border-primary-200 text-primary-600 shadow-sm' 
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
            }`}
          >
            <TbFlame size={15} />
            รายงานแนะนำ ({featuredReportsCount})
          </button>
          <button 
            onClick={() => { setShowOnlyExcel(!showOnlyExcel); setShowOnlyFeatured(false); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
              showOnlyExcel 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-600 shadow-sm' 
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
            }`}
          >
            <TbCloudDownload size={15} />
            นำออก Excel ({excelReportsCount})
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4 pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
              activeTab === 'all' 
                ? 'bg-slate-900 border-slate-900 text-white shadow-sm shadow-slate-950/20' 
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <TbLayoutGrid size={15} /> 
            <span>รายงานการขายทั้งหมด</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${activeTab === 'all' ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-500'}`}>
              {totalReportsCount}
            </span>
          </button>
          
          {reportCategories.map(cat => {
            const CatIcon = cat.icon;
            const isActive = activeTab === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  isActive 
                    ? 'bg-primary-500 border-primary-500 text-white shadow-sm shadow-primary-500/10' 
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <CatIcon size={15} /> 
                <span>{cat.categoryLabel}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${isActive ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-500'}`}>
                  {cat.items.length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 shrink-0 self-start xl:self-auto">
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-sm shadow-slate-950/15">
            <TbActivity size={14} className="text-primary-400 animate-pulse" />
            <BodyText as="span" className="text-xs font-bold text-white leading-none">
              รายงานพร้อมใช้งาน: <span className="font-mono text-primary-400 text-sm font-black">{filteredReports.length}</span> รายการ
            </BodyText>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 w-full space-y-6">
          {/* Search & View Toggle */}
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="relative w-full max-w-sm group">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาตามชื่อรายงานหรือรายละเอียด..."
                className="w-full pl-11 pr-9 py-2.5 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-950 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none bg-slate-50/50 hover:bg-slate-50/80 focus:bg-white transition-all shadow-sm h-[38px]"
              />
              <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={16} />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <TbX size={16} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {(searchQuery || showOnlyExcel || showOnlyFeatured || activeTab !== 'all') && (
                <button 
                  onClick={handleResetFilters}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                >
                  <TbRefresh size={14} />
                  ล้างตัวกรอง
                </button>
              )}

              <div className="flex items-center bg-slate-50 border border-slate-200 p-0.5 rounded-xl">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-all cursor-pointer ${viewMode === 'grid' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                  title="แสดงแบบการ์ดตาราง"
                >
                  <TbLayoutGrid size={15} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-all cursor-pointer ${viewMode === 'list' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                  title="แสดงแบบรายการยาว"
                >
                  <TbList size={15} />
                </button>
              </div>
            </div>
          </div>

          {/* Report List */}
          {filteredReports.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-4 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50">
              <TbSearch size={44} className="text-slate-300 animate-bounce duration-1000" />
              <p className="mt-4 text-sm font-bold text-slate-700">ไม่พบรายงานขายที่คุณค้นหา</p>
              <p className="mt-1 text-xs font-medium text-slate-400 text-center max-w-[280px]">
                ลองพิมพ์คำค้นหาใหม่อีกครั้ง หรือเลือกสลับตามหมวดหมู่ด้านบน
              </p>
              <button 
                onClick={handleResetFilters}
                className="mt-5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                ดูรายงานทั้งหมด
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredReports.map(report => (
                <ReportCard
                  key={report.path}
                  report={report}
                  isSelected={selectedReportPath === report.path}
                  onClick={() => handleReportClick(report)}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
              <div className="divide-y divide-slate-100">
                {filteredReports.map(report => (
                  <ReportListItem
                    key={report.path}
                    report={report}
                    isSelected={selectedReportPath === report.path}
                    onClick={() => handleReportClick(report)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Preview Panel */}
        {selectedReport && (
          <ReportPreviewPanel report={selectedReport} />
        )}
      </div>

      <ScrollToTop />
    </div>
  );
};

export { SalesReportHubPage as SalesReport };
export default SalesReportHubPage;

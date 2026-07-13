import { useAuth } from '@/regionAPI/auth/useAuth';
import { usePresence, getPresenceUserName } from '@/regionAPI/presence';
import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ScrollToTop, PageHeader, BodyText, SectionTitle } from '@/components';
import {
  TbChartBar,
  TbSearch,
  TbLayoutGrid,
  TbList,
  TbRefresh,
  TbActivity,
  TbFlame,
  TbX,
  TbChevronRight,
  TbPlayerPlay,
  TbDatabase,
  TbLayersIntersect,
  TbFilter,
  TbClockHour4,
} from 'react-icons/tb';
import { getCategoryBadgeStyle } from '@/utils';
import { DataGrid } from '@/components';
import {
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import { reportCategories, getCategoryColors } from '../config/reportCatalog';

const HUB_TABLE_ALL_COLUMN_KEYS = ['index', 'category', 'title', 'description', 'action'];
const HUB_TABLE_DEFAULT_VISIBLE_KEYS = [...HUB_TABLE_ALL_COLUMN_KEYS];

const StockReportHubPage = () => {
  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = getPresenceUserName(_presenceAccount);
  usePresence(
    _presenceUserName,
    'report-page',
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก',
    _presenceAccount?.acc_user,
  );

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [showOnlyExcel, setShowOnlyExcel] = useState<boolean>(false);
  const [showOnlyFeatured, setShowOnlyFeatured] = useState<boolean>(false);
  const [selectedReportPath, setSelectedReportPath] = useState<string>('');

  const allReports = useMemo(
    () =>
      reportCategories.flatMap((category) =>
        category.items.map((item) => ({
          ...item,
          categoryId: category.id,
          categoryLabel: category.categoryLabel,
          uniqueId: item.path,
        })),
      ),
    [],
  );

  const filteredReports = useMemo(() => {
    return allReports.filter((report) => {
      const matchesTab = activeTab === 'all' || report.categoryId === activeTab;
      const matchesExcel = !showOnlyExcel || report.isExcel;
      const matchesFeatured = !showOnlyFeatured || report.featured;
      const matchesSearch =
        searchQuery === '' ||
        report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesExcel && matchesFeatured && matchesSearch;
    });
  }, [allReports, activeTab, searchQuery, showOnlyExcel, showOnlyFeatured]);

  useEffect(() => {
    if (filteredReports.length > 0) {
      const isStillInList = filteredReports.some((r) => r.uniqueId === selectedReportPath);
      if (!isStillInList) {
        setSelectedReportPath(filteredReports[0]?.uniqueId ?? '');
      }
    } else {
      setSelectedReportPath('');
    }
  }, [filteredReports, selectedReportPath]);

  const selectedReport = useMemo(
    () => allReports.find((r) => r.uniqueId === selectedReportPath) || null,
    [allReports, selectedReportPath],
  );

  const featuredReportsCount = allReports.filter((r) => r.featured).length;
  const totalReportsCount = allReports.length;

  const handleResetFilters = () => {
    setActiveTab('all');
    setSearchQuery('');
    setShowOnlyExcel(false);
    setShowOnlyFeatured(false);
  };

  const handleReportClick = (report: (typeof allReports)[0]) => {
    setSelectedReportPath(report.uniqueId);
    if (window.innerWidth < 1024) {
      navigate(report.path);
    }
  };

  const hasActiveFilters = searchQuery || showOnlyExcel || showOnlyFeatured || activeTab !== 'all';

  const hubColumnDefs = [
    {
      key: 'index',
      header: '#',
      align: 'center' as const,
      width: '56px',
      sortable: false,
      render: (_report: (typeof filteredReports)[number], index?: number) => (
        <span className="font-mono text-slate-400">{(index ?? 0) + 1}</span>
      ),
    },
    {
      key: 'category',
      header: 'ระบบหลัก',
      width: '176px',
      render: (report: (typeof filteredReports)[number]) => {
        const ItemIcon = report.icon;
        return (
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider ${getCategoryBadgeStyle(report.categoryId)}`}>
            <ItemIcon size={12} />
            {report.categoryLabel}
          </span>
        );
      },
    },
    {
      key: 'title',
      header: 'หัวข้อรายงาน',
      render: (report: (typeof filteredReports)[number]) => (
        <div className="flex items-center gap-1.5 font-bold text-slate-800">
          {report.title}
          {report.featured && (
            <span className="flex items-center px-1.5 py-0.5 rounded text-[8px] bg-primary-500 text-primary-text font-extrabold uppercase leading-none">
              HOT
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'description',
      header: 'รายละเอียด',
      render: (report: (typeof filteredReports)[number]) => (
        <span className="text-slate-500 font-medium max-w-[320px] truncate block" title={report.description}>
          {report.description}
        </span>
      ),
    },
    {
      key: 'action',
      header: '',
      align: 'center' as const,
      width: '112px',
      sortable: false,
      render: (report: (typeof filteredReports)[number]) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigate(report.path);
          }}
          className="inline-flex items-center justify-center whitespace-nowrap px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 text-xs font-bold transition-all active:scale-95 shadow-sm"
        >
          เปิดดู
        </button>
      ),
    },
  ];

  const { visibleColumns: hubVisibleColumns, handleColumnOrderChange: handleHubColumnOrderChange, columnPickerProps: hubColumnPickerProps } = useStockTableColumns(
    hubColumnDefs,
    {
      allKeys: HUB_TABLE_ALL_COLUMN_KEYS,
      defaultVisibleKeys: HUB_TABLE_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['action'],
      storageKey: 'stock.report.hub.columns',
    },
  );

  return (
    <div className="bg-white min-h-[calc(100vh-140px)] flex flex-col gap-6 p-8 max-w-[1600px] mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <PageHeader
          icon={TbChartBar}
          title="ศูนย์รายงานระบบสต็อกสินค้า"
          breadcrumbs={[
            { label: 'สต็อกสินค้า', onClick: () => navigate('/stock') },
            { label: 'รายงาน', active: true },
          ]}
        />

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setShowOnlyFeatured(!showOnlyFeatured);
              setShowOnlyExcel(false);
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
              showOnlyFeatured
                ? 'bg-primary-50 border-primary-200 text-primary-600 shadow-sm'
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
            }`}
          >
            <TbFlame size={15} />
            รายงานแนะนำ ({featuredReportsCount})
          </button>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4 pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
              activeTab === 'all'
                ? 'bg-slate-900 border-slate-900 text-white shadow-sm shadow-slate-950/20'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <TbLayoutGrid size={15} />
            <span>รายงานสต็อกทั้งหมด</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${activeTab === 'all' ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-500'}`}
            >
              {totalReportsCount}
            </span>
          </button>

          {reportCategories.map((cat) => {
            const CatIcon = cat.icon;
            const isActive = activeTab === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveTab(cat.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                  isActive
                    ? 'bg-primary-500 border-primary-500 text-white shadow-sm shadow-primary-500/10'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <CatIcon size={15} />
                <span>{cat.categoryLabel}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${isActive ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-500'}`}
                >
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
              รายงานพร้อมใช้งาน:{' '}
              <span className="font-mono text-primary-400 text-sm font-black">{filteredReports.length}</span> รายการ
            </BodyText>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 w-full space-y-6">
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
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <TbX size={16} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                >
                  <TbRefresh size={14} />
                  ล้างตัวกรอง
                </button>
              )}

              {viewMode === 'list' && <StockColumnPicker {...hubColumnPickerProps} />}

              <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200/50 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-all ${
                    viewMode === 'grid' ? 'bg-white text-slate-800 shadow-sm font-bold' : 'text-slate-400 hover:text-slate-600'
                  }`}
                  title="แสดงแบบการ์ด"
                >
                  <TbLayoutGrid size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-all ${
                    viewMode === 'list' ? 'bg-white text-slate-800 shadow-sm font-bold' : 'text-slate-400 hover:text-slate-600'
                  }`}
                  title="แสดงแบบตาราง"
                >
                  <TbList size={16} />
                </button>
              </div>
            </div>
          </div>

          {filteredReports.length > 0 ? (
            viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredReports.map((report) => {
                  const ItemIcon = report.icon;
                  const colors = getCategoryColors(report.categoryId);
                  const isSelected = selectedReportPath === report.uniqueId;

                  return (
                    <div
                      key={report.uniqueId}
                      onClick={() => handleReportClick(report)}
                      style={{ '--theme-glow': colors.glow } as React.CSSProperties}
                      className={`group relative bg-white rounded-2xl border p-6 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer ${
                        isSelected
                          ? 'border-primary-500 shadow-lg shadow-primary-500/5 ring-2 ring-primary-500/10'
                          : 'border-slate-200 hover:border-slate-300 hover:shadow-[0_12px_32px_var(--theme-glow)] hover:-translate-y-0.5'
                      }`}
                    >
                      {isSelected && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary-500 rounded-r-md" />}

                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div
                            className={`p-2.5 rounded-xl transition-colors duration-300 border ${
                              isSelected
                                ? 'bg-primary-500 text-white border-primary-500'
                                : 'bg-slate-50 border-slate-100 text-slate-500 group-hover:bg-slate-100 group-hover:text-slate-700'
                            }`}
                          >
                            <ItemIcon size={20} />
                          </div>

                          <div className="flex items-center gap-1.5">
                            {report.featured && (
                              <BodyText as="span" className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 text-primary-600 border border-primary-100">
                                <TbFlame size={10} /> แนะนำ
                              </BodyText>
                            )}
                            <BodyText
                              as="span"
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                report.isExcel
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                  : 'bg-slate-50 text-slate-400 border-slate-100'
                              }`}
                            >
                              {report.isExcel ? 'Excel' : 'Report'}
                            </BodyText>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <SectionTitle as="h3" className="text-sm font-bold text-slate-800 tracking-tight transition-colors group-hover:text-primary-500">
                            {report.title}
                          </SectionTitle>
                          <BodyText as="p" className="text-xs text-slate-500 font-medium leading-relaxed">
                            {report.description}
                          </BodyText>
                        </div>
                      </div>

                      <div className="border-t border-slate-100/80 mt-4 pt-3.5 flex items-center justify-between text-xs font-bold text-slate-500 transition-all">
                        <BodyText as="span" className="text-[13px] font-bold text-slate-500 group-hover:text-primary-600 transition-colors">
                          ดูตัวอย่างโครงสร้าง
                        </BodyText>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(report.path);
                          }}
                          className="px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 border shadow-sm bg-primary-50 text-primary-600 hover:bg-primary-500 hover:text-white border-primary-100"
                        >
                          เปิดใช้งาน
                          <TbChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <DataGrid
                  columns={hubVisibleColumns}
                  data={filteredReports.map((report) => ({ ...report, id: report.uniqueId }))}
                  enableColumnReorder
                  onColumnOrderChange={handleHubColumnOrderChange}
                  onRowClick={handleReportClick}
                  rowClassName={(report) => (selectedReportPath === report.uniqueId ? 'bg-primary-50/30' : '')}
                />
              </div>
            )
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200 shadow-sm">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-200/50">
                <TbSearch className="text-slate-400" size={28} />
              </div>
              <SectionTitle as="h4" className="text-xs font-bold text-slate-700">
                ไม่พบรายงานตามตัวเลือก
              </SectionTitle>
              <BodyText as="p" className="text-[11px] text-slate-400 mt-2 max-w-xs mx-auto leading-relaxed">
                กรุณาปรับเงื่อนไขคำค้นหาหรือกด{' '}
                <span onClick={handleResetFilters} className="text-primary-500 font-bold hover:underline cursor-pointer">
                  ล้างตัวกรอง
                </span>{' '}
                เพื่อดูรายงานทั้งหมด
              </BodyText>
            </div>
          )}
        </div>

        {selectedReport && (
          <div className="hidden lg:flex flex-col w-[340px] xl:w-[380px] bg-white rounded-2xl border border-slate-200 p-6 space-y-8 shadow-sm lg:sticky lg:top-8 animate-in fade-in duration-300">
            <div className="space-y-4 pb-5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-extrabold uppercase tracking-wider ${getCategoryBadgeStyle(selectedReport.categoryId)}`}>
                  {selectedReport.categoryLabel}
                </span>
              </div>
              <div className="flex gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-md shadow-slate-100"
                  style={{ backgroundColor: getCategoryColors(selectedReport.categoryId).hex }}
                >
                  {(() => {
                    const SelectedIcon = selectedReport.icon;
                    return <SelectedIcon size={22} />;
                  })()}
                </div>
                <div className="space-y-1">
                  <SectionTitle as="h4" className="text-sm font-bold text-slate-800 leading-snug">
                    {selectedReport.title}
                  </SectionTitle>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                    <TbDatabase size={11} className="text-slate-400" />
                    <span className="font-mono">{selectedReport.primaryTable}</span>
                  </div>
                </div>
              </div>
              <BodyText as="p" className="text-xs text-slate-500 font-medium leading-relaxed mt-2 pt-2 border-t border-dashed border-slate-100">
                {selectedReport.description}
              </BodyText>
            </div>

            {selectedReport.columns && selectedReport.columns.length > 0 && (
              <div className="space-y-3">
                <BodyText className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <TbLayersIntersect size={12} />
                  โครงสร้างคอลัมน์ ({selectedReport.columns.length})
                </BodyText>
                <div className="flex flex-wrap gap-1.5 max-h-[160px] overflow-y-auto custom-scrollbar pr-1 pt-0.5">
                  {selectedReport.columns.map((col, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2.5 py-1 rounded bg-slate-50 border border-slate-200/60 text-[10px] font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:border-slate-300"
                    >
                      {col}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedReport.parameters && selectedReport.parameters.length > 0 && (
              <div className="space-y-3 pt-2">
                <BodyText className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <TbFilter size={12} />
                  เงื่อนไขตัวกรองในหน้ารายงาน
                </BodyText>
                <div className="space-y-2 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  {selectedReport.parameters.map((param, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-slate-600 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-500 shrink-0" />
                      <BodyText as="span" className="text-xs text-slate-600 font-semibold">
                        {param}
                      </BodyText>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedReport.estimatedTime && (
              <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/30 text-xs font-bold">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <TbClockHour4 size={13} />
                  <BodyText as="span" className="text-xs text-slate-400 font-bold">
                    เวลาประมวลผลประมาณ:
                  </BodyText>
                </div>
                <span className="text-emerald-600 font-mono font-bold">{selectedReport.estimatedTime}</span>
              </div>
            )}

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => navigate(selectedReport.path)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold shadow-md active:scale-95 transition-all select-none bg-primary-500 hover:bg-primary-600 text-white shadow-primary-500/10"
              >
                <span className="flex items-center gap-2">
                  <TbPlayerPlay size={14} />
                  เปิดใช้งานรายงาน
                </span>
                <TbChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      <ScrollToTop />
    </div>
  );
};

export default StockReportHubPage;

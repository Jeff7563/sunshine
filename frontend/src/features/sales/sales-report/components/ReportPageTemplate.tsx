import React, { useState, useRef, useEffect, ReactNode, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbFolder, TbFilter, TbUser, TbBookmarkPlus } from 'react-icons/tb';
import { LookupInput } from '@/components/forms';
import { LookupModal, ScrollToTop } from '@/components';
import { DashboardMainTable } from '@/components/data-display';
import { SalesReportLayout } from './SalesReportLayout';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useMotorcycleCategories } from '@/features/motorcycles/hooks/useMotorcycles';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { usePagination } from '@/features/stock/hooks/usePagination';
import type { Account } from '@/features/auth/types';
import { exportRawToExcel } from "@/features/stock/utils/excelUtils";

export interface ReportPageTemplateProps {
  title: string;
  icon?: any;
  breadcrumbs: { label: string; onClick?: () => void; active?: boolean }[];
  
  // Table & Data
  tableTitle?: string;
  processedData: any[];
  columns: any[];
  tableFooter?: ReactNode;
  
  // Right Panel
  rightPanelContent?: ReactNode;
  
  // Events
  onProcess: (filters: any) => void;
  onExport?: (data: any[]) => void;
  
  // Optional components
  customFilters?: ReactNode;
  hideDefaultFilters?: boolean;
}

export const ReportPageTemplate = ({
  title,
  icon,
  breadcrumbs,
  tableTitle = "รายงานผล",
  processedData = [],
  columns,
  tableFooter,
  rightPanelContent,
  onProcess,
  onExport,
  customFilters,
  hideDefaultFilters = false
}: ReportPageTemplateProps) => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const {
    currentPage, pageSize, paginatedItems, totalItems,
    setCurrentPage, setPageSize,
  } = usePagination(processedData);

  const { items: branches } = useSetupBranch();
  const { brands, models, colors } = useMotorcycleCategories();
  const auth = useAuth();
  const account = auth?.account as Account | undefined;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  // ─── Filter state ──────────────────────────────────────────────────────────
  const [filters, setFilters] = useState({
    branch_id: '', branch_name: '',
    sales_code: '', sales_name: '',
    date_from: '', date_to: '',
    product_type: '', product_type_name: '',
    brand: '', brand_name: '',
    model: '', model_name: '',
    type_code: '', type_code_name: '',
    color: '', color_name: '',
  });

  const [shouldScroll, setShouldScroll] = useState(false);

  // ─── Modals ────────────────────────────────────────────────────────────────
  const [modals, setModals] = useState({
    branch: false, sales: false, product_type: false,
    brand: false, model: false, type_code: false, color: false,
  });
  const setModal = (key: keyof typeof modals, val: boolean) =>
    setModals((p) => ({ ...p, [key]: val }));

  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldScroll]);

  const handleExport = () => {
    if (onExport) {
      onExport(processedData);
    } else {
      exportRawToExcel(processedData, `${title}.xlsx`);
    }
  };

  const handleProcess = () => {
    onProcess(filters);
    setShouldScroll(true);
  };

  const inputCls = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm group-hover/field:border-orange-300';
  const labelCls = 'text-base font-semibold text-gray-700 ml-1 mb-1';

  return (
    <SalesReportLayout
      title={title}
      icon={icon || TbBookmarkPlus}
      breadcrumbs={breadcrumbs}
      onExport={handleExport}
      onProcess={handleProcess}
      scrollRef={scrollRef}
      filterForm={
        <>
          {!hideDefaultFilters && (
            <div className="grid grid-cols-2 gap-5 mb-5">
              {/* Row 1 — Branch & Sales code */}
              <LookupInput
                label="สาขา"
                value={filters.branch_name}
                onClick={() => setModal('branch', true)}
              />
              <div className="space-y-2 flex flex-col group/field">
                <label className={labelCls} htmlFor="sales_code">รหัสพนักงานขาย</label>
                <div className="relative flex overflow-hidden rounded-xl border border-gray-200 bg-white transition-all group-hover/field:border-orange-300 focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500">
                  <input
                    id="sales_code"
                    type="text"
                    value={filters.sales_code}
                    placeholder="-- ทั้งหมด --"
                    onChange={(e) => setFilters((p) => ({ ...p, sales_code: e.target.value }))}
                    className="w-full px-4 py-3 text-[14px] font-bold text-gray-950 outline-none bg-transparent"
                  />
                  <button
                    onClick={() => setModal('sales', true)}
                    className="px-4 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors"
                  >
                    <TbFolder size={20} />
                  </button>
                </div>
              </div>

              {/* Row 2 — Date range */}
              <div className="space-y-2">
                <label htmlFor="date_from" className={labelCls}>วันที่ (จาก)</label>
                <input
                  id="date_from"
                  type="date"
                  value={filters.date_from}
                  onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="date_to" className={labelCls}>ถึงวันที่</label>
                <input
                  id="date_to"
                  type="date"
                  value={filters.date_to}
                  onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))}
                  className={inputCls}
                />
              </div>

              {/* Row 3 — Product type & Brand */}
              <LookupInput
                label="ประเภทสินค้า"
                value={filters.product_type_name}
                onClick={() => setModal('product_type', true)}
              />
              <LookupInput
                label="ยี่ห้อ"
                value={filters.brand_name}
                onClick={() => setModal('brand', true)}
              />

              {/* Row 4 — Model & Type */}
              <LookupInput
                label="รุ่น"
                value={filters.model_name}
                onClick={() => setModal('model', true)}
              />
              <LookupInput
                label="แบบ"
                value={filters.type_code_name}
                onClick={() => setModal('type_code', true)}
              />

              {/* Row 5 — Color (half row) */}
              <LookupInput
                label="สี"
                value={filters.color_name}
                onClick={() => setModal('color', true)}
              />
              <div /> {/* spacer */}
            </div>
          )}
          {customFilters}
        </>
      }
      resultContent={
        <>
          {processedData.length > 0 && (
            <div ref={resultRef} className="mt-8 print-section">
              <DashboardMainTable
                title={tableTitle}
                subtitle={`รวมทั้งสิ้น: ${processedData.length} รายการ`}
                icon={icon || TbBookmarkPlus}
                data={paginatedItems}
                columns={columns}
                pagination={{
                  currentPage,
                  totalItems,
                  pageSize,
                  onPageChange: setCurrentPage,
                  onPageSizeChange: (size) => { setPageSize(size); setCurrentPage(1); },
                }}
                footer={tableFooter}
              />
            </div>
          )}
        </>
      }
      rightPanel={
        <>
          <div className="flex items-center gap-2">
            <TbFilter size={18} className="text-gray-400" />
            <h3 className="text-[14px] font-bold text-gray-700">ตัวกรองข้อมูล</h3>
          </div>

          {rightPanelContent}

          {/* Reporter info */}
          <div className="bg-gray-50/60 rounded-2xl border border-gray-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-gray-600">
              <TbUser size={16} />
              <span className="text-[11px] font-bold uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</span>
            </div>
            <p className="text-[13px] font-bold text-gray-800">{userName}</p>
          </div>
        </>
      }
      modals={
        <>
          <LookupModal
            open={modals.branch}
            title="เลือกสาขา"
            columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]}
            data={branches}
            onClose={() => setModal('branch', false)}
            onSelect={(s: any) => {
              setFilters((p) => ({ ...p, branch_id: String(s.branch_id), branch_name: String(s.branch_name) }));
              setModal('branch', false);
            }}
          />
          <LookupModal
            open={modals.sales}
            title="เลือกพนักงานขาย"
            columns={[{ key: 'sales_code', label: 'รหัส' }, { key: 'sales_name', label: 'ชื่อพนักงาน' }]}
            data={[]} // TODO: inject from useSalesStaff hook
            onClose={() => setModal('sales', false)}
            onSelect={(s: any) => {
              setFilters((p) => ({ ...p, sales_code: String(s.sales_code), sales_name: String(s.sales_name) }));
              setModal('sales', false);
            }}
          />
          <LookupModal
            open={modals.product_type}
            title="เลือกประเภทสินค้า"
            columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภท' }]}
            data={[]} // TODO: inject from useProductTypes hook
            onClose={() => setModal('product_type', false)}
            onSelect={(t: any) => {
              setFilters((p) => ({ ...p, product_type: String(t.code), product_type_name: String(t.name) }));
              setModal('product_type', false);
            }}
          />
          <LookupModal
            open={modals.brand}
            title="เลือกยี่ห้อ"
            columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ยี่ห้อ' }]}
            data={brands}
            onClose={() => setModal('brand', false)}
            onSelect={(b: any) => {
              setFilters((p) => ({ ...p, brand: String(b.brand_id), brand_name: String(b.brand_name) }));
              setModal('brand', false);
            }}
          />
          <LookupModal
            open={modals.model}
            title="เลือกรุ่น"
            columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'ชื่อรุ่น' }]}
            data={models.filter((m) => !filters.brand || m.brand_id === Number(filters.brand))}
            onClose={() => setModal('model', false)}
            onSelect={(m: any) => {
              setFilters((p) => ({ ...p, model: String(m.model_id), model_name: String(m.model_name) }));
              setModal('model', false);
            }}
          />
          <LookupModal
            open={modals.type_code}
            title="เลือกแบบ"
            columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อแบบ' }]}
            data={[]} // TODO: inject from useTypeCode hook
            onClose={() => setModal('type_code', false)}
            onSelect={(t: any) => {
              setFilters((p) => ({ ...p, type_code: String(t.code), type_code_name: String(t.name) }));
              setModal('type_code', false);
            }}
          />
          <LookupModal
            open={modals.color}
            title="เลือกสี"
            columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]}
            data={colors}
            onClose={() => setModal('color', false)}
            onSelect={(c: any) => {
              setFilters((p) => ({
                ...p,
                color: String(c.color_id || c.coler_id),
                color_name: String(c.color_name || c.coler_name),
              }));
              setModal('color', false);
            }}
          />

          <ScrollToTop containerRef={scrollRef} />
        </>
      }
    />
  );
};

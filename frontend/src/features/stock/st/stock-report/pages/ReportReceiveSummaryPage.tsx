<<<<<<< HEAD
import { 
  LookupModal, PageHeader, ScrollToTop,
  Button, DatePicker, InputField, LookupField, SegmentedControl,
  BodyText, SectionTitle 
} from '@/components';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '@/features/stock/utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { 
  TbChartBar, TbFilter, TbPrinter, TbPlayerPlay, TbUser, 
  TbDownload, TbRefresh, 
  TbCoins, TbChevronDown, TbChevronUp, TbChecklist
} from 'react-icons/tb';
import { useStockReceive } from '../../../pd/stock-receive/hooks/useStockReceive';
import { useSetupBranch as useStockBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse as useStockWarehouse } from '@/regionAPI/st/st_warehouses/hook';
import { useSetupProduct as useMotorcycleCategories } from '@/features/parameters/setup-product';
import { DashboardMainTable } from '@/components/data-display';
=======
import { useAuth } from '@/features/auth/hooks/useAuth';
import { usePresence } from '@/regionAPI/presence/hook';
import {
  LookupModal,
  PageHeader,
  ScrollToTop,
  StepFormLayout,
  Button,
  DatePicker,
  InputField,
  LookupField,
  SegmentedControl,
  BodyText,
  SectionTitle,
  FormSection,
} from "@/components";
import StockStickyFormHeader from "../../../components/StockStickyFormHeader";
import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { exportRawToExcel } from "@/features/stock/utils/excelUtils";
import { FaArrowLeft } from "react-icons/fa6";
import {
  TbChartBar,
  TbFilter,
  TbPrinter,
  TbPlayerPlay,
  TbUser,
  TbDownload,
  TbRefresh,
  TbCoins,
  TbChevronDown,
  TbChevronUp,
  TbChecklist,
} from "react-icons/tb";
import { useStockReceive } from "../../../pd/stock-receive/hooks/useStockReceive";
import { useSetupBranch as useStockBranch } from "../../../../parameters/setup-organization/branch/hooks/useSetupBranch";
import { useSetupWarehouse as useStockWarehouse } from "../../../../parameters/setup-organization/warehouse/hooks/useSetupWarehouse";
import { useSetupProduct as useMotorcycleCategories } from "@/features/parameters/setup-product";
import { DashboardMainTable } from "@/components/data-display";
>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50

import { usePagination } from "../../../hooks/usePagination";

interface ReceiveSummaryRow {
  id: number;
  creditor_code: string;
  creditor_name: string;
  count: number;
  total: number;
}

type StockStatusFilter = "all" | "new" | "used";
type PrintType = "horizontal" | "vertical";

const ReportReceiveSummaryPage = () => {

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User' : 'User';
  const { users: activeUsers, myId: presenceMyId } = usePresence(
    _presenceUserName,
    'report-page',
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก'
  );
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<ReceiveSummaryRow[]>([]);
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedResults,
    totalItems: totalResults,
    setCurrentPage,
    setPageSize,
  } = usePagination(processedData);
  const { items } = useStockReceive();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const { brands, models, colors } = useMotorcycleCategories();

  const [filters, setFilters] = useState({
    date_from: "",
    date_to: "",
    receive_status: "",
    receive_status_name: "",
    creditor_code: "",
    creditor_name: "",
    brand: "",
    brand_name: "",
    product_type: "",
    product_type_name: "",
    type_code: "",
    type_code_name: "",
    model: "",
    model_name: "",
    engine_size_min: "0",
    color: "",
    color_name: "",
    storage_status: "",
    storage_status_name: "",
    warehouse_id: "",
    warehouse_name: "",
  });

  const [stockStatus, setStockStatus] = useState<StockStatusFilter>("all");
  const [printType, setPrintType] = useState<PrintType>("horizontal");
  const [shouldScroll, setShouldScroll] = useState(false);

  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldScroll]);

  const [modals, setModals] = useState({
    receive_status: false,
    creditor: false,
    brand: false,
    product_type: false,
    type_code: false,
    model: false,
    color: false,
    storage_status: false,
    warehouse: false,
  });
  const setModal = (key: keyof typeof modals, val: boolean) =>
    setModals((p) => ({ ...p, [key]: val }));

  const summaryRows = useMemo(() => {
    const filteredItems = items.filter((item) => {
      if (filters.date_from && item.receive_date < filters.date_from)
        return false;
      if (filters.date_to && item.receive_date > filters.date_to) return false;
      if (
        filters.creditor_code &&
        !item.supplier_id?.includes(filters.creditor_code)
      )
        return false;
      return true;
    });

    const allVehicles = filteredItems
      .flatMap((item) =>
        item.vehicles.map((v) => ({
          ...v,
          receive_id: item.receive_id,
          receive_date: item.receive_date,
          creditor_name: item.creditor_name,
          supplier_id: item.supplier_id,
        })),
      )
      .filter((v) => {
        if (
          filters.brand &&
          !v.brand?.toLowerCase().includes(filters.brand.toLowerCase())
        )
          return false;
        if (
          filters.model &&
          !v.model_desc?.toLowerCase().includes(filters.model.toLowerCase())
        )
          return false;
        if (
          filters.color &&
          !v.color?.toLowerCase().includes(filters.color.toLowerCase())
        )
          return false;
        if (stockStatus === "new" && v.condition !== "รถใหม่") return false;
        if (stockStatus === "used" && v.condition !== "รถมือสอง") return false;
        return true;
      });

    const summaryMap = new Map<
      string,
      { creditor_name: string; count: number; total: number }
    >();
    allVehicles.forEach((v) => {
      const key = v.supplier_id || v.creditor_name;
      const existing = summaryMap.get(key) || {
        creditor_name: v.creditor_name,
        count: 0,
        total: 0,
      };
      summaryMap.set(key, {
        creditor_name: v.creditor_name,
        count: existing.count + 1,
        total: existing.total + (v.sale_price_vat ?? 0),
      });
    });

    return Array.from(summaryMap.entries()).map(([code, data], idx) => ({
      id: idx + 1,
      creditor_code: code,
      ...data,
    }));
  }, [
    items,
    filters.date_from,
    filters.date_to,
    filters.creditor_code,
    filters.brand,
    filters.model,
    filters.color,
    stockStatus,
  ]);

  const grandTotal = processedData.reduce((s, r) => s + r.total, 0);
  const grandCount = processedData.reduce((s, r) => s + r.count, 0);

  const handleResetFilters = () => {
    setFilters({
      date_from: "",
      date_to: "",
      receive_status: "",
      receive_status_name: "",
      creditor_code: "",
      creditor_name: "",
      brand: "",
      brand_name: "",
      product_type: "",
      product_type_name: "",
      type_code: "",
      type_code_name: "",
      model: "",
      model_name: "",
      engine_size_min: "0",
      color: "",
      color_name: "",
      storage_status: "",
      storage_status_name: "",
      warehouse_id: "",
      warehouse_name: "",
    });
    setStockStatus("all");
    setProcessedData([]);
  };

  return (
    <div className="relative min-h-0 bg-slate-50/50">
      <StepFormLayout
        header={
          <StockStickyFormHeader topOffset="top-0" myPresenceId={presenceMyId} activeUsers={activeUsers}
            title="รายงานสรุปการรับสินค้า"
            icon={TbChartBar}
            onBack={() => navigate("/stock/report")}
            isNew={false}
            voidLabel=""
            saveLabel=""
            newLabel=""
            leftActions={
              <div className="flex items-center gap-2">
                {processedData.length > 0 && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() =>
                        exportRawToExcel(
                          processedData,
                          "ReceiveSummaryReport.xlsx",
                        )
                      }
                      icon={TbDownload}
                    >
                      Export Excel
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => globalThis.print()}
                      icon={TbPrinter}
                    >
                      Print
                    </Button>
                  </>
                )}
                <Button
                  variant="primary"
                  onClick={() => {
                    setProcessedData(summaryRows);
                    setShouldScroll(true);
                  }}
                  icon={TbPlayerPlay}
                >
                  ประมวลผลหน้าจอ
                </Button>
              </div>
            }
          />
        }
      >
        <div
          ref={scrollRef}
          className="space-y-6 flex-1 overflow-y-auto custom-scrollbar"
        >
          {/* Unified Filter Card */}
          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden transition-all duration-300">
            <div
              onClick={() => setIsFilterExpanded(!isFilterExpanded)}
              className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between cursor-pointer hover:bg-zinc-50/50 transition-colors"
            >
              <div className="flex items-center gap-2 text-slate-700">
                <TbFilter className="text-primary-500" size={20} />
                <SectionTitle
                  as="h3"
                  className="text-sm font-bold m-0 uppercase tracking-wider"
                >
                  เงื่อนไขการออกรายงาน
                </SectionTitle>
              </div>
              <button className="text-slate-400 hover:text-slate-600 transition-colors">
                {isFilterExpanded ? (
                  <TbChevronUp size={20} />
                ) : (
                  <TbChevronDown size={20} />
                )}
              </button>
            </div>

            {isFilterExpanded && (
              <div className="p-6 space-y-6">
                {/* Lookup Parameters Grid */}
                <FormSection title="เงื่อนไขการออกรายงาน" cols={4} showDivider={false}>
                  <DatePicker
                    label="จากวันที่"
                    value={filters.date_from}
                    onChange={(val) =>
                      setFilters((p) => ({ ...p, date_from: val }))
                    }
                  />
                  <DatePicker
                    label="ถึงวันที่"
                    value={filters.date_to}
                    onChange={(val) =>
                      setFilters((p) => ({ ...p, date_to: val }))
                    }
                  />
                  <LookupField
                    label="สถานที่รับรถ"
                    value={filters.receive_status_name}
                    onClick={() => setModal("receive_status", true)}
                  />
                  <LookupField
                    label="เจ้าหนี้ / ผู้จำหน่าย"
                    value={filters.creditor_name}
                    onClick={() => setModal("creditor", true)}
                  />

                  <LookupField
                    label="ยี่ห้อรถ"
                    value={filters.brand_name}
                    onClick={() => setModal("brand", true)}
                  />
                  <LookupField
                    label="ประเภทสินค้า"
                    value={filters.product_type_name}
                    onClick={() => setModal("product_type", true)}
                  />
                  <LookupField
                    label="แบบรถ"
                    value={filters.type_code_name}
                    onClick={() => setModal("type_code", true)}
                  />
                  <LookupField
                    label="รุ่นรถ"
                    value={filters.model_name}
                    onClick={() => setModal("model", true)}
                  />

                  <InputField
                    label="ขนาดเครื่องยนต์ (>= CC)"
                    value={
                      filters.engine_size_min === "0"
                        ? ""
                        : filters.engine_size_min
                    }
                    onChange={(e) =>
                      setFilters((p) => ({
                        ...p,
                        engine_size_min: e.target.value.replace(/[^0-9.]/g, ""),
                      }))
                    }
                    placeholder="เช่น 110"
                  />
                  <LookupField
                    label="สีรถ"
                    value={filters.color_name}
                    onClick={() => setModal("color", true)}
                  />
                  <LookupField
                    label="สถานที่เก็บรถ"
                    value={filters.storage_status_name}
                    onClick={() => setModal("storage_status", true)}
                  />
                  <LookupField
                    label="คลังรถยนต์"
                    value={filters.warehouse_name}
                    onClick={() => setModal("warehouse", true)}
                  />
                </FormSection>

                {/* Segmented Options */}
                <div className="pt-4 border-t border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex flex-wrap items-center gap-8">
                    {/* Stock Status Selector */}
                    <SegmentedControl
                      label="สภาพรถยนต์"
                      value={stockStatus}
                      onChange={(val) => setStockStatus(val)}
                      options={[
                        { label: "ทั้งหมด", value: "all" },
                        { label: "เฉพาะรถใหม่", value: "new" },
                        { label: "เฉพาะรถเก่า", value: "used" },
                      ]}
                    />

                    {/* Print Layout Orientation */}
                    <SegmentedControl
                      label="การวางแนวเอกสาร"
                      value={printType}
                      onChange={(val) => setPrintType(val)}
                      options={[
                        { label: "แนวนอน (Landscape)", value: "horizontal" },
                        { label: "แนวตั้ง (Portrait)", value: "vertical" },
                      ]}
                    />
                  </div>

                  <div className="flex items-center gap-3 self-end">
                    <Button
                      variant="outline"
                      size="sm"
                      icon={TbRefresh}
                      onClick={handleResetFilters}
                    >
                      ล้างเงื่อนไขทั้งหมด
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      icon={TbPlayerPlay}
                      onClick={() => {
                        setProcessedData(summaryRows);
                        setShouldScroll(true);
                      }}
                    >
                      เริ่มประมวลผล
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Results Section */}
          {processedData.length > 0 ? (
            <div
              ref={resultRef}
              className="space-y-6 transition-all duration-500"
            >
              {/* Dashboard Metrics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-500 flex items-center justify-center shrink-0 border border-primary-100">
                    <TbUser size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                      จำนวนเจ้าหนี้ / ผู้แทนจำหน่าย
                    </div>
                    <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                      {processedData.length}{" "}
                      <span className="text-sm font-medium text-slate-400">
                        ราย
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-100">
                    <TbChecklist size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                      รถยนต์รับเข้าสะสม
                    </div>
                    <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                      {grandCount.toLocaleString("th-TH")}{" "}
                      <span className="text-sm font-medium text-slate-400">
                        คัน
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0 border border-indigo-100">
                    <TbCoins size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                      มูลค่าราคาทุนสุทธิรวม
                    </div>
                    <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                      {grandTotal.toLocaleString("th-TH", {
                        minimumFractionDigits: 2,
                      })}{" "}
                      <span className="text-sm font-medium text-slate-400">
                        บาท
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dashboard Table wrapper */}
              <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
                <DashboardMainTable
                  title="สรุปผลการรับสินค้าแยกตามเจ้าหนี้"
                  subtitle={`ข้อมูล ณ วันที่ประมวลผล | เจ้าหนี้ ${processedData.length} ราย`}
                  icon={TbChartBar}
                  isWhiteHeader={true}
                  data={paginatedResults}
                  columns={[
                    {
                      header: "#",
                      width: "60px",
                      align: "center",
                      render: (_, idx) => (
                        <BodyText
                          as="span"
                          className="text-slate-400 font-medium font-mono text-xs"
                        >
                          {(currentPage - 1) * pageSize + idx + 1}
                        </BodyText>
                      ),
                    },
                    {
                      header: "รหัสเจ้าหนี้",
                      key: "creditor_code",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-primary-600 font-bold tracking-wider font-mono text-sm"
                        >
                          {row.creditor_code || "-"}
                        </BodyText>
                      ),
                    },
                    {
                      header: "ชื่อเจ้าหนี้ / ผู้จำหน่าย",
                      key: "creditor_name",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-800 font-bold text-sm"
                        >
                          {row.creditor_name}
                        </BodyText>
                      ),
                    },
                    {
                      header: "จำนวนรับเข้า (คัน)",
                      align: "center",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-900 font-bold font-mono bg-zinc-50 px-3 py-1 rounded-lg border border-zinc-200/60"
                        >
                          {row.count.toLocaleString()}
                        </BodyText>
                      ),
                    },
                    {
                      header: "ราคาทุนสุทธิสะสม (บาท)",
                      align: "right",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-900 font-bold font-mono text-[14px]"
                        >
                          {(row.total || 0).toLocaleString("th-TH", {
                            minimumFractionDigits: 2,
                          })}
                        </BodyText>
                      ),
                    },
                  ]}
                  pagination={{
                    currentPage,
                    totalItems: totalResults,
                    pageSize,
                    onPageChange: setCurrentPage,
                    onPageSizeChange: (size) => {
                      setPageSize(size);
                      setCurrentPage(1);
                    },
                  }}
                  footer={
                    <div className="bg-zinc-50/70 px-8 py-5 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans font-bold">
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400 text-xs tracking-wider uppercase font-semibold">
                          ยอดรับเข้าสะสมทั้งสิ้น:
                        </span>
                        <span className="text-[17px] font-black text-slate-800 font-mono bg-white px-4 py-1.5 rounded-xl border border-zinc-200 shadow-inner">
                          {grandCount.toLocaleString()} คัน
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-slate-500 text-sm font-semibold">
                          มูลค่าต้นทุนรวมสุทธิ:
                        </span>
                        <span className="text-2xl font-black text-primary-600 font-mono tracking-tight">
                          {grandTotal.toLocaleString("th-TH", {
                            minimumFractionDigits: 2,
                          })}{" "}
                          <span className="text-xs text-slate-400 uppercase font-bold ml-1">
                            บาท
                          </span>
                        </span>
                      </div>
                    </div>
                  }
                />
              </div>
            </div>
          ) : (
            /* Empty / Placeholder State */
            <div className="bg-white rounded-xl border border-zinc-200 py-28 text-center shadow-sm">
              <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-200/50 shadow-inner">
                <TbChartBar className="w-10 h-10 text-slate-300" />
              </div>
              <SectionTitle
                as="h4"
                className="text-lg font-bold text-slate-700"
              >
                กรุณาเลือกเงื่อนไขและเริ่มประมวลผล
              </SectionTitle>
              <BodyText
                as="p"
                className="text-xs text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed"
              >
                ระบุช่วงวันที่หรือเลือกผู้แทนจำหน่ายเพื่อจำกัดขอบเขตของรายงาน
                จากนั้นกดปุ่ม{" "}
                <span className="font-bold text-primary-500">
                  "เริ่มประมวลผล"
                </span>{" "}
                หรือ{" "}
                <span className="font-bold text-primary-500">
                  "ประมวลผลหน้าจอ"
                </span>{" "}
                เพื่อดึงข้อมูลตารางแสดงสรุปยอดรับสินค้า
              </BodyText>
            </div>
          )}
        </div>

        {/* Lookup Modals */}
        <LookupModal
          open={modals.receive_status}
          title="เลือกสถานที่รับรถ"
          columns={[
            { key: "branch_code", label: "รหัส" },
            { key: "branch_name", label: "ชื่อสาขา" },
          ]}
          data={branches}
          onClose={() => setModal("receive_status", false)}
          onSelect={(s: any) => {
            setFilters((p) => ({
              ...p,
              receive_status: String(s.branch_id),
              receive_status_name: String(s.branch_name),
            }));
            setModal("receive_status", false);
          }}
        />
        <LookupModal
          open={modals.creditor}
          title="เลือกเจ้าหนี้"
          columns={[
            { key: "supplier_id", label: "รหัส" },
            { key: "creditor_name", label: "ชื่อเจ้าหนี้" },
          ]}
          data={Array.from(
            new Map(
              items.map((i) => [
                i.supplier_id,
                { supplier_id: i.supplier_id, creditor_name: i.creditor_name },
              ]),
            ).values(),
          )}
          onClose={() => setModal("creditor", false)}
          onSelect={(c: any) => {
            setFilters((p) => ({
              ...p,
              creditor_code: String(c.supplier_id),
              creditor_name: String(c.creditor_name),
            }));
            setModal("creditor", false);
          }}
        />
        <LookupModal
          open={modals.brand}
          title="เลือกยี่ห้อ"
          columns={[
            { key: "brand_code", label: "รหัส" },
            { key: "brand_name", label: "ยี่ห้อ" },
          ]}
          data={brands}
          onClose={() => setModal("brand", false)}
          onSelect={(b: any) => {
            setFilters((p) => ({
              ...p,
              brand: String(b.brand_id),
              brand_name: String(b.brand_name),
            }));
            setModal("brand", false);
          }}
        />
        <LookupModal
          open={modals.product_type}
          title="เลือกประเภทสินค้า"
          columns={[
            { key: "code", label: "รหัส" },
            { key: "name", label: "ประเภท" },
          ]}
          data={[]}
          onClose={() => setModal("product_type", false)}
          onSelect={(t: any) => {
            setFilters((p) => ({
              ...p,
              product_type: String(t.code),
              product_type_name: String(t.name),
            }));
            setModal("product_type", false);
          }}
        />
        <LookupModal
          open={modals.type_code}
          title="เลือกแบบ"
          columns={[
            { key: "code", label: "รหัส" },
            { key: "name", label: "ชื่อแบบ" },
          ]}
          data={[]}
          onClose={() => setModal("type_code", false)}
          onSelect={(t: any) => {
            setFilters((p) => ({
              ...p,
              type_code: String(t.code),
              type_code_name: String(t.name),
            }));
            setModal("type_code", false);
          }}
        />
        <LookupModal
          open={modals.model}
          title="เลือกรุ่น"
          columns={[
            { key: "model_code", label: "รหัส" },
            { key: "model_name", label: "ชื่อรุ่น" },
          ]}
          data={models.filter(
            (m) => !filters.brand || m.brand_id === Number(filters.brand),
          )}
          onClose={() => setModal("model", false)}
          onSelect={(m: any) => {
            setFilters((p) => ({
              ...p,
              model: String(m.model_id),
              model_name: String(m.model_name),
            }));
            setModal("model", false);
          }}
        />
        <LookupModal
          open={modals.color}
          title="เลือกสี"
          columns={[
            { key: "color_code", label: "รหัส" },
            { key: "color_name", label: "ชื่อสี" },
          ]}
          data={colors}
          onClose={() => setModal("color", false)}
          onSelect={(c: any) => {
            setFilters((p) => ({
              ...p,
              color: String(c.color_id || c.coler_id),
              color_name: String(c.color_name || c.coler_name),
            }));
            setModal("color", false);
          }}
        />
        <LookupModal
          open={modals.storage_status}
          title="เลือกสถานที่เก็บ"
          columns={[
            { key: "code", label: "รหัส" },
            { key: "name", label: "สถานะ" },
          ]}
          data={[]}
          onClose={() => setModal("storage_status", false)}
          onSelect={(s: any) => {
            setFilters((p) => ({
              ...p,
              storage_status: String(s.code),
              storage_status_name: String(s.name),
            }));
            setModal("storage_status", false);
          }}
        />
        <LookupModal
          open={modals.warehouse}
          title="เลือกคลังที่รับรถ"
          columns={[
            { key: "warehouse_code", label: "รหัส" },
            { key: "warehouse_name", label: "ชื่อคลัง" },
          ]}
          data={warehouses}
          onClose={() => setModal("warehouse", false)}
          onSelect={(w: any) => {
            setFilters((p) => ({
              ...p,
              warehouse_id: String(w.warehouse_id),
              warehouse_name: String(w.warehouse_name),
            }));
            setModal("warehouse", false);
          }}
        />

        <ScrollToTop containerRef={scrollRef} />
      </StepFormLayout>
    </div>
  );
};

export default ReportReceiveSummaryPage;

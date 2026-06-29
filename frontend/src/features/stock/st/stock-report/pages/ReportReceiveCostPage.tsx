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
  TbChartBar, TbFilter, TbPrinter, TbPlayerPlay, 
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
import { formatDate } from "../../../utils/formatDate";
import { StockReceiveItem } from "../../../pd/stock-receive/types";

type SortOrder =
  "by_receive_chassis" | "by_date" | "by_chassis" | "by_brand_model";
type StockStatusFilter = "all" | "new" | "used";
type SourceFrc =
  "all" | "พร้อมขาย" | "รับเทิร์น" | "ประมูล" | "รับซื้อ" | "รถคืน";
type PrintType = "horizontal" | "vertical";

interface ReceiveCostVehicle {
  id: number;
  receive_id: string;
  receive_date: string;
  creditor_name: string;
  chassis_no: string;
  brand: string;
  model_desc: string;
  cost_price: number;
  stock_status?: string;
  color?: string;
}

const ReportReceiveCostPage = () => {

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
  const [processedData, setProcessedData] = useState<ReceiveCostVehicle[]>([]);
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);

  const { items } = useStockReceive();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const { models, colors } = useMotorcycleCategories();

  const [filters, setFilters] = useState({
    date_from: "",
    date_to: "",
    receive_status: "",
    receive_status_name: "",
    creditor_code: "",
    creditor_name: "",
    model: "",
    model_name: "",
    product_type: "",
    product_type_name: "",
    color: "",
    color_name: "",
    type_code: "",
    type_code_name: "",
    engine_size_min: "0",
    storage_status: "",
    storage_status_name: "",
    warehouse_id: "",
    warehouse_name: "",
  });

  const [sortOrder, setSortOrder] = useState<SortOrder>("by_receive_chassis");
  const [stockStatus, setStockStatus] = useState<StockStatusFilter>("all");
  const [sourceFrc, setSourceFrc] = useState<SourceFrc>("all");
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
    creditor: false,
    model: false,
    product_type: false,
    color: false,
    type_code: false,
    receive_status: false,
    storage_status: false,
    warehouse: false,
  });
  const setModal = (key: keyof typeof modals, val: boolean) =>
    setModals((p) => ({ ...p, [key]: val }));

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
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
  }, [items, filters.date_from, filters.date_to, filters.creditor_code]);

  const allVehicles: ReceiveCostVehicle[] = useMemo(() => {
    return filteredItems
      .flatMap((item: StockReceiveItem) =>
        item.vehicles.map((v) => ({
          ...v,
          id: v.id,
          receive_id: item.receive_id,
          receive_date: item.receive_date,
          creditor_name: item.creditor_name,
          cost_price: v.sale_price_vat ?? 0,
        })),
      )
      .filter((v: ReceiveCostVehicle) => {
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
        if (sourceFrc !== "all" && v.stock_status !== sourceFrc) return false;
        return true;
      });
  }, [filteredItems, filters.model, filters.color, sourceFrc]);

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedResults,
    totalItems: totalResults,
    setCurrentPage,
    setPageSize,
  } = usePagination(processedData);

  const totalCost = processedData.reduce((s, v) => s + (v.cost_price ?? 0), 0);

  const handleResetFilters = () => {
    setFilters({
      date_from: "",
      date_to: "",
      receive_status: "",
      receive_status_name: "",
      creditor_code: "",
      creditor_name: "",
      model: "",
      model_name: "",
      product_type: "",
      product_type_name: "",
      color: "",
      color_name: "",
      type_code: "",
      type_code_name: "",
      engine_size_min: "0",
      storage_status: "",
      storage_status_name: "",
      warehouse_id: "",
      warehouse_name: "",
    });
    setSortOrder("by_receive_chassis");
    setStockStatus("all");
    setSourceFrc("all");
    setProcessedData([]);
  };

  return (
    <div className="relative min-h-0 bg-slate-50/50">
      <StepFormLayout
        header={
          <StockStickyFormHeader topOffset="top-0" myPresenceId={presenceMyId} activeUsers={activeUsers}
            title="รายงานการรับสินค้าดูราคาทุน"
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
                          "ReceiveCostReport.xlsx",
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
                    setProcessedData(allVehicles);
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
                    label="รุ่นรถ"
                    value={filters.model_name}
                    onClick={() => setModal("model", true)}
                  />
                  <LookupField
                    label="ประเภทสินค้า"
                    value={filters.product_type_name}
                    onClick={() => setModal("product_type", true)}
                  />
                  <LookupField
                    label="สีรถ"
                    value={filters.color_name}
                    onClick={() => setModal("color", true)}
                  />
                  <LookupField
                    label="แบบรถ"
                    value={filters.type_code_name}
                    onClick={() => setModal("type_code", true)}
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
                    label="สถานที่เก็บรถ"
                    value={filters.storage_status_name}
                    onClick={() => setModal("storage_status", true)}
                  />
                  <LookupField
                    label="คลังสินค้า"
                    value={filters.warehouse_name}
                    onClick={() => setModal("warehouse", true)}
                  />
                </FormSection>

                {/* Segmented Options */}
                <div className="pt-4 border-t border-zinc-100 flex flex-col gap-6">
                  <div className="flex flex-wrap items-center gap-6">
                    {/* Sorting Order */}
                    <SegmentedControl
                      label="การเรียงลำดับ"
                      value={sortOrder}
                      onChange={(val) => setSortOrder(val as SortOrder)}
                      options={[
                        {
                          label: "ใบรับ, เลขตัวถัง",
                          value: "by_receive_chassis",
                        },
                        { label: "วันที่ใบรับ", value: "by_date" },
                      ]}
                    />

                    {/* Stock Status Selector */}
                    <SegmentedControl
                      label="สภาพรถยนต์"
                      value={stockStatus}
                      onChange={(val) =>
                        setStockStatus(val as StockStatusFilter)
                      }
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
                      onChange={(val) => setPrintType(val as PrintType)}
                      options={[
                        { label: "แนวนอน", value: "horizontal" },
                        { label: "แนวตั้ง", value: "vertical" },
                      ]}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-6 border-t border-zinc-100 pt-4">
                    {/* Source Frc Options */}
                    <SegmentedControl
                      label="แหล่งที่มา (สถานะรถ)"
                      value={sourceFrc}
                      onChange={(val) => setSourceFrc(val as SourceFrc)}
                      options={[
                        { label: "ทั้งหมด", value: "all" },
                        { label: "พร้อมขาย", value: "พร้อมขาย" },
                        { label: "รับเทิร์น", value: "รับเทิร์น" },
                        { label: "ประมูล", value: "ประมูล" },
                        { label: "รับซื้อ", value: "รับซื้อ" },
                        { label: "รถคืน", value: "รถคืน" },
                      ]}
                    />

                    <div className="flex items-center gap-3 self-end lg:self-center">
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
                          setProcessedData(allVehicles);
                          setShouldScroll(true);
                        }}
                      >
                        เริ่มประมวลผล
                      </Button>
                    </div>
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-500 flex items-center justify-center shrink-0 border border-primary-100">
                    <TbChecklist size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                      จำนวนรถยนต์รวมทั้งสิ้น
                    </div>
                    <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                      {processedData.length}{" "}
                      <span className="text-sm font-medium text-slate-400">
                        คัน
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-100">
                    <TbCoins size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                      ราคาทุนรวมสะสม
                    </div>
                    <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                      {totalCost.toLocaleString("th-TH", {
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
                  title="สรุปราคาทุนรับเข้าสะสม"
                  subtitle={`ข้อมูล ณ วันที่ออกรายงาน | รายการรถยนต์รับเข้า ${processedData.length} คัน`}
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
                      header: "เลขที่รับสินค้า",
                      key: "receive_id",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-primary-600 font-bold tracking-wider font-mono text-sm"
                        >
                          {row.receive_id || "-"}
                        </BodyText>
                      ),
                    },
                    {
                      header: "วันที่รับ",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-600 font-semibold font-mono text-sm"
                        >
                          {formatDate(row.receive_date)}
                        </BodyText>
                      ),
                    },
                    {
                      header: "เจ้าหนี้ / ผู้จำหน่าย",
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
                      header: "เลขตัวถัง (VIN)",
                      key: "chassis_no",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-900 font-bold font-mono tracking-widest text-xs"
                        >
                          {row.chassis_no}
                        </BodyText>
                      ),
                    },
                    {
                      header: "ยี่ห้อ / รุ่นรถ",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-800 font-bold text-sm"
                        >
                          {row.brand} {row.model_desc}
                        </BodyText>
                      ),
                    },
                    {
                      header: "ราคาทุน (บาท)",
                      align: "right",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-900 font-black font-mono text-[14px]"
                        >
                          {(row.cost_price || 0).toLocaleString("th-TH", {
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
                          ยอดรวมทั้งสิ้น:
                        </span>
                        <span className="text-[17px] font-black text-slate-800 font-mono bg-white px-4 py-1.5 rounded-xl border border-zinc-200 shadow-inner">
                          {processedData.length.toLocaleString()} คัน
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-slate-500 text-sm font-semibold">
                          มูลค่าต้นทุนสะสมรวม:
                        </span>
                        <span className="text-2xl font-black text-primary-600 font-mono tracking-tight">
                          {totalCost.toLocaleString("th-TH", {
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
                ระบุวันและเจ้าหนี้/ผู้จำหน่ายเพื่อวิเคราะห์ต้นทุนรับเข้า
                จากนั้นกดปุ่ม{" "}
                <span className="font-bold text-primary-500">
                  "เริ่มประมวลผล"
                </span>{" "}
                หรือ{" "}
                <span className="font-bold text-primary-500">
                  "ประมวลผลหน้าจอ"
                </span>
              </BodyText>
            </div>
          )}
        </div>

        {/* Lookup Modals */}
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
              creditor_code: String(c.supplier_id || ""),
              creditor_name: String(c.creditor_name),
            }));
            setModal("creditor", false);
          }}
        />
        <LookupModal
          open={modals.model}
          title="เลือกรุ่น"
          columns={[
            { key: "model_code", label: "รหัส" },
            { key: "model_name", label: "ชื่อรุ่น" },
          ]}
          data={models}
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
          open={modals.storage_status}
          title="เลือกสถานะที่เก็บ"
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
          title="เลือกคลังที่เก็บ"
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

export default ReportReceiveCostPage;

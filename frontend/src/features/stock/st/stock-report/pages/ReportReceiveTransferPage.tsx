<<<<<<< HEAD
import { 
  LookupModal, PageHeader, ScrollToTop,
  Button, DatePicker, LookupField, SegmentedControl,
  BodyText, SectionTitle 
} from '@/components';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '@/features/stock/utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { 
  TbChartBar, TbFilter, TbPrinter, TbPlayerPlay, 
  TbDownload, TbRefresh, 
  TbCoins, TbChevronDown, TbChevronUp, TbChecklist, TbBuildingWarehouse
} from 'react-icons/tb';
import { useStockTransfer } from '../../../tf/stock-transfer/hooks/useStockTransfer';
import { useSetupBranch as useStockBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse as useStockWarehouse } from '@/regionAPI/st/st_warehouses/hook';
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
  TbBuildingWarehouse,
} from "react-icons/tb";
import { useStockTransfer } from "../../../tf/stock-transfer/hooks/useStockTransfer";
import { useSetupBranch as useStockBranch } from "../../../../parameters/setup-organization/branch/hooks/useSetupBranch";
import { useSetupWarehouse as useStockWarehouse } from "../../../../parameters/setup-organization/warehouse/hooks/useSetupWarehouse";
import { DashboardMainTable } from "@/components/data-display";
>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50

import { usePagination } from "../../../hooks/usePagination";
import type { StockTransferItem } from "../../../tf/stock-transfer/types";

type DataTypeFilter = "vehicle" | "equipment";
type PrintType = "horizontal" | "vertical";

interface BranchTransferVehicle {
  id: number;
  transfer_no: string;
  transfer_date: string;
  from_branch_name: string;
  brand: string;
  model: string;
  color: string;
  chassis_no: string;
  status: string;
}

const ReportReceiveTransferPage = () => {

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
  const [processedData, setProcessedData] = useState<BranchTransferVehicle[]>(
    [],
  );
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);

  const { items } = useStockTransfer();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();

  const [filters, setFilters] = useState({
    from_branch_id: "",
    from_branch_name: "",
    to_branch_id: "",
    to_branch_name: "",
    from_warehouse_id: "",
    from_warehouse_name: "",
    to_warehouse_id: "",
    to_warehouse_name: "",
    date_from: "",
    date_to: "",
    product_type: "",
    product_type_name: "",
  });

  const [dataType, setDataType] = useState<DataTypeFilter>("vehicle");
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
    from_branch: false,
    to_branch: false,
    from_warehouse: false,
    to_warehouse: false,
    product_type: false,
  });
  const setModal = (key: keyof typeof modals, val: boolean) =>
    setModals((p) => ({ ...p, [key]: val }));

  const memoizedData = useMemo(() => {
    return items
      .flatMap((item: StockTransferItem) =>
        item.vehicles.map((v) => ({
          ...v,
          model: v.model_name || v.model || v.model_desc || "-",
          transfer_no: item.transfer_no,
          transfer_date: item.transfer_date,
          from_branch_name: item.from_branch_name || "-",
          status: item.status,
        })),
      )
      .filter((v: BranchTransferVehicle) => {
        if (filters.date_from && v.transfer_date < filters.date_from)
          return false;
        if (filters.date_to && v.transfer_date > filters.date_to) return false;
        return true;
      });
  }, [items, filters.date_from, filters.date_to]);

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedResults,
    totalItems: totalResults,
    setCurrentPage,
    setPageSize,
  } = usePagination(processedData);

  const handleResetFilters = () => {
    setFilters({
      from_branch_id: "",
      from_branch_name: "",
      to_branch_id: "",
      to_branch_name: "",
      from_warehouse_id: "",
      from_warehouse_name: "",
      to_warehouse_id: "",
      to_warehouse_name: "",
      date_from: "",
      date_to: "",
      product_type: "",
      product_type_name: "",
    });
    setDataType("vehicle");
    setPrintType("horizontal");
    setProcessedData([]);
  };

  const completedCount = processedData.filter(
    (v) => v.status === "completed",
  ).length;
  const pendingCount = processedData.length - completedCount;

  return (
    <div className="relative min-h-0 bg-slate-50/50">
      <StepFormLayout
        header={
          <StockStickyFormHeader topOffset="top-0" myPresenceId={presenceMyId} activeUsers={activeUsers}
            title="รายงานการโอนย้ายสินค้าออกจากสาขา"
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
                          "ReceiveTransferReport.xlsx",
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
                    setProcessedData(memoizedData);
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
                  <LookupField
                    label="โอนจากสาขา"
                    value={filters.from_branch_name}
                    onClick={() => setModal("from_branch", true)}
                  />
                  <LookupField
                    label="โอนไปสาขา"
                    value={filters.to_branch_name}
                    onClick={() => setModal("to_branch", true)}
                  />
                  <LookupField
                    label="โอนจากคลัง"
                    value={filters.from_warehouse_name}
                    onClick={() => setModal("from_warehouse", true)}
                  />
                  <LookupField
                    label="โอนไปให้คลัง"
                    value={filters.to_warehouse_name}
                    onClick={() => setModal("to_warehouse", true)}
                  />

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
                    label="ประเภทสินค้า"
                    value={filters.product_type_name}
                    onClick={() => setModal("product_type", true)}
                  />
                </FormSection>

                {/* Segmented Options */}
                <div className="pt-4 border-t border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex flex-wrap items-center gap-6">
                    {/* Data Type selector */}
                    <SegmentedControl
                      label="ประเภทข้อมูล"
                      value={dataType}
                      onChange={(val) => setDataType(val as DataTypeFilter)}
                      options={[
                        { label: "โอนย้ายรถ", value: "vehicle" },
                        { label: "โอนย้ายอุปกรณ์", value: "equipment" },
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
                        setProcessedData(memoizedData);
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
                    <TbChecklist size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                      รายการโอนย้ายทั้งหมด
                    </div>
                    <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                      {processedData.length}{" "}
                      <span className="text-sm font-medium text-slate-400">
                        รายการ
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
                      รายการโอนย้ายสำเร็จ
                    </div>
                    <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                      {completedCount}{" "}
                      <span className="text-sm font-medium text-slate-400">
                        รายการ
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0 border border-indigo-100">
                    <TbBuildingWarehouse size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                      รายการอยู่ระหว่างจัดส่ง/รอรับ
                    </div>
                    <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                      {pendingCount}{" "}
                      <span className="text-sm font-medium text-slate-400">
                        รายการ
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dashboard Table wrapper */}
              <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
                <DashboardMainTable
                  title="รายการโอนย้ายสินค้าออกจากสาขา"
                  subtitle={`ข้อมูล ณ วันที่ออกรายงาน | โอนย้ายสำเร็จ ${completedCount} รายการ, รอรับ ${pendingCount} รายการ`}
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
                      header: "เลขที่ใบโอน",
                      key: "transfer_no",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-primary-600 font-bold tracking-wider font-mono text-sm"
                        >
                          {row.transfer_no || "-"}
                        </BodyText>
                      ),
                    },
                    {
                      header: "วันที่โอน",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-600 font-medium font-mono text-xs"
                        >
                          {row.transfer_date}
                        </BodyText>
                      ),
                    },
                    {
                      header: "สาขาต้นทาง",
                      key: "from_branch_name",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-800 font-bold text-sm"
                        >
                          {row.from_branch_name}
                        </BodyText>
                      ),
                    },
                    {
                      header: "รถ (ยี่ห้อ/รุ่น)",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-800 font-bold text-sm"
                        >
                          {row.brand} {row.model}
                        </BodyText>
                      ),
                    },
                    {
                      header: "สีรถ",
                      key: "color",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-500 font-medium text-xs uppercase tracking-widest"
                        >
                          {row.color}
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
                      header: "สถานะ",
                      align: "center",
                      render: (row) =>
                        row.status === "completed" ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase tracking-wider">
                            โอนแล้ว
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-100 uppercase tracking-wider">
                            รอรับโอน
                          </span>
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
                    <div className="bg-zinc-50/70 px-8 py-5 border-t border-zinc-200 flex items-center justify-end font-sans font-bold">
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400 text-xs tracking-wider uppercase font-semibold">
                          ยอดโอนรวมสะสม:
                        </span>
                        <span className="text-[17px] font-black text-primary-600 font-mono bg-white px-4 py-1.5 rounded-xl border border-zinc-200 shadow-inner">
                          {processedData.length.toLocaleString()} รายการ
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
                กรุณาระบุช่วงวันที่และสาขาโอนย้ายตามเงื่อนไข จากนั้นกดปุ่ม{" "}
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
          open={modals.from_branch}
          title="เลือกสาขาต้นทาง"
          columns={[
            { key: "branch_code", label: "รหัส" },
            { key: "branch_name", label: "ชื่อสาขา" },
          ]}
          data={branches}
          onClose={() => setModal("from_branch", false)}
          onSelect={(b: any) => {
            setFilters((p) => ({
              ...p,
              from_branch_id: String(b.branch_id),
              from_branch_name: String(b.branch_name),
            }));
            setModal("from_branch", false);
          }}
        />
        <LookupModal
          open={modals.to_branch}
          title="เลือกสาขาปลายทาง"
          columns={[
            { key: "branch_code", label: "รหัส" },
            { key: "branch_name", label: "ชื่อสาขา" },
          ]}
          data={branches}
          onClose={() => setModal("to_branch", false)}
          onSelect={(b: any) => {
            setFilters((p) => ({
              ...p,
              to_branch_id: String(b.branch_id),
              to_branch_name: String(b.branch_name),
            }));
            setModal("to_branch", false);
          }}
        />
        <LookupModal
          open={modals.from_warehouse}
          title="เลือกคลังต้นทาง"
          columns={[
            { key: "warehouse_code", label: "รหัส" },
            { key: "warehouse_name", label: "ชื่อคลัง" },
          ]}
          data={warehouses}
          onClose={() => setModal("from_warehouse", false)}
          onSelect={(w: any) => {
            setFilters((p) => ({
              ...p,
              from_warehouse_id: String(w.warehouse_id),
              from_warehouse_name: String(w.warehouse_name),
            }));
            setModal("from_warehouse", false);
          }}
        />
        <LookupModal
          open={modals.to_warehouse}
          title="เลือกคลังปลายทาง"
          columns={[
            { key: "warehouse_code", label: "รหัส" },
            { key: "warehouse_name", label: "ชื่อคลัง" },
          ]}
          data={warehouses}
          onClose={() => setModal("to_warehouse", false)}
          onSelect={(w: any) => {
            setFilters((p) => ({
              ...p,
              to_warehouse_id: String(w.warehouse_id),
              to_warehouse_name: String(w.warehouse_name),
            }));
            setModal("to_warehouse", false);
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
        <ScrollToTop containerRef={scrollRef} />
      </StepFormLayout>
    </div>
  );
};

export default ReportReceiveTransferPage;

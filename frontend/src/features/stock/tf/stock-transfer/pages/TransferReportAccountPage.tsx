import { useAuth } from '@/regionAPI/auth/useAuth';
import { usePresence } from '@/regionAPI/presence/queries';
import {
  LookupModal,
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
import { StockStickyFormHeader } from '@/features/stock/components';
import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { exportRawToExcel } from "@/regionAPI/st/st_excel_utils/utils/excelUtils";
import {
  TbArrowsTransferDown,
  TbFilter,
  TbPrinter,
  TbPlayerPlay,
  TbDownload,
  TbRefresh,
  TbChevronDown,
  TbChevronUp,
  TbCoins,
  TbChartBar,
} from "react-icons/tb";
import { useStStockTransfer } from "@/regionAPI/st/st_stock_transfer/queries";
import { useVehicleMaster } from "@/regionAPI/st/st_stock_vehicle/queries";
import { useLocalStorageState } from '@/regionAPI/shared/useLocalStorageState';
import { useSetupBranch as useStockBranch } from "@/regionAPI/og/og_branch/useSetupBranch";
import { DashboardMainTable } from "@/components/data-display";
import { usePagination } from "@/regionAPI/hooks/usePagination";
import type { StockTransferItem } from "@/regionAPI/st/st_stock_transfer/types";

type VehicleStatusFilter = "all" | "new" | "used";
type PrintType = "horizontal" | "vertical";

interface BranchTransferAccount {
  id: number;
  transfer_no: string;
  transfer_date: string;
  from_branch_name: string;
  to_branch_name: string;
  brand: string;
  model: string;
  chassis_no: string;
  cost_price: number;
  vat: number;
  sell_price: number;
}

const TransferReportAccountPage = () => {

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
  const [processedData, setProcessedData] = useState<BranchTransferAccount[]>(
    [],
  );
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);

  const { items } = useStStockTransfer();
  const { items: branches } = useStockBranch();
  const { vehicles: vehicleMasterList } = useVehicleMaster();
  const vehicleMasterMap = useMemo(
    () => new Map(vehicleMasterList.map((v) => [v.chassis_no, v])),
    [vehicleMasterList],
  );

  const [filters, setFilters, resetFilters] = useLocalStorageState('stock.report.transferAccount.filters', {
    from_branch_id: "",
    from_branch_name: "",
    to_branch_id: "",
    to_branch_name: "",
    date_from: "",
    date_to: "",
  });

  const [vehicleStatus, setVehicleStatus] =
    useState<VehicleStatusFilter>("all");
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
  });
  const setModal = (key: keyof typeof modals, val: boolean) =>
    setModals((p) => ({ ...p, [key]: val }));

  const memoizedData = useMemo(() => {
    return items
      .filter((item) => {
        if (
          filters.from_branch_id &&
          String(item.from_branch_id) !== filters.from_branch_id
        )
          return false;
        if (
          filters.to_branch_id &&
          String(item.to_branch_id) !== filters.to_branch_id
        )
          return false;
        if (filters.date_from && item.transfer_date < filters.date_from)
          return false;
        if (filters.date_to && item.transfer_date > filters.date_to)
          return false;
        return true;
      })
      .flatMap((item: StockTransferItem) =>
        item.vehicles
          .filter((v) => {
            if (vehicleStatus === "new") return v.condition === "รถใหม่";
            if (vehicleStatus === "used") return v.condition === "รถมือสอง";
            return true;
          })
          .map((v) => {
            const master = vehicleMasterMap.get(v.chassis_no);
            const cost = master?.cost_price || 0;
            const vat = master?.vat_amount ?? cost * 0.07;
            return {
              ...v,
              model: v.model_name || v.model || v.model_desc || "-",
              transfer_no: item.transfer_no,
              transfer_date: item.transfer_date,
              from_branch_name: item.from_branch_name || "-",
              to_branch_name: item.to_branch_name || "-",
              cost_price: cost,
              vat,
              sell_price: master?.total_cost ?? cost + vat,
            };
          }),
      );
  }, [
    items,
    filters.from_branch_id,
    filters.to_branch_id,
    filters.date_from,
    filters.date_to,
    vehicleStatus,
    vehicleMasterMap,
  ]);

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedResults,
    totalItems: totalResults,
    setCurrentPage,
    setPageSize,
  } = usePagination(processedData);

  const handleResetFilters = () => {
    resetFilters();
    setVehicleStatus("all");
    setPrintType("horizontal");
    setProcessedData([]);
  };

  const totalCost = processedData.reduce((s, r) => s + r.cost_price, 0);
  const totalVat = processedData.reduce((s, r) => s + r.vat, 0);
  const totalSell = processedData.reduce((s, r) => s + r.sell_price, 0);

  const fmt = (n: number) =>
    n.toLocaleString("th-TH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="relative min-h-0 bg-slate-50/50">
      <StepFormLayout
        header={
          <StockStickyFormHeader topOffset="top-0" myPresenceId={presenceMyId} activeUsers={activeUsers}
            title="รายงานการโอนย้ายสินค้าระหว่างสาขา (สรุปทางบัญชี)"
            icon={TbArrowsTransferDown}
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
                          "TransferReportAccount.xlsx",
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
          className="space-y-6 flex-1 overflow-y-auto custom-scrollbar p-8"
        >
          {/* Unified Filter Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300">
            <div
              onClick={() => setIsFilterExpanded(!isFilterExpanded)}
              className="px-6 py-4 border-b border-slate-100 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 transition-colors"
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
                    label="สาขาต้นทาง"
                    value={filters.from_branch_name}
                    onClick={() => setModal("from_branch", true)}
                  />
                  <LookupField
                    label="สาขาปลายทาง"
                    value={filters.to_branch_name}
                    onClick={() => setModal("to_branch", true)}
                  />
                  <DatePicker
                    label="เริ่มต้นวันที่"
                    value={filters.date_from}
                    onChange={(val) =>
                      setFilters((p) => ({ ...p, date_from: val }))
                    }
                  />
                  <DatePicker
                    label="สิ้นสุดวันที่"
                    value={filters.date_to}
                    onChange={(val) =>
                      setFilters((p) => ({ ...p, date_to: val }))
                    }
                  />
                </FormSection>

                {/* Segmented Options */}
                <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex flex-wrap items-center gap-6">
                    <SegmentedControl
                      label="สภาพรถ"
                      value={vehicleStatus}
                      onChange={(val) =>
                        setVehicleStatus(val as VehicleStatusFilter)
                      }
                      options={[
                        { label: "ทั้งหมด", value: "all" },
                        { label: "รถใหม่", value: "new" },
                        { label: "รถมือสอง", value: "used" },
                      ]}
                    />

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
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-500 flex items-center justify-center shrink-0 border border-primary-100">
                    <TbChartBar size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                      รายการโอนย้ายทั้งหมด
                    </div>
                    <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                      {processedData.length}{" "}
                      <span className="text-sm font-medium text-slate-400">
                        คัน
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0 border border-indigo-100">
                    <TbCoins size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                      ราคาทุนรวมสุทธิ
                    </div>
                    <div className="text-2xl font-black text-slate-800 tracking-tight mt-1">
                      {fmt(totalCost)}{" "}
                      <span className="text-sm font-medium text-slate-400">
                        THB
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-100">
                    <TbCoins size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                      มูลค่ารวม (VAT)
                    </div>
                    <div className="text-2xl font-black text-emerald-600 tracking-tight mt-1">
                      {fmt(totalSell)}{" "}
                      <span className="text-sm font-medium text-slate-400">
                        THB
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dashboard Table wrapper */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <DashboardMainTable
                  title="รายละเอียดบัญชีโอนย้ายสินค้าระหว่างสาขา"
                  subtitle={`ข้อมูล ณ วันที่ออกรายงาน | รวมทั้งหมด ${processedData.length} คัน`}
                  icon={TbArrowsTransferDown}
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
                      header: "สาขาปลายทาง",
                      key: "to_branch_name",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-800 font-bold text-sm"
                        >
                          {row.to_branch_name}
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
                      header: "เลขตัวถัง (VIN)",
                      key: "chassis_no",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-900 font-bold font-mono tracking-widest text-[13px]"
                        >
                          {row.chassis_no}
                        </BodyText>
                      ),
                    },
                    {
                      header: "ราคาทุน (Cost)",
                      align: "right",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-600 font-bold font-mono text-[13px]"
                        >
                          {fmt(row.cost_price)}
                        </BodyText>
                      ),
                    },
                    {
                      header: "VAT (7%)",
                      align: "right",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-slate-400 font-medium font-mono text-[13px]"
                        >
                          {fmt(row.vat)}
                        </BodyText>
                      ),
                    },
                    {
                      header: "ยอดรวม (Total)",
                      align: "right",
                      render: (row) => (
                        <BodyText
                          as="span"
                          className="text-indigo-600 font-black font-mono text-[14px]"
                        >
                          {fmt(row.sell_price)}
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
                    <div className="bg-slate-50/70 px-8 py-5 border-t border-slate-200 flex items-center justify-end font-sans font-bold">
                      <div className="flex items-center gap-6">
                        <div className="flex flex-col items-end">
                          <span className="text-slate-400 text-[10px] tracking-wider uppercase font-semibold">
                            Net Cost
                          </span>
                          <span className="text-[15px] font-bold text-slate-700 font-mono">
                            {fmt(totalCost)}
                          </span>
                        </div>
                        <div className="flex flex-col items-end pl-6 border-l border-slate-200">
                          <span className="text-indigo-400 text-[10px] tracking-wider uppercase font-semibold">
                            VAT Total
                          </span>
                          <span className="text-[15px] font-bold text-indigo-600 font-mono">
                            {fmt(totalVat)}
                          </span>
                        </div>
                        <div className="flex flex-col items-end pl-6 border-l border-slate-200">
                          <span className="text-primary-500 text-[10px] tracking-wider uppercase font-semibold">
                            Grand Total (THB)
                          </span>
                          <span className="text-[20px] font-black text-slate-900 font-mono">
                            {fmt(totalSell)}
                          </span>
                        </div>
                      </div>
                    </div>
                  }
                />
              </div>
            </div>
          ) : (
            /* Empty / Placeholder State */
            <div className="bg-white rounded-2xl border border-slate-200 py-28 text-center shadow-sm">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-200/50 shadow-inner">
                <TbArrowsTransferDown className="w-10 h-10 text-slate-300" />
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
                กรุณาระบุช่วงวันที่และสาขาที่ต้องการออกรายงาน จากนั้นกดปุ่ม{" "}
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
        <ScrollToTop containerRef={scrollRef} />
      </StepFormLayout>
    </div>
  );
};

export default TransferReportAccountPage;


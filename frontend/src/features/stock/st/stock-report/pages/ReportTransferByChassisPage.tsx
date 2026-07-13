import { usePresence } from '@/regionAPI/presence/queries';
import {
  ScrollToTop,
  StepFormLayout,
  Button,
  BodyText,
  SectionTitle,
} from "@/components";
import { StockStickyFormHeader } from '@/features/stock/components';
import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { exportRawToExcel } from "@/regionAPI/st/st_excel_utils/utils/excelUtils";
import { FaMagnifyingGlass } from "react-icons/fa6";
import {
  TbChartBar,
  TbFilter,
  TbPrinter,
  TbPlayerPlay,
  TbUser,
  TbDownload,
  TbRefresh,
  TbChevronDown,
  TbChevronUp,
  TbChecklist,
  TbCalendarStats,
  TbHistory,
} from "react-icons/tb";
import { useStStockTransfer } from "@/regionAPI/st/st_stock_transfer/queries";
import { useAuth } from "@/regionAPI/auth/useAuth";
import { DashboardMainTable } from "@/components/data-display";
import { usePagination } from '@/regionAPI/hooks/usePagination';
import type { Account } from '@/regionAPI/auth/types';
import {
  StockTransferItem,
  TransferVehicle,
} from "@/regionAPI/st/st_stock_transfer/types";

interface ChassisTransferHistory extends TransferVehicle {
  transfer_no: string;
  transfer_date: string;
  from_branch_name: string;
  current_status: string;
}

const ReportTransferByChassisPage = () => {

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
  const { items } = useStStockTransfer();
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account
    ? `${account.acc_fname} ${account.acc_lname}`
    : "แอดมินระบบ";

  const [searchTerm, setSearchTerm] = useState("");
  const [shouldScroll, setShouldScroll] = useState(false);
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);
  const [showResults, setShowResults] = useState(false);
  const [processedData, setProcessedData] = useState<ChassisTransferHistory[]>(
    [],
  );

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

  const vehicleTransfers: ChassisTransferHistory[] = useMemo(() => {
    return items.flatMap((item: StockTransferItem) =>
      item.vehicles.map((v) => ({
        ...v,
        transfer_no: item.transfer_no,
        transfer_date: item.transfer_date,
        from_branch_name: item.from_branch_name || "-",
        current_status: item.status,
      })),
    );
  }, [items]);

  const filteredTransfers: ChassisTransferHistory[] = useMemo(() => {
    if (!searchTerm) return vehicleTransfers;
    return vehicleTransfers.filter((item) => {
      return (
        item.chassis_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.transfer_no.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [vehicleTransfers, searchTerm]);

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedResults,
    setCurrentPage,
    setPageSize,
  } = usePagination(processedData);

  const handleResetFilters = () => {
    setSearchTerm("");
    setProcessedData([]);
    setShowResults(false);
  };

  const handleProcess = () => {
    setProcessedData(filteredTransfers);
    setShowResults(true);
    setShouldScroll(true);
  };

  const completedCount = processedData.filter(
    (v) => v.current_status === "completed",
  ).length;

  return (
    <div className="relative min-h-0 bg-slate-50/50">
      <StepFormLayout
        header={
          <StockStickyFormHeader topOffset="top-0" myPresenceId={presenceMyId} activeUsers={activeUsers}
            title="รายงานการโอนย้ายตามเลขตัวถัง"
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
                          "TransferByChassisReport.xlsx",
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
                  onClick={handleProcess}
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
                  เงื่อนไขการค้นหาประวัติ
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
                {/* Search Field Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div className="relative group/field flex flex-col">
                    <BodyText
                      as="label"
                      className="text-base font-semibold text-slate-700 ml-1 mb-1"
                    >
                      เลขตัวถัง หรือ เลขที่ใบโอน
                    </BodyText>
                    <div className="relative">
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleProcess()}
                        placeholder="ระบุเลขเพื่อค้นหา..."
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-zinc-200 text-[14px] font-bold text-slate-950 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none bg-white transition-all shadow-sm"
                      />
                      <FaMagnifyingGlass
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/field:text-primary-500 transition-colors"
                        size={16}
                      />
                    </div>
                  </div>
                </div>

                {/* Segmented Options */}
                <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-6">
                  <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 text-xs font-semibold text-amber-800 flex items-center gap-2">
                    <TbHistory size={16} />{" "}
                    ค้นหาประวัติการเคลื่อนย้ายและโอนย้ายรถรายตัวถัง (VIN)
                    เพื่อตรวจสอบเส้นทางการขนส่ง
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
                      onClick={handleProcess}
                    >
                      เริ่มประมวลผล
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Results Section */}
          {showResults &&
            (processedData.length > 0 ? (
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
                        ประวัติการเคลื่อนย้ายทั้งหมด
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
                      <TbCalendarStats size={24} />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                        โอนย้ายสำเร็จแล้ว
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
                      <TbUser size={24} />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                        ผู้ออกรายงาน
                      </div>
                      <div className="text-xl font-black text-slate-800 tracking-tight mt-1">
                        {userName}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dashboard Table wrapper */}
                <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
                  <DashboardMainTable
                    title="ประวัติการเคลื่อนย้ายรายคัน"
                    subtitle={`ข้อมูล ณ วันที่ออกรายงาน | ประวัติการเคลื่อนย้าย ${processedData.length} รายการ`}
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
                        header: "เลขตัวถัง (VIN)",
                        key: "chassis_no",
                        render: (row) => (
                          <BodyText
                            as="span"
                            className="text-primary-600 font-bold tracking-wider font-mono text-sm"
                          >
                            {row.chassis_no}
                          </BodyText>
                        ),
                      },
                      {
                        header: "เลขเครื่องยนต์",
                        key: "engine_no",
                        render: (row) => (
                          <BodyText
                            as="span"
                            className="text-slate-600 font-medium font-mono text-xs"
                          >
                            {row.engine_no || "-"}
                          </BodyText>
                        ),
                      },
                      {
                        header: "ยี่ห้อ / รุ่น / สี",
                        render: (row) => (
                          <div className="flex flex-col">
                            <BodyText
                              as="span"
                              className="text-slate-800 font-bold text-sm"
                            >
                              {row.brand} {row.model}
                            </BodyText>
                            <BodyText
                              as="span"
                              className="text-[10px] font-bold text-slate-400 tracking-widest mt-1 uppercase"
                            >
                              {row.color}
                            </BodyText>
                          </div>
                        ),
                      },
                      {
                        header: "เลขที่ใบโอน",
                        key: "transfer_no",
                        render: (row) => (
                          <BodyText
                            as="span"
                            className="text-indigo-600 font-bold tracking-wider font-mono text-sm"
                          >
                            {row.transfer_no}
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
                        header: "จากสาขา",
                        key: "from_branch_name",
                        render: (row) => (
                          <BodyText
                            as="span"
                            className="text-slate-700 font-bold text-sm"
                          >
                            {row.from_branch_name}
                          </BodyText>
                        ),
                      },
                      {
                        header: "สถานะ",
                        align: "center",
                        render: (row) => {
                          const statusStyles: Record<string, string> = {
                            completed: 'bg-emerald-50 text-emerald-700 border-emerald-100',
                            received: 'bg-emerald-50 text-emerald-700 border-emerald-100',
                            approved: 'bg-blue-50 text-blue-700 border-blue-100',
                            pending: 'bg-amber-50 text-amber-700 border-amber-100',
                            cancelled: 'bg-rose-50 text-rose-700 border-rose-100',
                          };
                          const statusLabels: Record<string, string> = {
                            completed: 'โอนแล้ว',
                            received: 'รับแล้ว',
                            approved: 'อนุมัติแล้ว',
                            pending: 'รอโอน',
                            cancelled: 'ยกเลิก',
                          };
                          return (
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border uppercase tracking-wider ${statusStyles[row.current_status] || statusStyles.pending}`}>
                              {statusLabels[row.current_status] || row.current_status}
                            </span>
                          );
                        },
                      },
                    ]}
                    pagination={{
                      currentPage,
                      totalItems: processedData.length,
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
                            รายการเคลื่อนย้ายสะสม:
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
              <div className="bg-white rounded-xl border border-zinc-200 py-28 text-center shadow-sm">
                <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-200/50 shadow-inner">
                  <TbHistory className="w-10 h-10 text-slate-300" />
                </div>
                <SectionTitle
                  as="h4"
                  className="text-lg font-bold text-slate-700"
                >
                  ไม่พบประวัติการเคลื่อนย้าย
                </SectionTitle>
                <BodyText
                  as="p"
                  className="text-xs text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed"
                >
                  กรุณาระบุเลขตัวถัง (VIN)
                  หรือเลขที่ใบโอนที่ต้องการค้นหาอีกครั้ง
                </BodyText>
              </div>
            ))}
        </div>
        <ScrollToTop containerRef={scrollRef} />
      </StepFormLayout>
    </div>
  );
};

export default ReportTransferByChassisPage;

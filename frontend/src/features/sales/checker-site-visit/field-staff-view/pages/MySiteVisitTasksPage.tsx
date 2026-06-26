// ──────────────────────────────────────────────────────────────────────────────
// field-staff-view / pages / MySiteVisitTasksPage.tsx
// Menu 1 (Field Staff): รายการงานลงพื้นที่ของฉัน - Mobile-Friendly Card Layout + Desktop Responsive Data Table
// ──────────────────────────────────────────────────────────────────────────────
import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  TbSearch,
  TbMapPin,
  TbClipboardList,
  TbCircleCheck,
  TbCircleX,
  TbArrowRight,
  TbEye,
  TbDownload,
  TbFileExport,
} from "react-icons/tb";
import type { SiteVisitTask } from "../../types";
import {
  PageTitle,
  SectionTitle,
  BodyText,
} from "@/components/data-display/Typography";
import { MetricCard } from "@/components/dashboard/DashboardMetrics";
import DashboardMainTable from "@/components/data-display/DashboardMainTable";
import { formatDate } from "@/utils/format";
import { useSiteVisitTasks } from "../../hooks";
import {
  STATUS_CONFIG,
  type FilterStatus,
} from "../../constants/statusConfigs";
import { StatusBadge, RiskBadge } from "../../components";
import { TaskCard } from "../components";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usePresence } from "@/regionAPI/presence/hook";
import ActiveUserPresence from "@/components/data-display/ActiveUserPresence";

const MY_STAFF_ID = "EMP001";
const PAGE_SIZE = 10;

const MOCK_MY_TASKS: SiteVisitTask[] = [
  {
    id: 101,
    requestNo: "SV-2026-0001",
    requestDate: "2026-06-20",
    customerName: "น.ส. ปวีณ์นุช ศรีสุข",
    address: "88/12 ถ.รามคำแหง แขวงหัวหมาก เขตบางกะปิ กรุงเทพฯ",
    phone: "089-123-4567",
    saleType: "ขายผ่อน",
    customerScore: 82,
    DownPayment: 5000,
    branch: "สาขากรุงเทพ (BKK001)",
    status: "pending_visit",
    riskLevel: "low",
    assignedTo: MY_STAFF_ID,
    assignedToName: "สมชาย ใจดี",
    assignedDate: "2026-06-21",
  },
  {
    id: 102,
    requestNo: "SV-2026-0002",
    requestDate: "2026-06-18",
    customerName: "นาย ธนกฤต ภูมิใจ",
    address: "55 หมู่ 3 ต.สุเทพ อ.เมือง เชียงใหม่",
    phone: "081-222-3344",
    saleType: "ขายสินเชื่อ",
    financeCompany: "KTC",
    customerScore: 61,
    DownPayment: 15000,
    branch: "สาขาเชียงใหม่ (CNX001)",
    status: "pending_visit",
    riskLevel: "high",
    assignedTo: MY_STAFF_ID,
    assignedToName: "สมชาย ใจดี",
    assignedDate: "2026-06-19",
  },
  {
    id: 103,
    requestNo: "SV-2026-0003",
    requestDate: "2026-06-12",
    customerName: "นางสาว ศิริพร แสงทอง",
    address: "101/9 ถ.วิชิตสงคราม อ.กะทู้ ภูเก็ต",
    phone: "095-888-7777",
    saleType: "ไฟแนนซ์",
    financeCompany: "AEON",
    customerScore: 74,
    DownPayment: 7000,
    branch: "สาขาภูเก็ต (HKT001)",
    status: "visit_approved",
    riskLevel: "low",
    assignedTo: MY_STAFF_ID,
    assignedToName: "สมชาย ใจดี",
    assignedDate: "2026-06-13",
    remark: "ผ่านการลงพื้นที่ เอกสารครบ",
  },
  {
    id: 104,
    requestNo: "SV-2026-0004",
    requestDate: "2026-06-10",
    customerName: "นาย เอกชัย วัฒนกิจ",
    address: "7/1 ถ.มิตรภาพ อ.เมือง ขอนแก่น",
    phone: "086-555-1212",
    saleType: "ขายสด",
    customerScore: 39,
    DownPayment: 0,
    branch: "สาขาขอนแก่น (KKN001)",
    status: "visit_rejected",
    riskLevel: "high",
    assignedTo: MY_STAFF_ID,
    assignedToName: "สมชาย ใจดี",
    assignedDate: "2026-06-11",
    remark: "ไม่พบกิจการตามที่แจ้ง / ข้อมูลไม่สอดคล้อง",
  },
  {
    id: 105,
    requestNo: "SV-2026-0005",
    requestDate: "2026-06-22",
    customerName: "บริษัท ไททันเทรด จำกัด",
    address: "199/2 ถ.พหลโยธิน แขวงสามเสนใน เขตพญาไท กรุงเทพฯ",
    phone: "02-123-4567",
    saleType: "ขายผ่อน",
    customerScore: 90,
    DownPayment: 12000,
    branch: "สาขากรุงเทพ (BKK001)",
    status: "pending_visit",
    riskLevel: "low",
    assignedTo: MY_STAFF_ID,
    assignedToName: "สมชาย ใจดี",
    assignedDate: "2026-06-23",
  },
];

export default function MySiteVisitTasksPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isMock, setIsMock] = useState(() => {
    if (typeof window === "undefined") return false;
    const p = new URLSearchParams(window.location.search);
    const v = p.get("mock");
    return v === "1" || v === "true" || v === "" || p.has("mock");
  });

  const { myTasks } = useSiteVisitTasks(MY_STAFF_ID);
  const dataSource = isMock ? MOCK_MY_TASKS : myTasks;

  const { account } = useAuth();
  const currentUser = account
    ? `${account.acc_fname || ""} ${account.acc_lname || ""}`.trim()
    : localStorage.getItem("userName") ||
      localStorage.getItem("user_name") ||
      "ผู้ใช้งาน";
  const pageKey =
    typeof window !== "undefined"
      ? window.location.pathname
      : "my-site-visit-tasks";
  const { users: activeUsers } = usePresence(
    currentUser,
    pageKey,
    account?.branch_name || "Sunshine",
    account?.department || "ไม่ระบุแผนก",
  );

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return dataSource.filter((t) => {
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (term)
        return (
          t.requestNo.toLowerCase().includes(term) ||
          t.customerName.toLowerCase().includes(term)
        );
      return true;
    });
  }, [dataSource, search, statusFilter]);

  const counts = useMemo(
    () => ({
      all: dataSource.length,
      pending_visit: dataSource.filter((t) => t.status === "pending_visit")
        .length,
      visit_approved: dataSource.filter((t) => t.status === "visit_approved")
        .length,
      visit_rejected: dataSource.filter((t) => t.status === "visit_rejected")
        .length,
    }),
    [dataSource],
  );

  const handleStartVisit = (task: SiteVisitTask) =>
    navigate("/sales/checker-site-visit/submit", { state: { task } });

  const handleSelect = (item: SiteVisitTask) => {
    if (item.status === "pending_visit") {
      handleStartVisit(item);
    }
  };

  const handleSearch = (v: string) => {
    setSearch(v);
    setCurrentPage(1);
  };

  const handleStatusFilter = (v: FilterStatus) => {
    setStatusFilter(v);
    setCurrentPage(1);
  };

  const paginated = useMemo(
    () =>
      filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage],
  );

  // ── Table columns ────────────────────────────────────────────────────────────
  const columns = [
    {
      header: "เลขที่คำขอ",
      key: "requestNo",
      width: "12%",
      render: (item: SiteVisitTask) => (
        <BodyText as="span" className="text-xs font-medium text-primary-600">
          {item.requestNo}
        </BodyText>
      ),
    },
    {
      header: "วันที่มอบหมาย",
      key: "assignedDate",
      width: "12%",
      render: (item: SiteVisitTask) => (
        <BodyText as="span" className="text-xs text-gray-600">
          {formatDate(item.assignedDate)}
        </BodyText>
      ),
    },
    {
      header: "ชื่อลูกค้า",
      key: "customerName",
      width: "24%",
      render: (item: SiteVisitTask) => (
        <div className="min-w-0">
          <SectionTitle as="p" className="text-xs text-gray-900 truncate">
            {item.customerName}
          </SectionTitle>
        </div>
      ),
    },
    {
      header: "ประเภทการขาย",
      key: "saleType",
      width: "14%",
      render: (item: SiteVisitTask) => (
        <BodyText as="span" className="text-xs text-gray-600 leading-snug">
          {item.saleType}
        </BodyText>
      ),
    },
    {
      header: "บริษัทไฟแนนซ์",
      key: "financeCompany",
      width: "14%",
      render: (item: SiteVisitTask) => (
        <BodyText as="span" className="text-xs text-gray-600 leading-snug">
          {item.saleType === "ขายสินเชื่อ" || item.saleType === "ไฟแนนซ์"
            ? item.financeCompany || "-"
            : "-"}
        </BodyText>
      ),
    },
    {
      header: "เงินดาวน์",
      key: "DownPayment",
      align: "right" as const,
      width: "10%",
      render: (item: SiteVisitTask) => (
        <BodyText
          as="span"
          className="text-xs font-medium text-emerald-600 tabular-nums"
        >
          ฿{item.DownPayment.toLocaleString()}
        </BodyText>
      ),
    },
    {
      header: "คะแนนลูกค้า",
      key: "customerScore",
      align: "center" as const,
      width: "10%",
      render: (item: SiteVisitTask) => (
        <BodyText as="span" className="text-xs font-medium text-gray-700">
          {item.customerScore !== undefined ? item.customerScore : "-"}
        </BodyText>
      ),
    },
    {
      header: "ความเสี่ยง",
      key: "riskLevel",
      width: "12%",
      render: (item: SiteVisitTask) => <RiskBadge riskLevel={item.riskLevel} />,
    },
    {
      header: "สถานะ",
      key: "status",
      width: "10%",
      render: (item: SiteVisitTask) => <StatusBadge status={item.status} />,
    },
    {
      header: "ดำเนินการ",
      key: "action",
      align: "center" as const,
      width: "12%",
      render: (item: SiteVisitTask) => {
        const isDone =
          item.status === "visit_approved" || item.status === "visit_rejected";
        return (
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 transition-all active:scale-95"
              title="ดูใบคำขอ"
            >
              <TbEye size={15} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 transition-all active:scale-95"
              title="ดาวน์โหลดใบคำขอ"
            >
              <TbDownload size={15} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 transition-all active:scale-95"
              title="Export"
            >
              <TbFileExport size={15} />
            </button>
            {isDone ? (
              <span
                className={`inline-flex h-8 min-w-[82px] items-center justify-center gap-1 rounded-lg border px-3 text-[10px] font-normal ${item.status === "visit_approved" ? "bg-emerald-50 text-emerald-600 border-emerald-150" : "bg-red-50 text-red-600 border-red-150"}`}
              >
                เสร็จสิ้น
              </span>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartVisit(item);
                }}
                className="inline-flex h-8 min-w-[82px] items-center justify-center gap-1 rounded-lg bg-primary-50 border border-primary-200 px-3 text-xs font-normal text-primary-600 hover:bg-primary-100 transition-all active:scale-95"
              >
                ลงพื้นที่
                <TbArrowRight size={13} />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5 p-4 sm:p-6 lg:p-8 bg-white min-h-full">
      {/* ── Header ── */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 bg-primary-50 rounded-xl border border-primary-100 text-primary-600">
              <TbMapPin size={20} />
            </div>
            <PageTitle as="h1" className="text-xl text-gray-900">
              งานลงพื้นที่ของฉัน
            </PageTitle>
          </div>
          <BodyText as="p" className="text-sm text-gray-500">
            รายการงานลงพื้นที่ที่ได้รับมอบหมาย — สำหรับพนักงาน:{" "}
            <BodyText as="strong" className="text-gray-700 font-medium">
              {MY_STAFF_ID}
            </BodyText>
          </BodyText>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          {activeUsers && activeUsers.length > 0 && (
            <ActiveUserPresence
              users={activeUsers}
              myId={String(account?.acc_id || "")}
            />
          )}
          <button
            type="button"
            onClick={() => setIsMock((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-normal shadow-sm border transition-all active:scale-95
              ${isMock ? "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`}
            title="เปิด/ปิดข้อมูลจำลอง (Mockup)"
          >
            <TbClipboardList className="h-4 w-4" />
            Mockup
          </button>
        </div>
      </header>

      {/* ── Metric Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          icon={<TbClipboardList size={20} />}
          title="งานทั้งหมด"
          value={`${counts.all} รายการ`}
          trend="งานที่ได้รับมอบหมายทั้งหมด"
          trendUp={true}
        />
        <MetricCard
          icon={<TbMapPin size={20} />}
          title="รอลงพื้นที่"
          value={`${counts.pending_visit} รายการ`}
          trend="รอพนักงานลงพื้นที่ตรวจสอบ"
          trendUp={false}
        />
        <MetricCard
          icon={<TbCircleCheck size={20} />}
          title="อนุมัติแล้ว"
          value={`${counts.visit_approved} รายการ`}
          trend="ลงพื้นที่เรียบร้อย - อนุมัติ"
          trendUp={true}
        />
        <MetricCard
          icon={<TbCircleX size={20} />}
          title="ไม่ผ่าน"
          value={`${counts.visit_rejected} รายการ`}
          trend="ลงพื้นที่เรียบร้อย - ไม่ผ่าน"
          trendUp={false}
        />
      </div>

      {/* ── Filter Bar ── */}
      <div className="flex flex-wrap items-center gap-2 justify-between">
        {/* Left: filter pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {(Object.keys(STATUS_CONFIG) as FilterStatus[]).map((key) => {
            const cfg = STATUS_CONFIG[key];
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleStatusFilter(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-normal transition-all active:scale-95
                  ${active ? `${cfg.color} shadow-sm` : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"}`}
              >
                {cfg.icon}
                {cfg.label}
                <span
                  className={`ml-1 min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-[10px] font-medium
                  ${active ? "bg-white/60" : "bg-gray-100"}`}
                >
                  {counts[key]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: result count + search */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <BodyText
            as="span"
            className="text-xs text-gray-400 whitespace-nowrap"
          >
            {filtered.length} รายการ
          </BodyText>
          <div className="relative w-full sm:w-64">
            <TbSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="ค้นหาเลขที่ / ลูกค้า / ร้านค้า..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-white focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10 outline-none text-xs font-normal transition-all shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* ── Desktop Table (md+) ── */}
      <div className="hidden md:block">
        <DashboardMainTable<SiteVisitTask>
          title="งานลงพื้นที่ของฉัน"
          subtitle={`แสดงผล ${paginated.length} จาก ${filtered.length} รายการ`}
          icon={TbMapPin}
          isWhiteHeader={true}
          data={paginated}
          columns={columns}
          onRowClick={handleSelect}
          emptyMessage="ไม่มีรายการงานลงพื้นที่"
          pagination={{
            currentPage,
            totalItems: filtered.length,
            pageSize: PAGE_SIZE,
            onPageChange: setCurrentPage,
            onPageSizeChange: () => {},
            pageSizeOptions: [PAGE_SIZE],
          }}
        />
      </div>

      {/* ── Mobile Cards (< md) ── */}
      <div className="block md:hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400 bg-white rounded-2xl border border-gray-200">
            <TbClipboardList size={40} className="mb-3 opacity-40" />
            <BodyText as="p" className="text-sm">
              ไม่มีรายการงานลงพื้นที่
            </BodyText>
          </div>
        ) : (
          <>
            <div className="space-y-2.5">
              {paginated.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onStart={handleStartVisit}
                />
              ))}
            </div>

            {/* Mobile Pagination */}
            <div className="flex items-center justify-between mt-4 px-1">
              <BodyText as="span" className="text-xs text-gray-400">
                หน้า {currentPage} /{" "}
                {Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))}
              </BodyText>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-normal text-gray-600
                             hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  ← ก่อนหน้า
                </button>
                <button
                  type="button"
                  disabled={
                    currentPage >= Math.ceil(filtered.length / PAGE_SIZE)
                  }
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-normal text-gray-600
                             hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  ถัดไป →
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

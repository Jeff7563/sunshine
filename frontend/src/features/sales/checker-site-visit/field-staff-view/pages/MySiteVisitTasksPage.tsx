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
  TbFileExport,
} from "react-icons/tb";
import type { SiteVisitTask } from '@/regionAPI/sl/sl_checker_site_visit/types';
import {
  PageTitle,
  SectionTitle,
  BodyText,
} from "@/components/data-display/Typography";
import { MetricCard } from "@/components/dashboard/DashboardMetrics";
import DashboardMainTable from "@/components/data-display/DashboardMainTable";
import { formatDate } from '@/utils/core/format';
import { useSiteVisitTasks } from '@/regionAPI/sl/sl_checker_site_visit/hooks';
import {
  STATUS_CONFIG,
  FIELD_STAFF_FILTER_KEYS,
  type FilterStatus,
} from '@/regionAPI/sl/sl_checker_site_visit/constants/statusConfigs';
import { StatusBadge, RiskBadge, RequestDetailModal, ExportFormatModal } from "../../components";
import { TaskCard } from "../components";
import { useAuth } from "@/regionAPI/auth/useAuth";
import { usePresence } from "@/regionAPI/presence/queries";
import ActiveUserPresence from "@/components/data-display/ActiveUserPresence";

const PAGE_SIZE = 10;

export default function MySiteVisitTasksPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewItem, setViewItem] = useState<SiteVisitTask | null>(null);
  const [exportItem, setExportItem] = useState<SiteVisitTask | null>(null);

  const { account } = useAuth();
  const currentUser = account
    ? `${account.acc_fname || ""} ${account.acc_lname || ""}`.trim()
    : localStorage.getItem("userName") ||
      localStorage.getItem("user_name") ||
      "ผู้ใช้งาน";
  const myStaffId =
    account?.acc_id != null ? String(account.acc_id) : undefined;
  const { myTasks } = useSiteVisitTasks(myStaffId);
  const pageKey =
    typeof window !== "undefined"
      ? window.location.pathname
      : "my-site-visit-tasks";
  const { users: activeUsers } = usePresence(
    currentUser,
    pageKey,
    account?.branch_name || "Sunshine",
    account?.department || "ไม่ระบุแผนก",
    account?.acc_user,
  );

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return myTasks.filter((t) => {
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (term)
        return (
          t.requestNo.toLowerCase().includes(term) ||
          t.customerName.toLowerCase().includes(term)
        );
      return true;
    });
  }, [myTasks, search, statusFilter]);

  const counts = useMemo(
    () => ({
      all: myTasks.length,
      pending_review: 0,
      pending_visit: myTasks.filter((t) => t.status === "pending_visit")
        .length,
      visit_approved: myTasks.filter((t) => t.status === "visit_approved")
        .length,
      visit_rejected: myTasks.filter((t) => t.status === "visit_rejected")
        .length,
    }),
    [myTasks],
  );

  const handleStartVisit = (task: SiteVisitTask) =>
    navigate("/sales/checker-site-visit/submit", { state: { task } });

  const handleSelect = (item: SiteVisitTask) => {
    if (item.status === "pending_visit") {
      handleStartVisit(item);
    }
  };

  const handleView = (item: SiteVisitTask) => setViewItem(item);
  const handleExport = (item: SiteVisitTask) => setExportItem(item);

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
                handleView(item);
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
                handleExport(item);
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 transition-all active:scale-95"
              title="Export"
            >
              <TbFileExport size={15} />
            </button>
            {isDone ? (
              <span
                className={`inline-flex h-8 min-w-[82px] items-center justify-center gap-1 rounded-lg border px-3 text-[10px] font-normal ${item.status === "visit_approved" ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "bg-red-50 text-red-600 border-red-200"}`}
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
              {currentUser}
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
          {FIELD_STAFF_FILTER_KEYS.map((key) => {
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
          <div className="flex w-full sm:w-64 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 shadow-sm transition-all focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-500/10">
            <TbSearch className="h-4 w-4 shrink-0 text-gray-400" aria-hidden />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="ค้นหาเลขที่ / ลูกค้า / ร้านค้า..."
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-xs font-normal text-gray-800 outline-none placeholder:text-gray-400 focus:ring-0"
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
                  onView={handleView}
                  onExport={handleExport}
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

      <RequestDetailModal
        open={viewItem !== null}
        item={viewItem}
        onClose={() => setViewItem(null)}
      />
      <ExportFormatModal
        open={exportItem !== null}
        item={exportItem}
        onClose={() => setExportItem(null)}
      />
    </div>
  );
}

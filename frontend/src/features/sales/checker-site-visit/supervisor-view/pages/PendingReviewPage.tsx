import { useState, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  TbClipboardList,
  TbArrowRight,
  TbMapPin,
  TbArrowsSort,
  TbCircleCheck,
  TbCircleX,
  TbSearch,
  TbHourglass,
  TbEye,
} from "react-icons/tb";
import type { ProductSalesRequest } from "@/regionAPI/sl/sl_checker_site_visit/types";
import {
  PageTitle,
  SectionTitle,
  BodyText,
} from "@/components/data-display/Typography";
import { MetricCard } from "@/components/dashboard/DashboardMetrics";
import DashboardMainTable from "@/components/data-display/DashboardMainTable";
import { formatDate } from "@/utils/core/format";
import { useProductRequests } from "@/regionAPI/sl/sl_checker_site_visit/hooks";
import { RequestMobileCard, FilterDropdown } from "../components";
import { StatusBadge, RequestDetailModal } from "../../components";
import {
  STATUS_CONFIG,
  type FilterStatus,
} from "@/regionAPI/sl/sl_checker_site_visit/constants/statusConfigs";
import { useSetupBranch } from "@/regionAPI/og/og_branch/useSetupBranch";
import { useAuth } from "@/regionAPI/auth/useAuth";
import { usePresence } from "@/regionAPI/presence/queries";
import ActiveUserPresence from "@/components/data-display/ActiveUserPresence";

// ─── Constants ────────────────────────────────────────────────────────────────
const PAGE_SIZE = 10;

type SortKey = "date_desc" | "date_asc" | "amount_desc" | "amount_asc";
const DEFAULT_SORT: SortKey = "date_asc";
const DEFAULT_STATUS: FilterStatus = "pending_review";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "date_desc", label: "วันที่ (ล่าสุด)" },
  { value: "date_asc", label: "วันที่ (เก่าสุด)" },
  { value: "amount_desc", label: "วงเงิน (มาก → น้อย)" },
  { value: "amount_asc", label: "วงเงิน (น้อย → มาก)" },
];

// ─── Page Component ───────────────────────────────────────────────────────────
export default function PendingReviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { requests } = useProductRequests();
  const { items: branchItems } = useSetupBranch();

  const branchNames = useMemo(
    () => ["ทั้งหมด", ...branchItems.map((b) => b.og_branch_name)],
    [branchItems],
  );

  const { account } = useAuth();
  const currentUser = account
    ? `${account.acc_fname || ""} ${account.acc_lname || ""}`.trim()
    : localStorage.getItem("userName") ||
      localStorage.getItem("user_name") ||
      "ผู้ใช้งาน";
  const pageKey =
    typeof window !== "undefined" ? window.location.pathname : "pending-review";
  const { users: activeUsers } = usePresence(
    currentUser,
    pageKey,
    account?.branch_name || "Sunshine",
    account?.department || "ไม่ระบุแผนก",
    account?.acc_user,
  );

  // ── Filter & Sort state ─────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("ทั้งหมด");
  const [sort, setSort] = useState<SortKey>(DEFAULT_SORT);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>(DEFAULT_STATUS);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewItem, setViewItem] = useState<ProductSalesRequest | null>(null);

  const counts = useMemo(
    () => ({
      all: requests.length,
      pending_review: requests.filter((r) => r.status === "pending_review")
        .length,
      pending_visit: requests.filter((r) => r.status === "pending_visit")
        .length,
      visit_approved: requests.filter((r) => r.status === "visit_approved")
        .length,
      visit_rejected: requests.filter((r) => r.status === "visit_rejected")
        .length,
    }),
    [requests],
  );

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    let list = requests.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (branch !== "ทั้งหมด" && r.branch !== branch) return false;
      if (term) {
        return (
          r.requestNo.toLowerCase().includes(term) ||
          r.customerName.toLowerCase().includes(term) ||
          r.phone.includes(term)
        );
      }
      return true;
    });
    // Sort
    list = [...list].sort((a, b) => {
      if (sort === "date_desc")
        return (
          new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime()
        );
      if (sort === "date_asc")
        return (
          new Date(a.requestDate).getTime() - new Date(b.requestDate).getTime()
        );
      if (sort === "amount_desc") return b.DownPayment - a.DownPayment;
      if (sort === "amount_asc") return a.DownPayment - b.DownPayment;
      return 0;
    });
    return list;
  }, [requests, search, statusFilter, branch, sort]);

  // Reset to page 1 whenever filter changes
  const handleSearch = (v: string) => {
    setSearch(v);
    setCurrentPage(1);
  };
  const handleBranch = (v: string) => {
    setBranch(v);
    setCurrentPage(1);
  };
  const handleSort = (v: SortKey) => {
    setSort(v);
    setCurrentPage(1);
  };
  const handleStatusFilter = (v: FilterStatus) => {
    setStatusFilter(v);
    setCurrentPage(1);
  };
  const handleResetFilters = () => {
    setSearch("");
    setBranch("ทั้งหมด");
    setSort(DEFAULT_SORT);
    setStatusFilter(DEFAULT_STATUS);
    setCurrentPage(1);
  };

  const hasActiveFilters =
    search !== "" ||
    branch !== "ทั้งหมด" ||
    sort !== DEFAULT_SORT ||
    statusFilter !== DEFAULT_STATUS;

  const paginated = useMemo(
    () =>
      filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage],
  );

  const handleSelect = (item: ProductSalesRequest) =>
    navigate("/sales/installment/credit-approval", {
      state: { request: item, from: `${location.pathname}${location.search}` },
    });

  const handleView = (item: ProductSalesRequest) => setViewItem(item);

  // ── Table columns ────────────────────────────────────────────────────────────
  const columns = [
    {
      header: "เลขที่คำขอ",
      key: "requestNo",
      width: "11%",
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs font-medium text-primary-600">
          {item.requestNo}
        </BodyText>
      ),
    },
    {
      header: "วันที่ยื่น",
      key: "requestDate",
      width: "9%",
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs text-gray-600">
          {formatDate(item.requestDate)}
        </BodyText>
      ),
    },
    {
      header: "ชื่อลูกค้า / ร้านค้า",
      key: "customerName",
      width: "14%",
      render: (item: ProductSalesRequest) => (
        <div className="min-w-0">
          <SectionTitle as="p" className="text-xs text-gray-900 truncate">
            {item.customerName}
          </SectionTitle>
        </div>
      ),
    },
    {
      header: "เบอร์โทร",
      key: "phone",
      width: "10%",
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs text-gray-600">
          {item.phone}
        </BodyText>
      ),
    },
    {
      header: "ประเภทการขาย",
      key: "saleType",
      width: "10%",
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs text-gray-600 leading-snug">
          {item.saleType}
        </BodyText>
      ),
    },
    {
      header: "บริษัทไฟแนนซ์",
      key: "financeCompany",
      width: "10%",
      render: (item: ProductSalesRequest) => (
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
      width: "9%",
      render: (item: ProductSalesRequest) => (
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
      width: "8%",
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs font-medium text-gray-700">
          {item.customerScore !== undefined ? item.customerScore : "-"}
        </BodyText>
      ),
    },
    {
      header: "สาขา",
      key: "branch",
      width: "9%",
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs text-gray-500">
          {item.branch}
        </BodyText>
      ),
    },
    {
      header: "สถานะ",
      key: "status",
      width: "10%",
      render: (item: ProductSalesRequest) => (
        <StatusBadge status={item.status} />
      ),
    },
    {
      header: "ดำเนินการ",
      key: "action",
      align: "center" as const,
      width: "12%",
      render: (item: ProductSalesRequest) => (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleView(item);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-50 border border-gray-200
                       text-gray-600 hover:bg-gray-100 transition-all active:scale-95"
            title="ดูใบคำขอ"
          >
            <TbEye size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSelect(item);
            }}
            className="inline-flex h-8 min-w-[82px] items-center justify-center gap-1 rounded-lg bg-primary-50 border border-primary-200 px-3
                       text-xs font-normal text-primary-600 hover:bg-primary-100 transition-all active:scale-95"
          >
            ประเมิน
            <TbArrowRight size={13} />
          </button>
        </div>
      ),
    },
  ];

  // ── Branch options for dropdown ───────────────────────────────────────────
  const branchOptions = branchNames.map((b) => ({
    value: b ?? "",
    label: b ?? "",
  }));
  const sortOptions = SORT_OPTIONS;

  return (
    <div className="space-y-5 p-4 sm:p-6 lg:p-8 bg-white min-h-full">
      {/* ── Page Header ── */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="p-2 bg-amber-50 rounded-xl border border-amber-100 text-amber-600">
              <TbClipboardList size={20} />
            </div>
            <PageTitle as="h1" className="text-xl text-gray-900">
              คำขอรอตรวจสอบ
            </PageTitle>
          </div>
          <BodyText as="p" className="text-sm text-gray-500">
            รายการใบคำขอที่ยื่นเข้ามาใหม่ รอการตรวจสอบและประเมินความเสี่ยง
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
          icon={<TbHourglass size={20} />}
          title="รอตรวจสอบ"
          value={`${counts.pending_review} รายการ`}
          trend="ยื่นคำขอใหม่ รอประเมิน"
          trendUp={false}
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
      <div className="flex flex-col gap-3">
        {/* Row 1: Status pills + result count + search */}
        <div className="flex flex-col xl:flex-row xl:items-center gap-3 justify-between">
          {/* Left: status pills */}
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
          <div className="flex items-center gap-3 w-full xl:w-auto justify-between xl:justify-end mt-2 xl:mt-0">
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

        {/* Row 2: Branch + Sort dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          <FilterDropdown<string>
            value={branch}
            options={branchOptions}
            onChange={handleBranch}
            icon={<TbMapPin size={13} />}
          />
          <FilterDropdown<SortKey>
            value={sort}
            options={sortOptions}
            onChange={handleSort}
            icon={<TbArrowsSort size={13} />}
          />
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-normal text-gray-400 hover:text-gray-700 underline transition-colors"
            >
              รีเซ็ตตัวกรอง
            </button>
          )}
        </div>
      </div>

      {/* ── Desktop Table (md+) ── */}
      <div className="hidden md:block">
        <DashboardMainTable<ProductSalesRequest>
          title="รายการคำขอรอตรวจสอบ"
          subtitle={`แสดงผล ${paginated.length} จาก ${filtered.length} รายการ`}
          icon={TbClipboardList}
          isWhiteHeader={true}
          data={paginated}
          columns={columns}
          onRowClick={handleSelect}
          emptyMessage="ไม่มีคำขอรอตรวจสอบ"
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
              ไม่มีคำขอรอตรวจสอบ
            </BodyText>
          </div>
        ) : (
          <>
            <div className="space-y-2.5">
              {paginated.map((item) => (
                <RequestMobileCard
                  key={item.id}
                  item={item}
                  onSelect={handleSelect}
                  onView={handleView}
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
    </div>
  );
}

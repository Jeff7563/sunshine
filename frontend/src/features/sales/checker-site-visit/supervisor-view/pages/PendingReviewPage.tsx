// ──────────────────────────────────────────────────────────────────────────────
// supervisor-view / pages / PendingReviewPage.tsx
// Menu 1 (Supervisor): รายการคำขอรอตรวจสอบ
// - Desktop: Responsive Data Table via DashboardMainTable + pagination (10/page)
// - Mobile: Compact Card layout (auto-switch via hidden/block)
// - Filters: branch dropdown, sort (date/amount), search bar
// ──────────────────────────────────────────────────────────────────────────────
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
  TbEye,
  TbDownload,
} from "react-icons/tb";
import type { ProductSalesRequest } from "../../types";
import {
  PageTitle,
  SectionTitle,
  BodyText,
} from "@/components/data-display/Typography";
import { MetricCard } from "@/components/dashboard/DashboardMetrics";
import DashboardMainTable from "@/components/data-display/DashboardMainTable";
import { formatDate } from "@/utils/format";
import { useProductRequests } from "../../hooks";
import { RequestMobileCard, FilterDropdown } from "../components";
import {
  STATUS_CONFIG,
  type FilterStatus,
} from "../../constants/statusConfigs";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usePresence } from "@/regionAPI/presence/hook";
import ActiveUserPresence from "@/components/data-display/ActiveUserPresence";

// ─── Constants ────────────────────────────────────────────────────────────────
const PAGE_SIZE = 10;

const BRANCHES = [
  "ทั้งหมด",
  "สาขากรุงเทพ (BKK001)",
  "สาขาเชียงใหม่ (CNX001)",
  "สาขาภูเก็ต (HKT001)",
  "สาขาขอนแก่น (KKN001)",
];

const MOCK_REQUESTS: ProductSalesRequest[] = [
  {
    id: 201,
    requestNo: "PR-2026-0101",
    requestDate: "2026-06-24",
    customerName: "นาย กิตติศักดิ์ มณีชัย",
    address: "12/4 ถ.ลาดพร้าว เขตจตุจักร กรุงเทพฯ",
    phone: "091-111-2233",
    saleType: "ขายผ่อน",
    customerScore: 76,
    DownPayment: 8000,
    branch: "สาขากรุงเทพ (BKK001)",
    status: "pending_review",
    riskLevel: "low",
    remark: "เอกสารครบ รอตรวจสอบ",
  },
  {
    id: 202,
    requestNo: "PR-2026-0102",
    requestDate: "2026-06-23",
    customerName: "น.ส. นภัสสร บุญมาก",
    address: "88 หมู่ 6 อ.เมือง เชียงใหม่",
    phone: "084-345-6677",
    saleType: "ขายสินเชื่อ",
    financeCompany: "KBank",
    customerScore: 58,
    DownPayment: 12000,
    branch: "สาขาเชียงใหม่ (CNX001)",
    status: "pending_review",
    riskLevel: "high",
    remark: "คะแนนกลาง-ต่ำ ต้องตรวจสอบเพิ่มเติม",
  },
  {
    id: 203,
    requestNo: "PR-2026-0103",
    requestDate: "2026-06-22",
    customerName: "บริษัท ซีวิว เทรดดิ้ง",
    address: "9/9 ถ.วิชิตสงคราม อ.เมือง ภูเก็ต",
    phone: "076-123-456",
    saleType: "ไฟแนนซ์",
    financeCompany: "AEON",
    customerScore: 81,
    DownPayment: 5000,
    branch: "สาขาภูเก็ต (HKT001)",
    status: "pending_visit",
    riskLevel: "low",
    assignedTo: "EMP001",
    assignedToName: "สมชาย ใจดี",
    assignedDate: "2026-06-23",
  },
  {
    id: 204,
    requestNo: "PR-2026-0104",
    requestDate: "2026-06-21",
    customerName: "นาย อาทิตย์ วรเมธ",
    address: "21/1 ถ.มิตรภาพ อ.เมือง ขอนแก่น",
    phone: "093-222-9988",
    saleType: "ขายสด",
    customerScore: 44,
    DownPayment: 0,
    branch: "สาขาขอนแก่น (KKN001)",
    status: "pending_review",
    riskLevel: "high",
    remark: "ข้อมูลที่อยู่ไม่ชัดเจน",
  },
  {
    id: 205,
    requestNo: "PR-2026-0105",
    requestDate: "2026-06-19",
    customerName: "นางสาว พิมพ์ชนก ชัยวัฒน์",
    address: "101/5 ถ.พหลโยธิน เขตสายไหม กรุงเทพฯ",
    phone: "088-909-1010",
    saleType: "ขายผ่อน",
    customerScore: 92,
    DownPayment: 15000,
    branch: "สาขากรุงเทพ (BKK001)",
    status: "visit_approved",
    riskLevel: "low",
  },
];

type SortKey = "date_desc" | "date_asc" | "amount_desc" | "amount_asc";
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
  );

  // ── Filter & Sort state ─────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("ทั้งหมด");
  const [sort, setSort] = useState<SortKey>("date_desc");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isMock, setIsMock] = useState(() => {
    if (typeof window === "undefined") return false;
    const p = new URLSearchParams(window.location.search);
    const v = p.get("mock");
    return v === "1" || v === "true" || v === "" || p.has("mock");
  });

  const dataSource = isMock ? MOCK_REQUESTS : requests;

  const counts = useMemo(
    () => ({
      all: dataSource.length,
      pending_visit: dataSource.filter((r) => r.status === "pending_visit")
        .length,
      visit_approved: dataSource.filter((r) => r.status === "visit_approved")
        .length,
      visit_rejected: dataSource.filter((r) => r.status === "visit_rejected")
        .length,
    }),
    [dataSource],
  );

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    let list = dataSource.filter((r) => {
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
  }, [dataSource, search, statusFilter, branch, sort]);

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

  const paginated = useMemo(
    () =>
      filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage],
  );

  const handleSelect = (item: ProductSalesRequest) =>
    navigate("/sales/installment/credit-approval", {
      state: { request: item, from: `${location.pathname}${location.search}` },
    });

  // ── Table columns ────────────────────────────────────────────────────────────
  const columns = [
    {
      header: "เลขที่คำขอ",
      key: "requestNo",
      width: "12%",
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
      width: "18%",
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
      width: "12%",
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs text-gray-600 leading-snug">
          {item.saleType}
        </BodyText>
      ),
    },
    {
      header: "บริษัทไฟแนนซ์",
      key: "financeCompany",
      width: "12%",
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
      width: "10%",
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
      width: "10%",
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs font-medium text-gray-700">
          {item.customerScore !== undefined ? item.customerScore : "-"}
        </BodyText>
      ),
    },
    {
      header: "สาขา",
      key: "branch",
      width: "10%",
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs text-gray-500">
          {item.branch}
        </BodyText>
      ),
    },
    {
      header: "สถานะ",
      key: "status",
      width: "11%",
      render: (item: ProductSalesRequest) => {
        let label = item.status as string;
        let colorClass = "bg-gray-50 text-gray-600 border-gray-200";

        if (item.status === "pending_review") {
          label = "รอตรวจสอบ";
          colorClass = "bg-amber-50 text-amber-600 border-amber-200";
        } else if (item.status === "pending_visit") {
          label = "รอลงพื้นที่";
          colorClass = "bg-blue-50 text-blue-600 border-blue-200";
        } else if (item.status === "visit_approved") {
          label = "ลงพื้นที่ (อนุมัติ)";
          colorClass = "bg-emerald-50 text-emerald-600 border-emerald-200";
        } else if (item.status === "visit_rejected") {
          label = "ลงพื้นที่ (ไม่ผ่าน)";
          colorClass = "bg-red-50 text-red-600 border-red-200";
        }

        return (
          <span
            className={`px-2 py-1 text-[10px] rounded-full border whitespace-nowrap ${colorClass}`}
          >
            {label}
          </span>
        );
      },
    },
    {
      header: "ดำเนินการ",
      key: "action",
      align: "center" as const,
      width: "14%",
      render: (item: ProductSalesRequest) => (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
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
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-50 border border-gray-200
                       text-gray-600 hover:bg-gray-100 transition-all active:scale-95"
            title="ดาวน์โหลดใบคำขอ"
          >
            <TbDownload size={15} />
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
  const branchOptions = BRANCHES.map((b) => ({ value: b, label: b }));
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
          <button
            type="button"
            onClick={() => setIsMock((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl px-3 py-2
                       text-sm font-normal border shadow-sm transition-all active:scale-95
                       ${isMock ? "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`}
            title="เปิด/ปิดข้อมูลจำลอง (Mockup)"
          >
            <TbClipboardList size={15} />
            Mockup
          </button>
        </div>
      </header>

      {/* ── Metric Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          icon={<TbClipboardList size={20} />}
          title="งานทั้งหมด"
          value={`${dataSource.length} รายการ`}
          trend="งานที่ได้รับมอบหมายทั้งหมด"
          trendUp={true}
        />
        <MetricCard
          icon={<TbMapPin size={20} />}
          title="รอลงพื้นที่"
          value={`${dataSource.filter((r) => r.status === "pending_visit").length} รายการ`}
          trend="รอพนักงานลงพื้นที่ตรวจสอบ"
          trendUp={false}
        />
        <MetricCard
          icon={<TbCircleCheck size={20} />}
          title="อนุมัติแล้ว"
          value={`${dataSource.filter((r) => r.status === "visit_approved").length} รายการ`}
          trend="ลงพื้นที่เรียบร้อย - อนุมัติ"
          trendUp={true}
        />
        <MetricCard
          icon={<TbCircleX size={20} />}
          title="ไม่ผ่าน"
          value={`${dataSource.filter((r) => r.status === "visit_rejected").length} รายการ`}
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
          {(branch !== "ทั้งหมด" || sort !== "date_desc") && (
            <button
              type="button"
              onClick={() => {
                setBranch("ทั้งหมด");
                setSort("date_desc");
                setCurrentPage(1);
              }}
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

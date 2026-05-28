import { useMemo, useState } from "react";
import {
  DashboardMainTable,
  FeatureCard,
  PageTitle,
  SearchBar,
  SectionTitle,
  type DateFilterValue,
} from "@/components";
import {
  TbBuildingBank,
  TbCash,
  TbChartBar,
  TbClipboardList,
  TbFileDescription,
  TbReportMoney,
  TbUsersGroup,
} from "react-icons/tb";
import type {
  SalesCategory,
  SalesCategoryCard,
  SalesHistoryRecord,
} from "../types";

const CATEGORY_CARDS: SalesCategoryCard[] = [
  {
    key: "cash",
    label: "ทั้งหมด",
    title: "ขายสด",
    icon: TbCash,
    description: "รายการขายสดทั้งหมด พร้อมตรวจสอบยอดเงินรับทันที",
  },
  {
    key: "finance",
    label: "ทั้งหมด",
    title: "ขายไฟแนนซ์",
    icon: TbBuildingBank,
    description: "รายการขายผ่านสถาบันการเงิน และสถานะอนุมัติสินเชื่อ",
  },
  {
    key: "hire_purchase",
    label: "ทั้งหมด",
    title: "ขายผ่อนเช่าซื้อ",
    icon: TbReportMoney,
    description: "รายการขายผ่อนเช่าซื้อสำหรับติดตามสัญญาระยะยาว",
  },
  {
    key: "wholesale",
    label: "ทั้งหมด",
    title: "ขายส่งเอเยนต์",
    icon: TbUsersGroup,
    description: "รายการขายส่งและขายเอเยนต์แบบล็อตเพื่อกระจายสินค้า",
  },
];

const categoryTextMap: Record<SalesCategory, string> = {
  cash: "ขายสด",
  finance: "ขายไฟแนนซ์",
  hire_purchase: "ขายผ่อนเช่าซื้อ",
  wholesale: "ขายส่งเอเยนต์",
};

const formatDateTH = (value: string) =>
  new Date(value).toLocaleDateString("th-TH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatMoney = (value: number) =>
  value.toLocaleString("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const AllHistoryPage = () => {
  const [data, setData] = useState<SalesHistoryRecord[]>([]);
  // TODO: replace with API call — e.g. setData(await fetchSalesHistory())
  void setData;
  const [selectedCategory, setSelectedCategory] =
    useState<SalesCategory>("cash");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilterValue>({
    mode: "range",
    from: "",
    to: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const summaryByCategory = useMemo(
    () => ({
      cash: data.filter((item) => item.category === "cash").length,
      finance: data.filter((item) => item.category === "finance").length,
      hire_purchase: data.filter((item) => item.category === "hire_purchase")
        .length,
      wholesale: data.filter((item) => item.category === "wholesale").length,
    }),
    [data],
  );

  const categoryFilteredItems = useMemo(
    () => data.filter((item) => item.category === selectedCategory),
    [data, selectedCategory],
  );

  const filteredItems = useMemo(() => {
    const lowered = searchTerm.trim().toLowerCase();
    const from = dateFilter.mode === "range" ? dateFilter.from : "";
    const to = dateFilter.mode === "range" ? dateFilter.to : "";

    return categoryFilteredItems.filter((item) => {
      const matchSearch =
        lowered.length === 0 ||
        item.docNo.toLowerCase().includes(lowered) ||
        item.customerName.toLowerCase().includes(lowered) ||
        item.vehicleModel.toLowerCase().includes(lowered) ||
        item.branch.toLowerCase().includes(lowered);

      const itemDate = item.soldDate;
      const matchFrom = !from || itemDate >= from;
      const matchTo = !to || itemDate <= to;

      return matchSearch && matchFrom && matchTo;
    });
  }, [
    categoryFilteredItems,
    dateFilter.from,
    dateFilter.mode,
    dateFilter.to,
    searchTerm,
  ]);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return filteredItems.slice(start, end);
  }, [currentPage, filteredItems, pageSize]);

  const totalAmountByCategory = useMemo(
    () =>
      categoryFilteredItems.reduce((sum, item) => {
        return sum + item.amount;
      }, 0),
    [categoryFilteredItems],
  );

  return (
    <div className="space-y-6 p-8">
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orangeUKH shadow-sm">
            <TbChartBar size={22} />
          </div>
          <div>
            <PageTitle>ประวัติการขายทั้งหมด</PageTitle>
          </div>
        </div>

        <SectionTitle className="pt-2 px-1">เลือกประเภทรายการขาย</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {CATEGORY_CARDS.map((card) => (
            <FeatureCard
              key={card.key}
              icon={card.icon}
              title={card.title}
              description={`${card.label} | ${summaryByCategory[card.key]} รายการ`}
              variant={selectedCategory === card.key ? "accent" : "default"}
              onClick={() => {
                setSelectedCategory(card.key);
                setCurrentPage(1);
              }}
            />
          ))}
        </div>
      </section>

      <DashboardMainTable<SalesHistoryRecord>
        title="Total Sales History"
        subtitle={`Category: ${categoryTextMap[selectedCategory]} | Records: ${categoryFilteredItems.length} | Amount: ${formatMoney(totalAmountByCategory)} บาท`}
        icon={TbFileDescription}
        dateFilter={{
          value: dateFilter,
          onChange: (val) => {
            setDateFilter(val);
            setCurrentPage(1);
          },
          label: "กรองวันที่ขาย",
        }}
        headerActions={
          <SearchBar
            value={searchTerm}
            onChange={(value) => {
              setSearchTerm(value);
              setCurrentPage(1);
            }}
            placeholder="ค้นหาเลขที่เอกสาร, ลูกค้า, รุ่นรถ, สาขา"
          />
        }
        data={paginatedItems}
        emptyMessage="ไม่พบประวัติการขายในประเภทที่เลือก"
        columns={[
          {
            header: "เลขที่เอกสาร",
            key: "docNo",
            width: "14%",
            render: (item) => (
              <span className="text-sm font-semibold text-orangeUKH whitespace-nowrap">
                {item.docNo}
              </span>
            ),
          },
          {
            header: "วันที่ขาย",
            key: "soldDate",
            width: "13%",
            render: (item) => (
              <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                {formatDateTH(item.soldDate)}
              </span>
            ),
          },
          {
            header: "ชื่อลูกค้า",
            key: "customerName",
            width: "18%",
            render: (item) => (
              <span
                className="text-sm font-semibold text-gray-900 truncate max-w-[220px]"
                title={item.customerName}
              >
                {item.customerName}
              </span>
            ),
          },
          {
            header: "รุ่นรถ",
            key: "vehicleModel",
            width: "16%",
            render: (item) => (
              <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                {item.vehicleModel}
              </span>
            ),
          },
          {
            header: "สาขา",
            key: "branch",
            width: "14%",
            render: (item) => (
              <span className="text-sm font-semibold text-gray-700 whitespace-nowrap">
                {item.branch}
              </span>
            ),
          },
          {
            header: "ประเภทการขาย",
            key: "category",
            width: "13%",
            align: "center",
            render: (item) => (
              <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-orange-50 text-orangeUKH border border-orange-100 whitespace-nowrap">
                {categoryTextMap[item.category]}
              </span>
            ),
          },
          {
            header: "ยอดขาย",
            key: "amount",
            align: "right",
            width: "12%",
            render: (item) => (
              <span className="text-sm font-bold text-orangeUKH whitespace-nowrap">
                {formatMoney(item.amount)}
              </span>
            ),
          },
          {
            header: "สถานะ",
            width: "10%",
            align: "center",
            render: () => (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-100 bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orangeUKH whitespace-nowrap">
                <TbClipboardList className="w-3.5 h-3.5" />
                บันทึกแล้ว
              </span>
            ),
          },
        ]}
        pagination={{
          currentPage,
          totalItems: filteredItems.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
        }}
      />
    </div>
  );
};

export default AllHistoryPage;

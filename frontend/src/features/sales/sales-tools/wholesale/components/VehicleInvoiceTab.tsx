import { SectionTitle } from '@/components';
import { useState, useMemo, useEffect } from "react";
import { FaEye, FaMotorcycle } from "react-icons/fa6";
import FormInput from "@/components/setup/FormInput";
import DashboardMainTable, {
  type ColumnDefinition,
} from "@/components/data-display/DashboardMainTable";
import type { VehicleItem, InvoiceFormData } from '@/regionAPI/sl/pageHooks/sales-tools/types';
import { INITIAL_INVOICE_FORM } from '@/regionAPI/sl/pageHooks/sales-tools/types';
import VehiclePropertyModal from "./VehiclePropertyModal";

interface VehicleInvoiceTabProps {
  vatRate?: number;
  vehicles?: VehicleItem[];
  invoiceData?: Partial<InvoiceFormData>;
}

const fmt = (n: number | "") =>
  n === ""
    ? "-"
    : Number(n).toLocaleString("th-TH", { minimumFractionDigits: 2 });

const VehicleInvoiceTab = ({ vatRate = 7, vehicles: vehiclesProp, invoiceData }: VehicleInvoiceTabProps) => {
  const vehicles: VehicleItem[] = useMemo(() => vehiclesProp ?? [], [vehiclesProp]);
  const [invoiceForm, setInvoiceForm] = useState<InvoiceFormData>({
    ...INITIAL_INVOICE_FORM,
  });

  useEffect(() => {
    if (invoiceData) {
      setInvoiceForm((prev) => ({ ...prev, ...invoiceData }));
    }
  }, [invoiceData]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleItem | null>(
    null,
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const pagedVehicles = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return vehicles.slice(start, start + pageSize);
  }, [vehicles, currentPage, pageSize]);

  const handleViewDetails = (vehicle: VehicleItem) => {
    setSelectedVehicle(vehicle);
    setModalOpen(true);
  };

  const totalSellingPrice = vehicles.reduce(
    (sum, v) => sum + (Number(v.selling_price) || 0),
    0,
  );
  const vatFactor = vatRate / 100;
  const productValue = totalSellingPrice / (1 + vatFactor);
  const vatAmount = totalSellingPrice - productValue;

  const columns: ColumnDefinition<VehicleItem>[] = [
    {
      header: "#",
      width: "60px",
      align: "center",
      sortable: false,
      render: (_item, index) => (
        <span className="text-gray-400 font-semibold tabular-nums">
          {index + 1}
        </span>
      ),
    },
    {
      header: "เลขตัวถัง",
      key: "chassis_number",
      render: (item) => (
        <span className="font-semibold text-gray-800 tracking-wider">
          {item.chassis_number || "-"}
        </span>
      ),
    },
    {
      header: "ราคาขาย",
      key: "selling_price",
      align: "right",
      width: "180px",
      render: (item) => (
        <span className="font-semibold tabular-nums">
          {fmt(item.selling_price)}
        </span>
      ),
    },
    {
      header: "ต้นทุนก่อนภาษี",
      key: "cost_before_vat",
      align: "right",
      width: "180px",
      render: (item) => (
        <span className="font-semibold tabular-nums">
          {fmt(item.cost_before_vat)}
        </span>
      ),
    },
    {
      header: "ดูรายละเอียด",
      align: "center",
      width: "140px",
      sortable: false,
      render: (item) => (
        <button
          type="button"
          onClick={() => handleViewDetails(item)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold rounded-lg transition-all active:scale-95"
        >
          <FaEye size={13} />
          ดูรายละเอียด
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <DashboardMainTable<VehicleItem>
        title="ตารางบันทึกเลขตัวถังและราคาขาย"
        subtitle="ข้อมูลยานพาหนะที่ผูกกับสัญญานี้"
        icon={FaMotorcycle}
        columns={columns}
        data={pagedVehicles}
        emptyMessage="ไม่พบข้อมูลยานพาหนะในสัญญานี้"
        isWhiteHeader={true}
        pagination={{
          currentPage,
          totalItems: vehicles.length,
          pageSize,
          onPageChange: (page) => setCurrentPage(page),
          onPageSizeChange: (size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
          pageSizeOptions: [5, 10, 20, 50],
        }}
      />

      <div className="pt-2">
        <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          ข้อมูลใบกำกับภาษีและสรุปยอดเงิน
        </SectionTitle>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <FormInput
            label="เลขที่ใบกำกับ"
            placeholder="เช่น INV-2024-001"
            value={invoiceForm.tax_invoice_no}
            onChange={() => {}}
            readOnly
          />
          <FormInput
            label="วันที่ใบกำกับ"
            placeholder="วัน/เดือน/ปี"
            value={invoiceForm.tax_invoice_date}
            onChange={() => {}}
            type="date"
            readOnly
          />
          <FormInput
            label="ลงวันที่"
            placeholder="วัน/เดือน/ปี"
            value={invoiceForm.posted_date}
            onChange={() => {}}
            type="date"
            readOnly
          />
          <FormInput
            label="ชำระแล้ว"
            placeholder="0.00"
            value={invoiceForm.amount_paid}
            onChange={() => {}}
            type="number"
            readOnly
          />
        </div>

        {/* Financial Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-5 bg-gray-50 rounded-2xl border border-gray-100">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
              รวมราคาขาย
            </label>
            <div className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 text-right tabular-nums">
              {totalSellingPrice.toLocaleString("th-TH", {
                minimumFractionDigits: 2,
              })}
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
              มูลค่าสินค้า (ก่อน VAT)
            </label>
            <div className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 text-right tabular-nums">
              {productValue.toLocaleString("th-TH", {
                minimumFractionDigits: 2,
              })}
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
              ภาษีมูลค่าเพิ่ม ({vatRate}%)
            </label>
            <div className="px-4 py-2.5 rounded-xl border border-primary-200 bg-primary-50 text-sm font-bold text-primary-700 text-right tabular-nums">
              {vatAmount.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      {/* Vehicle Property Modal — View Only */}
      <VehiclePropertyModal
        open={modalOpen}
        vehicle={selectedVehicle}
        readOnly
        onClose={() => {
          setModalOpen(false);
          setSelectedVehicle(null);
        }}
      />
    </div>
  );
};

export default VehicleInvoiceTab;

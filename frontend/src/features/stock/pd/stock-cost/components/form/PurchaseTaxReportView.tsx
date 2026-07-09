import { TbArrowLeft, TbDownload, TbPrinter } from 'react-icons/tb';
import { DataGrid } from '@/components';
import { formatDateBuddhist as formatDate } from '@/utils/core/format';
import type { StockCostItem } from '@/regionAPI/st/st_stock_cost/types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import {
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';

const TAX_REPORT_ALL_COLUMN_KEYS = ['index', 'tax_invoice_date', 'tax_invoice_no', 'creditor_name', 'cost_code', 'amount_before_tax', 'vat_amount', 'total_amount_inc_tax'];
const TAX_REPORT_DEFAULT_VISIBLE_KEYS = [...TAX_REPORT_ALL_COLUMN_KEYS];

interface PurchaseTaxReportViewProps {
  filters: {
    branch_id: number;
    creditor_code: string;
    date_from: string;
    date_to: string;
    sort_by: string;
    tax_type: string;
    report_type: string;
  };
  data: StockCostItem[];
  onBack: () => void;
  branchName: string;
}

const PurchaseTaxReportView = ({ filters, data, onBack, branchName }: PurchaseTaxReportViewProps) => {
  const totalBeforeVat = data.reduce((sum, item) => sum + (Number(item.amount_before_tax) || 0), 0);
  const totalVat = data.reduce((sum, item) => sum + (Number(item.vat_amount) || 0), 0);
  const totalAmount = data.reduce((sum, item) => sum + (Number(item.total_amount_inc_tax) || 0), 0);

  const handlePrint = () => {
    globalThis.print();
  };

  const columnDefs = [
    {
      key: 'index',
      header: 'ลำดับ',
      align: 'center' as const,
      width: '48px',
      sortable: false,
      render: (_item: StockCostItem, index?: number) => <span className="text-xs font-semibold text-gray-300">{(index ?? 0) + 1}</span>,
    },
    {
      key: 'tax_invoice_date',
      header: 'วันที่ใบกำกับ',
      render: (item: StockCostItem) => <span className="font-medium text-gray-600">{formatDate(item.tax_invoice_date)}</span>,
    },
    {
      key: 'tax_invoice_no',
      header: 'เลขที่ใบกำกับภาษี',
      render: (item: StockCostItem) => (
        <BodyText as="span" className="px-2.5 py-1 bg-accent-50 text-accent-700 rounded-lg text-xs border border-accent-100 uppercase tracking-tighter">
          {item.tax_invoice_no}
        </BodyText>
      ),
    },
    {
      key: 'creditor_name',
      header: 'ผู้จำหน่าย',
      render: (item: StockCostItem) => (
        <div className="flex flex-col">
          <BodyText as="span" className="font-medium text-gray-800 text-xs">{item.creditor_name}</BodyText>
          <BodyText as="span" className="text-[10px] text-gray-400 mt-0.5">{item.supplier_id}</BodyText>
        </div>
      ),
    },
    {
      key: 'cost_code',
      header: 'เลขอ้างอิงต้นทุน',
      render: (item: StockCostItem) => <BodyText as="span" className="text-blue-600 font-medium hover:underline cursor-pointer">{item.cost_code}</BodyText>,
    },
    {
      key: 'amount_before_tax',
      header: 'มูลค่าสินค้า',
      align: 'right' as const,
      render: (item: StockCostItem) => (
        <span className="tabular-nums text-gray-600">{(Number(item.amount_before_tax) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
      ),
    },
    {
      key: 'vat_amount',
      header: 'ภาษีซื้อ',
      align: 'right' as const,
      render: (item: StockCostItem) => (
        <span className="tabular-nums text-primary-600 font-medium">{(Number(item.vat_amount) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
      ),
    },
    {
      key: 'total_amount_inc_tax',
      header: 'ยอดรวมสุทธิ',
      align: 'right' as const,
      render: (item: StockCostItem) => (
        <span className="tabular-nums font-semibold text-gray-800">{(Number(item.total_amount_inc_tax) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
      ),
    },
  ];

  const handleExportExcel = async () => {
    try {
      const { exportRawToExcel } = await import('@/regionAPI/st/st_excel_utils/utils/excelUtils');
      const exportData = data.map((item, idx) => ({
        'ลำดับ': idx + 1,
        'วันที่ใบกำกับภาษี': formatDate(item.tax_invoice_date),
        'เลขที่ใบกำกับภาษี': item.tax_invoice_no,
        'เลขที่อ้างอิงต้นทุน': item.cost_code,
        'ผู้จำหน่าย': item.creditor_name,
        'สาขา': item.branch_name,
        'มูลค่าสินค้า/บริการ': item.amount_before_tax,
        'จำนวนภาษีมูลค่าเพิ่ม': item.vat_amount,
        'จำนวนเงินรวมภาษี': item.total_amount_inc_tax,
      }));
      exportRawToExcel(exportData, `รายงานภาษีซื้อ_${filters.date_from}_to_${filters.date_to}.xlsx`);
    } catch (error) {
      console.error(error);
      alert('ไม่สามารถส่งออกไฟล์ Excel ได้');
    }
  };

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: TAX_REPORT_ALL_COLUMN_KEYS,
      defaultVisibleKeys: TAX_REPORT_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['index'],
      storageKey: 'stock.cost.purchaseTaxReport.columns',
    },
  );

  const summaryRow = data.length > 0 ? {
    cost_code: (
      <span className="uppercase tracking-[0.2em] text-[10px] text-gray-400">สรุปยอดรวมรายการ</span>
    ),
    amount_before_tax: (
      <span className="tabular-nums text-gray-800">{totalBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
    ),
    vat_amount: (
      <span className="tabular-nums text-primary-600 underline decoration-double">{totalVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
    ),
    total_amount_inc_tax: (
      <span className="tabular-nums text-blue-700">{totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
    ),
  } : undefined;

  return (
    <div className="flex flex-col gap-6     pb-20">
      {/* ?? Back & Header */}
      <div className="flex items-center justify-between bg-white px-6 py-4 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2.5 hover:bg-gray-100 rounded-xl transition-all  text-gray-500 border border-gray-100"
          >
            <TbArrowLeft size={20} />
          </button>
          <div>
            <SectionTitle as="h2" className="text-xl font-semibold text-gray-800">รายงานภาษีซื้อ</SectionTitle>
            <BodyText as="p" className="text-xs font-medium text-gray-400 mt-0.5">
              ประจำวันที่ {formatDate(filters.date_from)} - {formatDate(filters.date_to)} | สาขา: {branchName}
            </BodyText>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 flex items-center gap-2 transition-all "
          >
            <TbPrinter size={18} /> พิมพ์รายงาน
          </button>
          <button
            onClick={handleExportExcel}
            className="px-6 py-2 bg-primary-600 text-primary-text rounded-xl text-sm font-semibold hover:bg-primary-700 flex items-center gap-2 shadow-lg shadow-primary-100 transition-all "
          >
            <TbDownload size={18} /> ส่งออก Excel
          </button>
        </div>
      </div>

      {/* ?? Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center text-center group hover:border-blue-200 transition-all">
          <BodyText as="span" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1">ยอดมูลค่าสินค้า/บริการ</BodyText>
          <BodyText as="span" className="text-2xl font-medium text-gray-700 tracking-tight tabular-nums">
            {totalBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </BodyText>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center text-center group hover:border-primary-200 transition-all">
          <BodyText as="span" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1">ยอดภาษีมูลค่าเพิ่ม</BodyText>
          <BodyText as="span" className="text-2xl font-medium text-primary-600 tracking-tight tabular-nums">
            {totalVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </BodyText>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-sm bg-gradient-to-br from-blue-50/30 to-white flex flex-col items-center text-center group hover:border-blue-300 transition-all">
          <BodyText as="span" className="text-[10px] font-medium text-blue-400 uppercase tracking-widest mb-1">ยอดเงินรวมทั้งสิ้น</BodyText>
          <BodyText as="span" className="text-2xl font-medium text-blue-700 tracking-tight tabular-nums">
            {totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </BodyText>
        </div>
      </div>

      {/* Report Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
        <div className="flex items-center justify-end px-6 py-2 border-b border-gray-100">
          <StockColumnPicker {...columnPickerProps} />
        </div>
        <div className="overflow-x-auto">
          <DataGrid<StockCostItem>
            columns={visibleColumns}
            data={data}
            enableColumnReorder
            onColumnOrderChange={handleColumnOrderChange}
            summaryRow={summaryRow}
            emptyMessage="-- ไม่พบข้อมูลภาษีซื้อตามเงื่อนไขที่ระบุ --"
          />
        </div>
      </div>
    </div>
  );
};

export default PurchaseTaxReportView;

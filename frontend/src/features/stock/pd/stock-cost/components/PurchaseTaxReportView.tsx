import { TbArrowLeft, TbDownload, TbPrinter } from 'react-icons/tb';
import { formatDate } from '../../../utils/formatDate';
import type { StockCostItem } from '../types';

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
    window.print();
  };

  const handleExportExcel = async () => {
    try {
      const { exportRawToExcel } = await import('@/features/stock/utils/excelUtils');
      const exportData = data.map((item, idx) => ({
        'เธฅเธณเธ”เธฑเธ': idx + 1,
        'เธงเธฑเธเธ—เธตเนเนเธเธเธณเธเธฑเธเธ เธฒเธฉเธต': formatDate(item.tax_invoice_date),
        'เน€เธฅเธเธ—เธตเนเนเธเธเธณเธเธฑเธเธ เธฒเธฉเธต': item.tax_invoice_no,
        'เน€เธฅเธเธ—เธตเนเธญเนเธฒเธเธญเธดเธเธ•เนเธเธ—เธธเธ': item.cost_code,
        'เธเธนเนเธเธณเธซเธเนเธฒเธข': item.creditor_name,
        'เธชเธฒเธเธฒ': item.branch_name,
        'เธกเธนเธฅเธเนเธฒเธชเธดเธเธเนเธฒ/เธเธฃเธดเธเธฒเธฃ': item.amount_before_tax,
        'เธเธณเธเธงเธเธ เธฒเธฉเธตเธกเธนเธฅเธเนเธฒเน€เธเธดเนเธก': item.vat_amount,
        'เธเธณเธเธงเธเน€เธเธดเธเธฃเธงเธกเธ เธฒเธฉเธต': item.total_amount_inc_tax,
      }));
      exportRawToExcel(exportData, `เธฃเธฒเธขเธเธฒเธเธ เธฒเธฉเธตเธเธทเนเธญ_${filters.date_from}_to_${filters.date_to}.xlsx`);
    } catch (error) {
      alert('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธชเนเธเธญเธญเธเนเธเธฅเน Excel เนเธ”เน');
    }
  };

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
            <h2 className="text-xl font-semibold text-gray-800">เธฃเธฒเธขเธเธฒเธเธ เธฒเธฉเธตเธเธทเนเธญ</h2>
            <p className="text-xs font-medium text-gray-400 mt-0.5">
              เธเธฃเธฐเธเธณเธงเธฑเธเธ—เธตเน {formatDate(filters.date_from)} - {formatDate(filters.date_to)} | เธชเธฒเธเธฒ: {branchName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 flex items-center gap-2 transition-all "
          >
            <TbPrinter size={18} /> เธเธดเธกเธเนเธฃเธฒเธขเธเธฒเธ
          </button>
          <button
            onClick={handleExportExcel}
            className="px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 flex items-center gap-2 shadow-lg shadow-emerald-100 transition-all "
          >
            <TbDownload size={18} /> เธชเนเธเธญเธญเธ Excel
          </button>
        </div>
      </div>

      {/* ?? Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center text-center group hover:border-blue-200 transition-all">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">เธขเธญเธ”เธกเธนเธฅเธเนเธฒเธชเธดเธเธเนเธฒ/เธเธฃเธดเธเธฒเธฃ</span>
          <span className="text-2xl font-semibold text-gray-700 tracking-tight tabular-nums">
            {totalBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </span>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center text-center group hover:border-emerald-200 transition-all">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">เธขเธญเธ”เธ เธฒเธฉเธตเธกเธนเธฅเธเนเธฒเน€เธเธดเนเธก</span>
          <span className="text-2xl font-semibold text-emerald-600 tracking-tight tabular-nums">
            {totalVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </span>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-sm bg-gradient-to-br from-blue-50/30 to-white flex flex-col items-center text-center group hover:border-blue-300 transition-all">
          <span className="text-[10px] font-semibold text-blue-400 uppercase tracking-widest mb-1">เธขเธญเธ”เน€เธเธดเธเธฃเธงเธกเธ—เธฑเนเธเธชเธดเนเธ</span>
          <span className="text-2xl font-semibold text-blue-700 tracking-tight tabular-nums">
            {totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* ?? Report Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                <th className="px-6 py-4 w-12 text-center">เธฅเธณเธ”เธฑเธ</th>
                <th className="px-6 py-4">เธงเธฑเธเธ—เธตเนเนเธเธเธณเธเธฑเธ</th>
                <th className="px-6 py-4">เน€เธฅเธเธ—เธตเนเนเธเธเธณเธเธฑเธเธ เธฒเธฉเธต</th>
                <th className="px-6 py-4">เธเธนเนเธเธณเธซเธเนเธฒเธข</th>
                <th className="px-6 py-4">เน€เธฅเธเธญเนเธฒเธเธญเธดเธเธ•เนเธเธ—เธธเธ</th>
                <th className="px-6 py-4 text-right">เธกเธนเธฅเธเนเธฒเธชเธดเธเธเนเธฒ</th>
                <th className="px-6 py-4 text-right">เธ เธฒเธฉเธตเธเธทเนเธญ</th>
                <th className="px-6 py-4 text-right font-semibold text-gray-800">เธขเธญเธ”เธฃเธงเธกเธชเธธเธ—เธเธด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-20 text-center text-gray-400 italic">
                    -- เนเธกเนเธเธเธเนเธญเธกเธนเธฅเธ เธฒเธฉเธตเธเธทเนเธญเธ•เธฒเธกเน€เธเธทเนเธญเธเนเธเธ—เธตเนเธฃเธฐเธเธธ --
                  </td>
                </tr>
              ) : (
                data.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-center text-xs font-semibold text-gray-300">{idx + 1}</td>
                    <td className="px-6 py-4 font-medium text-gray-600">{formatDate(item.tax_invoice_date)}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-accent-50 text-accent-700 rounded-lg  text-xs border border-accent-100 uppercase tracking-tighter">
                        {item.tax_invoice_no}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-800 text-xs">{item.creditor_name}</span>
                        <span className="text-[10px] text-gray-400 mt-0.5">{item.supplier_id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-blue-600 font-semibold hover:underline cursor-pointer">{item.cost_code}</span>
                    </td>
                    <td className="px-6 py-4 text-right tabular-nums text-gray-600">
                      {(Number(item.amount_before_tax) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-right tabular-nums text-emerald-600 font-medium">
                      {(Number(item.vat_amount) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-right tabular-nums font-semibold text-gray-800">
                      {(Number(item.total_amount_inc_tax) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {data.length > 0 && (
              <tfoot className="bg-gray-50/30 border-t border-gray-100 font-semibold">
                <tr>
                  <td colSpan={5} className="px-6 py-5 text-right uppercase tracking-[0.2em] text-[10px] text-gray-400">เธชเธฃเธธเธเธขเธญเธ”เธฃเธงเธกเธฃเธฒเธขเธเธฒเธฃ</td>
                  <td className="px-6 py-5 text-right tabular-nums text-gray-800">
                    {totalBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-5 text-right tabular-nums text-emerald-600 underline decoration-double">
                    {totalVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-5 text-right tabular-nums text-blue-700 bg-blue-50/50">
                    {totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};

export default PurchaseTaxReportView;

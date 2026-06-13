import { useState, useMemo } from 'react';
import { FaMagnifyingGlass, FaPrint, FaFileExport } from 'react-icons/fa6';
import { TbReportMoney } from 'react-icons/tb';
import { useStockCost } from '../hooks/useStockCost';
import { useSetupBranch as useStockBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import type { PurchaseTaxReportFilter } from '../types';
import { LookupModal, LookupField, PageHeader } from '../../components';
import { formatDate } from '../../utils/formatDate';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const defaultFilter: PurchaseTaxReportFilter = {
  branch_id: 0, creditor_code: '',
  date_from: '', date_to: '',
  sort_by: 'tax_invoice_date',
  tax_type: 'all', report_type: 'all',
};

const CostSummaryPage = () => {
  const { items } = useStockCost();
  const { items: branches } = useStockBranch();
  const [filter, setFilter] = useState<PurchaseTaxReportFilter>({ ...defaultFilter });
  const [showReport, setShowReport] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);

  // Filter items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filter.branch_id && item.branch_id !== filter.branch_id) return false;
      if (filter.creditor_code && !item.creditor_code.toLowerCase().includes(filter.creditor_code.toLowerCase())) return false;
      if (filter.date_from && item.tax_invoice_date < filter.date_from) return false;
      if (filter.date_to && item.tax_invoice_date > filter.date_to) return false;
      if (item.status === 'cancelled') return false;
      return true;
    }).sort((a, b) => {
      switch (filter.sort_by) {
        case 'tax_invoice_date': return a.tax_invoice_date.localeCompare(b.tax_invoice_date);
        case 'tax_receive_date': return a.tax_receive_date.localeCompare(b.tax_receive_date);
        case 'creditor_code': return a.creditor_code.localeCompare(b.creditor_code);
        case 'tax_invoice_no': return a.tax_invoice_no.localeCompare(b.tax_invoice_no);
        default: return 0;
      }
    });
  }, [items, filter]);

  // Totals
  const totals = useMemo(() => {
    return filteredItems.reduce(
      (acc, item) => ({
        count: acc.count + item.vehicles.length,
        goods: acc.goods + item.goods_value,
        vat: acc.vat + item.vat_amount,
        net: acc.net + item.net_total,
      }),
      { count: 0, goods: 0, vat: 0, net: 0 }
    );
  }, [filteredItems]);

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all';

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        icon={TbReportMoney}
        title="รายงานภาษีซื้อ"
        breadcrumbs={[
          { label: 'รับสินค้าเข้าสต็อก' },
          { label: 'บันทึกต้นทุนสินค้ารับ' },
          { label: 'รายงานภาษีซื้อ', active: true },
        ]}
      />

      {/* Filter Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 bg-gray-50/50">
          <SectionTitle as="h3" className="font-bold flex items-center gap-2 text-gray-700">
            <FaMagnifyingGlass className="text-accent-500 w-4 h-4" />เงื่อนไขการค้นหา
          </SectionTitle>
        </div>
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* สาขา */}
            <div className="space-y-2">
              <LookupField label="สาขา" value={branches.find((b) => b.id === filter.branch_id)?.branch_name ?? ''} placeholder="ทุกสาขา" onClick={() => setBranchModalOpen(true)} />
            </div>
            {/* บริษัทเจ้าหนี้ */}
            <div className="space-y-2">
              <BodyText as="label" className="text-sm font-semibold text-gray-600">บริษัทเจ้าหนี้</BodyText>
              <input type="text" value={filter.creditor_code} onChange={(e) => setFilter((p) => ({ ...p, creditor_code: e.target.value }))}
                className={inputClass} placeholder="ค้นหารหัสเจ้าหนี้" />
            </div>
            {/* จากวันที่ */}
            <div className="space-y-2">
              <BodyText as="label" className="text-sm font-semibold text-gray-600">จากวันที่</BodyText>
              <input type="date" value={filter.date_from} onChange={(e) => setFilter((p) => ({ ...p, date_from: e.target.value }))}
                className={inputClass} />
            </div>
            {/* ถึงวันที่ */}
            <div className="space-y-2">
              <BodyText as="label" className="text-sm font-semibold text-gray-600">ถึงวันที่</BodyText>
              <input type="date" value={filter.date_to} onChange={(e) => setFilter((p) => ({ ...p, date_to: e.target.value }))}
                className={inputClass} />
            </div>
            {/* เรียงลำดับ */}
            <div className="space-y-2">
              <BodyText as="label" className="text-sm font-semibold text-gray-600">เรียงลำดับข้อมูล</BodyText>
              <select value={filter.sort_by} onChange={(e) => setFilter((p) => ({ ...p, sort_by: e.target.value as PurchaseTaxReportFilter['sort_by'] }))}
                className={`${inputClass} bg-white cursor-pointer`}>
                <option value="tax_invoice_date">วันที่ใบกำกับ</option>
                <option value="tax_receive_date">วันที่บันทึกรับ</option>
                <option value="creditor_code">รหัสเจ้าหนี้</option>
                <option value="tax_invoice_no">เลขที่ใบกำกับ</option>
              </select>
            </div>
            {/* ประเภทใบกำกับภาษี */}
            <div className="space-y-2">
              <BodyText as="label" className="text-sm font-semibold text-gray-600">ประเภทใบกำกับภาษี</BodyText>
              <select value={filter.tax_type} onChange={(e) => setFilter((p) => ({ ...p, tax_type: e.target.value as PurchaseTaxReportFilter['tax_type'] }))}
                className={`${inputClass} bg-white cursor-pointer`}>
                <option value="all">ทั้งหมด</option>
                <option value="normal">ยื่นปกติ</option>
                <option value="additional">ยื่นเพิ่มเติม</option>
              </select>
            </div>
            {/* ประเภทรายงาน */}
            <div className="space-y-2 lg:col-span-2">
              <BodyText as="label" className="text-sm font-semibold text-gray-600">ประเภทรายงาน</BodyText>
              <select value={filter.report_type} onChange={(e) => setFilter((p) => ({ ...p, report_type: e.target.value as PurchaseTaxReportFilter['report_type'] }))}
                className={`${inputClass} bg-white cursor-pointer`}>
                <option value="all">ภาษีซื้อทั้งหมด</option>
                <option value="vehicle">ภาษีซื้อรถยนต์</option>
                <option value="creditor_other">ภาษีซื้อเจ้าหนี้อื่น</option>
                <option value="debit_note">ภาษีซื้อใบเพิ่มหนี้</option>
                <option value="credit_note">ภาษีซื้อใบลดหนี้</option>
              </select>
            </div>
          </div>
          <div className="mt-8 flex items-center justify-end gap-3 border-t pt-6">
            <button onClick={() => setFilter({ ...defaultFilter })}
              className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">ล้างเงื่อนไข</button>
            <button onClick={() => setShowReport(true)}
              className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2">
              <FaMagnifyingGlass className="w-3 h-3" />ดูรายงาน
            </button>
          </div>
        </div>
      </section>

      {/* Report Result */}
      {showReport && (
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Report Header */}
          <div className="p-6 border-b border-gray-50 flex items-center justify-between">
            <div>
              <SectionTitle as="h3" className="font-bold text-gray-700">รายงานภาษีซื้อ</SectionTitle>
              <BodyText as="p" className="text-xs text-gray-400 mt-1">
                {filter.date_from && filter.date_to ? `${filter.date_from} ถึง ${filter.date_to}` : 'ทุกช่วงเวลา'}
                {filter.creditor_code ? ` | เจ้าหนี้: ${filter.creditor_code}` : ''}
              </BodyText>
            </div>
            <div className="flex gap-2">
              <button onClick={() => window.print()}
                className="px-4 py-2 rounded-lg text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all flex items-center gap-2">
                <FaPrint className="w-3 h-3" />พิมพ์
              </button>
              <button className="px-4 py-2 rounded-lg text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all flex items-center gap-2">
                <FaFileExport className="w-3 h-3" />Export
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-6">
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <BodyText as="p" className="text-xs text-gray-500">จำนวนเอกสาร</BodyText>
              <BodyText as="p" className="text-xl font-bold text-gray-800 mt-1">{filteredItems.length} รายการ</BodyText>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <BodyText as="p" className="text-xs text-gray-500">มูลค่าสินค้า</BodyText>
              <BodyText as="p" className="text-xl font-bold text-gray-800 mt-1">{totals.goods.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <BodyText as="p" className="text-xs text-gray-500">ภาษีมูลค่าเพิ่ม</BodyText>
              <BodyText as="p" className="text-xl font-bold text-blue-600 mt-1">{totals.vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
            </div>
            <div className="bg-accent-50 rounded-xl p-4 border border-accent-100">
              <BodyText as="p" className="text-xs text-accent-600">รวมมูลค่าสุทธิ</BodyText>
              <BodyText as="p" className="text-xl font-bold text-accent-700 mt-1">{totals.net.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
            </div>
          </div>

          {/* Report Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-bold w-8">#</th>
                  <th className="px-6 py-4 font-bold">วันที่ใบกำกับ</th>
                  <th className="px-6 py-4 font-bold">เลขที่ใบกำกับ</th>
                  <th className="px-6 py-4 font-bold">ชื่อผู้ขาย</th>
                  <th className="px-6 py-4 font-bold">เลขที่เอกสารอ้างอิง</th>
                  <th className="px-6 py-4 font-bold text-center">จำนวน</th>
                  <th className="px-6 py-4 font-bold text-right">มูลค่าสินค้า</th>
                  <th className="px-6 py-4 font-bold text-center">อัตราภาษี</th>
                  <th className="px-6 py-4 font-bold text-right">ภาษี</th>
                  <th className="px-6 py-4 font-bold text-right">รวมสุทธิ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredItems.length === 0 ? (
                  <tr><td colSpan={10} className="px-6 py-8 text-center text-gray-400">ไม่พบข้อมูลตามเงื่อนไขที่เลือก</td></tr>
                ) : (
                  filteredItems.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-accent-50/30 transition-all">
                      <td className="px-6 py-4 text-gray-400 text-xs">{idx + 1}</td>
                      <td className="px-6 py-4 text-gray-600">{formatDate(item.tax_invoice_date) || '-'}</td>
                      <td className="px-6 py-4 text-gray-900 font-medium">{item.tax_invoice_no || '-'}</td>
                      <td className="px-6 py-4 text-gray-600">
                        <div>
                          <BodyText as="p" className="font-medium">{item.creditor_code}</BodyText>
                          <BodyText as="p" className="text-xs text-gray-400">{item.creditor_name}</BodyText>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <BodyText as="p" className="text-xs text-gray-500">{item.receive_code}</BodyText>
                        <BodyText as="p" className="text-xs text-gray-400 mt-0.5">
                          {item.vehicles.map((v) => v.chassis_no).join(', ')}
                        </BodyText>
                      </td>
                      <td className="px-6 py-4 text-center text-gray-600">{item.vehicles.length}</td>
                      <td className="px-6 py-4 text-right text-gray-600">{item.goods_value.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-4 text-center text-gray-600">{item.vat_rate}%</td>
                      <td className="px-6 py-4 text-right text-gray-600">{item.vat_amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-4 text-right font-medium text-gray-900">{item.net_total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))
                )}
              </tbody>
              {filteredItems.length > 0 && (
                <tfoot className="bg-accent-50 text-sm font-bold">
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-right text-gray-700">รวมทั้งหมด</td>
                    <td className="px-6 py-4 text-center text-gray-700">{totals.count} คัน</td>
                    <td className="px-6 py-4 text-right text-gray-700">{totals.goods.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-6 py-4 text-center text-gray-700" />
                    <td className="px-6 py-4 text-right text-gray-700">{totals.vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-6 py-4 text-right text-accent-700">{totals.net.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </section>
      )}
      {/* Lookup Modal */}
      <LookupModal open={branchModalOpen} title="เลือกสาขา"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }, { key: 'address', label: 'ที่อยู่' }]}
        data={branches.filter((b) => b.is_active) as any[]} onClose={() => setBranchModalOpen(false)}
        onSelect={(b) => { setFilter((p) => ({ ...p, branch_id: Number(b.id) })); setBranchModalOpen(false); }} />
    </div>
  );
};

export default CostSummaryPage;

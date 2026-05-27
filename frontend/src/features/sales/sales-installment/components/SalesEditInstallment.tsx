import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FaTimes, FaSave, FaSearch } from 'react-icons/fa';
import { TbFileText, TbUser, TbCurrencyBaht, TbEdit, TbCar } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { InquiryButton } from '../../../stock/components';

// ─── Types ────────────────────────────────────────────────────────────────────

interface SalesEditInstallmentModalProps {
  open: boolean;
  onClose: () => void;
  contractId?: number;
  onSave?: (data: ContractFormData) => void;
}

interface ContractFormData {
  // Header (always visible)
  contract_no: string;
  branch: string;
  customer_code: string;
  chassis_no: string;
  prefix: string;
  first_name: string;
  last_name: string;
  booking_no: string;
  contract_date: string;
  paid_amount: string;
  sale_price: string;
  shop_price: string;
  // Tab: แก้ไขสัญญาเช่าซื้อ
  contract_status: string;
  checker_code: string;
  sales_activity_code: string;
  collector_code: string;
  payment_method_code: string;
  salesperson_code: string;
  late_penalty_rate: string;
  late_grace_days: string;
  customer_code_tab: string;
  penalty_calc_method: 'mrr' | 'monthly';
  discount_calc_method: 'pct_remaining' | 'pct_total' | 'pct_monthly';
  remark: string;
}

// ─── Initial form ─────────────────────────────────────────────────────────────

const emptyForm: ContractFormData = {
  contract_no: '',
  branch: '',
  customer_code: '',
  chassis_no: '',
  prefix: '',
  first_name: '',
  last_name: '',
  booking_no: '',
  contract_date: '',
  paid_amount: '',
  sale_price: '',
  shop_price: '',
  contract_status: '',
  checker_code: '',
  sales_activity_code: '',
  collector_code: '',
  payment_method_code: '',
  salesperson_code: '',
  late_penalty_rate: '',
  late_grace_days: '',
  customer_code_tab: '',
  penalty_calc_method: 'mrr',
  discount_calc_method: 'pct_remaining',
  remark: '',
};

// ─── Shared style tokens (same as SalesOrderPage) ─────────────────────────────

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';

const labelCls = 'text-sm font-bold text-gray-700 block mb-1';

// ─── Sub-components ───────────────────────────────────────────────────────────

const Field = ({ label, children, htmlFor }: { label: string; children: React.ReactNode; htmlFor?: string }) => (
  <div>
    <label htmlFor={htmlFor} className={labelCls}>{label}</label>
    {children}
  </div>
);

const LookupInput = ({
  value,
  onChange,
  placeholder,
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  id?: string;
}) => (
  <div className="flex gap-1">
    <input
      id={id}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={inputCls}
    />
    <button
      type="button"
      className="flex-shrink-0 w-10 h-[46px] flex items-center justify-center rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-500 transition-colors"
    >
      <FaSearch className="w-3.5 h-3.5" />
    </button>
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const SalesEditInstallmentModal = ({
  open,
  onClose,
  contractId,
  onSave,
}: SalesEditInstallmentModalProps) => {
  const [formData, setFormData] = useState<ContractFormData>(emptyForm);
  const [activeTab, setActiveTab] = useState<'edit' | 'debtors'>('edit');
  const [isLoading, setIsLoading] = useState(false);
  const [inquiryRows, setInquiryRows] = useState<any[]>([]);
  const [selectedInquiryId, setSelectedInquiryId] = useState<number | null>(null);

  // Lock scroll
  useEffect(() => {
    if (!open) return undefined;
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, [open]);

  // Load data
  useEffect(() => {
    if (open && contractId) {
      setIsLoading(true);
      setTimeout(() => {
        setFormData({
          ...emptyForm,
          contract_no: 'CNT-2564-0001',
          branch: 'สำนักงานใหญ่',
          customer_code: 'C-001234',
          chassis_no: 'MH1ABCD123456789',
          prefix: 'นาย',
          first_name: 'สมชาย',
          last_name: 'วงศ์สกุล',
          booking_no: 'BK-2564-0001',
          contract_date: '2024-01-15',
          paid_amount: '85000',
          sale_price: '89000',
          shop_price: '92000',
        });
        setInquiryRows([
          { id: 1, contract_no: 'CNT-2564-0001', contract_date: '2024-01-15', full_name: 'นายสมชาย วงศ์สกุล', chassis_no: 'MH1ABCD123456789', status: 'ปกติ' },
          { id: 2, contract_no: 'CNT-2564-0002', contract_date: '2024-02-10', full_name: 'นางสาวมาลี รักดี',   chassis_no: 'MH1EFGH987654321', status: 'ปิดบัญชี' },
          { id: 3, contract_no: 'CNT-2564-0003', contract_date: '2024-03-05', full_name: 'นายวิชัย สุขใจ',     chassis_no: 'MH1IJKL111222333', status: 'ปกติ' },
        ]);
        setIsLoading(false);
      }, 400);
    } else if (open) {
      setFormData(emptyForm);
    }
  }, [open, contractId]);

  const set = <K extends keyof ContractFormData>(field: K, value: ContractFormData[K]) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const fireOnTop = (title: string, text: string, icon: 'warning' | 'success') =>
    Swal.fire({
      title, text, icon,
      didOpen: () => {
        const el = Swal.getContainer();
        if (el) el.style.zIndex = '12000';
      },
    });

  const handleSave = async () => {
    if (!formData.contract_no) {
      void fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกเลขที่สัญญา', 'warning');
      return;
    }
    const result = await Swal.fire({
      title: 'บันทึกการแก้ไข?',
      text: 'คุณต้องการบันทึกการเปลี่ยนแปลงข้อมูลสัญญาเช่าซื้อหรือไม่',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'บันทึก',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      didOpen: () => {
        const el = Swal.getContainer();
        if (el) el.style.zIndex = '12000';
      },
    });
    if (result.isConfirmed) {
      onSave?.(formData);
      void fireOnTop('บันทึกสำเร็จ', 'การแก้ไขสัญญาเช่าซื้อเสร็จสมบูรณ์', 'success');
      onClose();
    }
  };

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* Modal shell */}
      <section
        onWheel={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl rounded-2xl bg-white border border-gray-100 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        {/* ── Header ── */}
        <header className="px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-gray-50">
          <h3 className="text-lg font-black text-gray-800 flex items-center gap-2">
            <TbEdit className="text-accent-500 w-5 h-5" />
            บันทึกเปลี่ยนรหัสลูกค้าหรือเปลี่ยนสถานะสัญญาเช่าซื้อ
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 shadow-sm transition-all flex items-center justify-center text-gray-500 bg-gray-100"
          >
            <FaTimes />
          </button>
        </header>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-7 h-7 border-2 border-accent-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">

            {/* ── Top fixed info section ── */}
            <div className="px-6 pt-5 pb-4 border-b border-gray-100 space-y-4">

              {/* เอกสาร */}
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <TbFileText className="w-3.5 h-3.5" /> ข้อมูลเอกสาร
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-3">
                  <Field label="สัญญาเลขที่" htmlFor="contract_no">
                    <input id="contract_no" type="text" className={inputCls} value={formData.contract_no}
                      onChange={(e) => set('contract_no', e.target.value)} placeholder="CNT-XXXX-XXXX" />
                  </Field>
                  <Field label="สาขา" htmlFor="branch">
                    <input id="branch" type="text" className={inputCls} value={formData.branch}
                      onChange={(e) => set('branch', e.target.value)} />
                  </Field>
                  <Field label="เลขที่ใบจอง" htmlFor="booking_no">
                    <input id="booking_no" type="text" className={inputCls} value={formData.booking_no}
                      onChange={(e) => set('booking_no', e.target.value)} placeholder="BK-XXXX-XXXX" />
                  </Field>
                  <Field label="วันทำสัญญา" htmlFor="contract_date">
                    <input id="contract_date" type="date" className={inputCls} value={formData.contract_date}
                      onChange={(e) => set('contract_date', e.target.value)} />
                  </Field>
                </div>
              </div>

              {/* ลูกค้า */}
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <TbUser className="w-3.5 h-3.5" /> ข้อมูลลูกค้า
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-3">
                  <Field label="รหัสลูกค้า" htmlFor="customer_code">
                    <input id="customer_code" type="text" className={inputCls} value={formData.customer_code}
                      onChange={(e) => set('customer_code', e.target.value)} />
                  </Field>
                  <Field label="คำนำหน้า" htmlFor="prefix">
                    <input id="prefix" type="text" className={inputCls} value={formData.prefix}
                      onChange={(e) => set('prefix', e.target.value)} placeholder="นาย / นาง / นางสาว" />
                  </Field>
                  <Field label="ชื่อจริง" htmlFor="first_name">
                    <input id="first_name" type="text" className={inputCls} value={formData.first_name}
                      onChange={(e) => set('first_name', e.target.value)} />
                  </Field>
                  <Field label="นามสกุล" htmlFor="last_name">
                    <input id="last_name" type="text" className={inputCls} value={formData.last_name}
                      onChange={(e) => set('last_name', e.target.value)} />
                  </Field>
                </div>
              </div>

              {/* ราคา */}
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <TbCurrencyBaht className="w-3.5 h-3.5" /> ข้อมูลราคา
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-3">
                  <Field label="เลขตัวถัง" htmlFor="chassis_no">
                    <input id="chassis_no" type="text" className={inputCls} value={formData.chassis_no}
                      onChange={(e) => set('chassis_no', e.target.value)} />
                  </Field>
                  <Field label="ชำระเงินแล้ว" htmlFor="paid_amount">
                    <input id="paid_amount" type="text" className={inputCls} value={formData.paid_amount}
                      onChange={(e) => set('paid_amount', e.target.value)} />
                  </Field>
                  <Field label="ราคาขาย" htmlFor="sale_price">
                    <input id="sale_price" type="text" className={inputCls} value={formData.sale_price}
                      onChange={(e) => set('sale_price', e.target.value)} />
                  </Field>
                  <Field label="ราคาขายหน้าร้าน" htmlFor="shop_price">
                    <input id="shop_price" type="text" className={inputCls} value={formData.shop_price}
                      onChange={(e) => set('shop_price', e.target.value)} />
                  </Field>
                </div>
              </div>
            </div>

            {/* ── Tabs ── */}
            <div className="flex border-b border-gray-200 bg-white px-2 pt-2">
              {[
                { id: 'edit',    label: 'แก้ไขสัญญาเช่าซื้อ',      icon: <TbEdit className="w-4 h-4 opacity-80" /> },
                { id: 'debtors', label: 'แสดงลูกหนี้อื่นค้างชำระ', icon: <TbCar  className="w-4 h-4 opacity-80" /> },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as 'edit' | 'debtors')}
                  className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-accent-500 bg-accent-50/80 text-accent-700'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* ── Tab content ── */}
            <div className="px-6 py-5">

              {/* Tab: แก้ไขสัญญาเช่าซื้อ */}
              {activeTab === 'edit' && (
                <div className="space-y-5">

                  {/* Lookup fields 3-col */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-3">
                    <Field label="สถานะสัญญา" htmlFor="contract_status">
                      <LookupInput id="contract_status" value={formData.contract_status}
                        onChange={(v) => set('contract_status', v)} placeholder="เลือกสถานะ" />
                    </Field>
                    <Field label="Checker" htmlFor="checker_code">
                      <LookupInput id="checker_code" value={formData.checker_code}
                        onChange={(v) => set('checker_code', v)} />
                    </Field>
                    <Field label="กิจกรรมการขาย" htmlFor="sales_activity_code">
                      <LookupInput id="sales_activity_code" value={formData.sales_activity_code}
                        onChange={(v) => set('sales_activity_code', v)} />
                    </Field>
                    <Field label="พนักงานเก็บเงิน" htmlFor="collector_code">
                      <LookupInput id="collector_code" value={formData.collector_code}
                        onChange={(v) => set('collector_code', v)} />
                    </Field>
                    <Field label="วิธีการชำระค่างวด" htmlFor="payment_method_code">
                      <LookupInput id="payment_method_code" value={formData.payment_method_code}
                        onChange={(v) => set('payment_method_code', v)} />
                    </Field>
                    <Field label="พนักงานขาย" htmlFor="salesperson_code">
                      <LookupInput id="salesperson_code" value={formData.salesperson_code}
                        onChange={(v) => set('salesperson_code', v)} />
                    </Field>
                  </div>

                  {/* Numeric inline row */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-3">
                    <div>
                      <label htmlFor="late_penalty_rate" className={labelCls}>อัตราเบี้ยปรับล่าช้า</label>
                      <div className="flex items-center gap-2">
                        <input id="late_penalty_rate" type="text" className={inputCls} value={formData.late_penalty_rate}
                          onChange={(e) => set('late_penalty_rate', e.target.value)} style={{ maxWidth: 100 }} />
                        <span className="text-sm text-gray-500 whitespace-nowrap">% ต่อเดือน</span>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="late_grace_days" className={labelCls}>ชำระล่าช้าได้ไม่เกิน</label>
                      <div className="flex items-center gap-2">
                        <input id="late_grace_days" type="text" className={inputCls} value={formData.late_grace_days}
                          onChange={(e) => set('late_grace_days', e.target.value)} style={{ maxWidth: 100 }} />
                        <span className="text-sm text-gray-500 whitespace-nowrap">วัน</span>
                      </div>
                    </div>
                    <Field label="รหัสลูกค้า" htmlFor="customer_code_tab">
                      <LookupInput id="customer_code_tab" value={formData.customer_code_tab}
                        onChange={(v) => set('customer_code_tab', v)} />
                    </Field>
                  </div>

                  {/* Radio groups */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/50">
                      <p className="text-sm font-bold text-gray-700 mb-3">การคำนวณเบี้ยปรับ</p>
                      <div className="space-y-2">
                        {([
                          { val: 'mrr',     label: 'ตามอัตรา MRR+ค่าคงที่' },
                          { val: 'monthly', label: 'ตามอัตราเบี้ยปรับต่อเดือน' },
                        ] as const).map(({ val, label }) => (
                          <label key={val} className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
                            <input type="radio" name="penalty_calc"
                              checked={formData.penalty_calc_method === val}
                              onChange={() => set('penalty_calc_method', val)}
                              className="accent-gray-800" />
                            {label}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/50">
                      <p className="text-sm font-bold text-gray-700 mb-3">วิธีคำนวณส่วนลดตัดสด</p>
                      <div className="space-y-2">
                        {([
                          { val: 'pct_remaining', label: 'จาก % ส่วนลดของยอดคงเหลือ (สคบ)' },
                          { val: 'pct_total',     label: 'จาก % ส่วนลดของยอดผ่อนทั้งหมด (วิธีเดิม)' },
                          { val: 'pct_monthly',   label: 'จาก % ส่วนลดต่อเดือน (HP DOS)' },
                        ] as const).map(({ val, label }) => (
                          <label key={val} className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
                            <input type="radio" name="discount_calc"
                              checked={formData.discount_calc_method === val}
                              onChange={() => set('discount_calc_method', val)}
                              className="accent-gray-800" />
                            {label}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* หมายเหตุ */}
                  <Field label="หมายเหตุ" htmlFor="remark">
                    <textarea
                      id="remark"
                      rows={3}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium resize-none"
                      value={formData.remark}
                      onChange={(e) => set('remark', e.target.value)}
                    />
                  </Field>
                </div>
              )}
              {/* Tab: ลูกหนี้อื่นค้างชำระ */}
             {activeTab === 'debtors' && (
              
  <div className="p-5 bg-gray-50/60 space-y-4">
          <p className="text-sm font-medium text-gray-700">
          ลูกหนี้อื่นค้างชำระ (ที่จะต้องโอนให้ลูกค้าใหม่)
        </p>
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">  
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">เลขที่ค้างหนี้</th>
              <th className="px-3 py-2">วันที่ค้างหนี้</th>
              <th className="px-3 py-2">เลขที่สัญญา</th>
              <th className="px-3 py-2">รหัสลูกค้า</th>
              <th className="px-3 py-2">ชำระค่า</th>
              <th className="px-3 py-2 text-right">จำนวนเงิน</th>
              <th className="px-3 py-2 text-right">ค้างชำระ</th>
            </tr>
          </thead>

          <tbody>
            {/* Empty State */}
            <tr>
              <td colSpan={8}>
                <div className="py-14 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gray-100 mb-3">
                    <TbCar className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-400">
                    ไม่พบลูกหนี้อื่นค้างชำระ
                  </p>
                </div>
              </td>
            </tr>
           
          </tbody>
        </table>
      </div>
    </div>
  </div>
)}
            </div>
          </div>
        )}

        {/* ── Footer ── */}
        <div className="bg-gray-100 px-6 py-4 border-t border-gray-200 flex flex-wrap gap-2 justify-between shrink-0">
          <div className="flex items-center">
            <InquiryButton
              title="สอบถามสัญญาเช่าซื้อ"
              columns={[
                { key: 'contract_no',    label: 'เลขที่สัญญา' },
                { key: 'contract_date',  label: 'วันทำสัญญา' },
                { key: 'full_name',      label: 'ชื่อลูกค้า' },
                { key: 'chassis_no',     label: 'เลขตัวถัง' },
                { key: 'status',         label: 'สถานะ' },
              ]}
              data={inquiryRows}
              selectedRowId={selectedInquiryId}
              selectOnRowClick
              onSelect={(row) => {
                setSelectedInquiryId(row.id as number);
                setFormData((prev) => ({
                  ...prev,
                  contract_no:   String(row.contract_no   ?? ''),
                  contract_date: String(row.contract_date ?? ''),
                  chassis_no:    String(row.chassis_no    ?? ''),
                }));
              }}
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={isLoading}
              className="px-8 py-2 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 text-sm font-bold flex items-center gap-2 shadow-md shadow-emerald-200 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaSave className="w-3.5 h-3.5" /> บันทึก
            </button>
            <div className="w-[1px] h-6 bg-gray-300 mx-1" />
            <button
              type="button"
              onClick={() => setFormData(emptyForm)}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 text-sm font-bold text-gray-700 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 bg-white text-sm font-bold text-gray-700 transition-all"
            >
              ออก
            </button>
          </div>
        </div>
      </section>
    </div>,
    document.body,
  );
};

export default SalesEditInstallmentModal;
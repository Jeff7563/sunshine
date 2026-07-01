import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  TbUser,
  TbCar,
  TbShieldCheck,
  TbDiscount,
  TbX,
  TbSearch,
  TbCheck,
  TbAlertCircle,
} from 'react-icons/tb';
import { SectionTitle, Button } from '@/components';
import {
  MOCK_CASH_REQUEST_APPROVALS,
  type MockCashRequestApproval,
  type ApprovalItemStatus,
} from '../mock/mockCashRequestApproval';

interface CashRequestApprovalModalProps {
  open: boolean;
  onClose: () => void;
  onApproved: (record: MockCashRequestApproval, approvalNo: string) => void;
}

const statusBadge = (status: ApprovalItemStatus) => {
  if (status === 'approved') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (status === 'rejected') {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  return 'bg-amber-50 text-amber-700 border-amber-200';
};

const statusLabel = (status: ApprovalItemStatus) => {
  if (status === 'approved') return 'อนุมัติแล้ว';
  if (status === 'rejected') return 'ไม่อนุมัติ';
  return 'รออนุมัติ';
};

const formatMoney = (value: number) =>
  value.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col gap-0.5">
    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</span>
    <span className="text-sm font-medium text-slate-800">{value || '—'}</span>
  </div>
);

export const CashRequestApprovalModal = ({ open, onClose, onApproved }: CashRequestApprovalModalProps) => {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [records, setRecords] = useState(MOCK_CASH_REQUEST_APPROVALS);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.customerCode.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.requestNo.toLowerCase().includes(q) ||
        r.vehicle.chassisNo.toLowerCase().includes(q),
    );
  }, [records, search]);

  const selected = records.find((r) => r.id === selectedId) ?? filtered[0] ?? null;

  const updateRecord = (id: string, patch: Partial<MockCashRequestApproval>) => {
    setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const updateDiscountStatus = (status: ApprovalItemStatus) => {
    if (!selected) return;
    updateRecord(selected.id, {
      discount: { ...selected.discount, status },
    });
  };

  const updateInsuranceStatus = (status: ApprovalItemStatus) => {
    if (!selected) return;
    updateRecord(selected.id, {
      insurance: { ...selected.insurance, status },
    });
  };

  const updateActStatus = (status: ApprovalItemStatus) => {
    if (!selected) return;
    updateRecord(selected.id, {
      act: { ...selected.act, status },
    });
  };

  const canFinalApprove =
    selected &&
    selected.discount.status === 'approved' &&
    selected.insurance.status === 'approved' &&
    selected.act.status !== 'pending';

  const handleFinalApprove = () => {
    if (!selected || !canFinalApprove) return;
    const approvalNo = `APV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    onApproved(selected, approvalNo);
    onClose();
  };

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[99990] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="relative w-full max-w-6xl max-h-[92vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-primary-600 to-primary-700 flex items-center justify-between shrink-0">
          <div>
            <SectionTitle className="text-lg font-bold text-white flex items-center gap-2">
              <TbCheck size={22} />
              อนุมัติใบคำขอซื้อสด
            </SectionTitle>
            <p className="text-xs text-primary-100 mt-1">
              ค้นหารหัสลูกค้า → ตรวจสอบข้อมูลผู้ซื้อ/รถ → อนุมัติส่วนลดและประกัน → ยืนยันนำเข้าฟอร์ม
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <TbX size={20} />
          </button>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* รายการค้นหา */}
          <div className="w-full max-w-sm border-r border-slate-200 flex flex-col bg-slate-50/80">
            <div className="p-4 border-b border-slate-200">
              <div className="relative">
                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ค้นหารหัสลูกค้า / ชื่อ / เลขคำขอ"
                  className="w-full h-10 pl-10 pr-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {filtered.map((row) => {
                const isActive = selected?.id === row.id;
                const pendingCount = [
                  row.discount.status,
                  row.insurance.status,
                  row.act.status,
                ].filter((s) => s === 'pending').length;
                return (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => setSelectedId(row.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      isActive
                        ? 'border-primary-500 bg-primary-50 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-primary-600">{row.customerCode}</p>
                        <p className="text-sm font-semibold text-slate-800 mt-0.5">{row.customerName}</p>
                        <p className="text-[11px] text-slate-500 mt-1">{row.requestNo}</p>
                      </div>
                      {pendingCount > 0 && (
                        <span className="shrink-0 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold">
                          รอ {pendingCount}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <p className="text-sm text-slate-400 text-center py-8">ไม่พบรายการ</p>
              )}
            </div>
          </div>

          {/* รายละเอียดอนุมัติ */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {!selected ? (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                เลือกรายการจากด้านซ้ายเพื่อตรวจสอบและอนุมัติ
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
                    {selected.requestNo}
                  </span>
                  <span className="text-xs text-slate-500">
                    {selected.branchName} · {selected.requestDate}
                  </span>
                </div>

                {/* ผู้ซื้อ */}
                <section className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                    <TbUser className="text-primary-600" size={18} />
                    <h4 className="text-sm font-bold text-slate-800">ข้อมูลผู้ซื้อ</h4>
                  </div>
                  <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                    <InfoRow label="รหัสลูกค้า" value={selected.customerCode} />
                    <InfoRow label="ชื่อ-นามสกุล" value={selected.customerName} />
                    <InfoRow label="เบอร์โทร" value={selected.phone} />
                    <InfoRow label="เลขบัตรประชาชน" value={selected.idCard} />
                    <InfoRow label="ที่อยู่ติดต่อ" value={selected.contactAddress} />
                    <InfoRow label="ผู้อ้างอิง" value={selected.referencePerson} />
                  </div>
                </section>

                {/* รถ */}
                <section className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                    <TbCar className="text-primary-600" size={18} />
                    <h4 className="text-sm font-bold text-slate-800">ข้อมูลรถ</h4>
                  </div>
                  <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <InfoRow label="ยี่ห้อ / รุ่น" value={`${selected.vehicle.brand} ${selected.vehicle.model}`} />
                    <InfoRow label="แบบ / สี" value={`${selected.vehicle.variant} · ${selected.vehicle.color}`} />
                    <InfoRow label="เลขตัวถัง" value={selected.vehicle.chassisNo} />
                    <InfoRow label="เลขเครื่อง" value={selected.vehicle.engineNo} />
                    <InfoRow label="ราคาสดหน้าร้าน" value={`${formatMoney(selected.pricing.storeCashPrice)} บาท`} />
                    <InfoRow label="ราคารวมภาษี" value={`${formatMoney(selected.pricing.cashPriceTotal)} บาท`} />
                    <InfoRow label="จองเลขที่" value={selected.pricing.bookingNo || '—'} />
                    <InfoRow label="เงินจอง" value={`${formatMoney(selected.pricing.bookingAmount)} บาท`} />
                  </div>
                </section>

                {/* ส่วนลด */}
                <section className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <TbDiscount className="text-rose-500" size={18} />
                      <h4 className="text-sm font-bold text-slate-800">ส่วนลด</h4>
                    </div>
                    <span className={`px-2.5 py-1 rounded-md border text-[11px] font-bold ${statusBadge(selected.discount.status)}`}>
                      {statusLabel(selected.discount.status)}
                    </span>
                  </div>
                  <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <p className="text-2xl font-bold text-rose-600">
                        {formatMoney(selected.discount.amount)} <span className="text-sm font-medium text-slate-500">บาท</span>
                      </p>
                      <p className="text-sm text-slate-600 mt-1">{selected.discount.reason}</p>
                    </div>
                    {selected.discount.status === 'pending' && (
                      <div className="flex gap-2 shrink-0">
                        <Button variant="outline" size="sm" onClick={() => updateDiscountStatus('rejected')}>
                          ไม่อนุมัติ
                        </Button>
                        <Button variant="primary" size="sm" onClick={() => updateDiscountStatus('approved')}>
                          อนุมัติส่วนลด
                        </Button>
                      </div>
                    )}
                  </div>
                </section>

                {/* ประกัน + พ.ร.บ. */}
                <section className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                    <TbShieldCheck className="text-indigo-600" size={18} />
                    <h4 className="text-sm font-bold text-slate-800">ประกันรถหาย / ทะเบียน+พ.ร.บ.</h4>
                  </div>
                  <div className="p-4 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          ประกันรถหาย — {selected.insurance.paymentType === 'free' ? 'ฟรี' : 'จ่ายเอง'}{' '}
                          {selected.insurance.years} ปี
                          {selected.insurance.paymentType === 'self' &&
                            ` · ${formatMoney(selected.insurance.fee)} บาท`}
                        </p>
                        <span className={`inline-flex mt-2 px-2.5 py-1 rounded-md border text-[11px] font-bold ${statusBadge(selected.insurance.status)}`}>
                          {statusLabel(selected.insurance.status)}
                        </span>
                      </div>
                      {selected.insurance.status === 'pending' && (
                        <div className="flex gap-2 shrink-0">
                          <Button variant="outline" size="sm" onClick={() => updateInsuranceStatus('rejected')}>
                            ไม่อนุมัติ
                          </Button>
                          <Button variant="primary" size="sm" onClick={() => updateInsuranceStatus('approved')}>
                            อนุมัติประกัน
                          </Button>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          ทะเบียน + พ.ร.บ. — {selected.act.paymentType === 'free' ? 'ฟรี' : 'จ่ายเอง'}
                          {selected.act.paymentType === 'self' && ` · ${formatMoney(selected.act.fee)} บาท`}
                        </p>
                        <span className={`inline-flex mt-2 px-2.5 py-1 rounded-md border text-[11px] font-bold ${statusBadge(selected.act.status)}`}>
                          {statusLabel(selected.act.status)}
                        </span>
                      </div>
                      {selected.act.status === 'pending' && (
                        <div className="flex gap-2 shrink-0">
                          <Button variant="outline" size="sm" onClick={() => updateActStatus('rejected')}>
                            ไม่อนุมัติ
                          </Button>
                          <Button variant="primary" size="sm" onClick={() => updateActStatus('approved')}>
                            อนุมัติ พ.ร.บ.
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                {!canFinalApprove && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
                    <TbAlertCircle className="shrink-0 mt-0.5" size={18} />
                    <span>กรุณาอนุมัติส่วนลด ประกัน และ พ.ร.บ. ให้ครบก่อนกดยืนยันนำข้อมูลเข้าฟอร์ม</span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end shrink-0">
          <div className="flex gap-3">
            <Button variant="outline" size="md" onClick={onClose}>
              ปิด
            </Button>
            <Button
              variant="primary"
              size="md"
              disabled={!canFinalApprove}
              onClick={handleFinalApprove}
            >
              อนุมัติและนำข้อมูลเข้าฟอร์ม
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

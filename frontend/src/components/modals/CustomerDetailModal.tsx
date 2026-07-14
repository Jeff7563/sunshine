import React, { useMemo } from 'react';
import { TbUser, TbPhoto } from 'react-icons/tb';
import {
  DetailModalShell,
  DetailSectionTitle,
  DetailTableHead,
  detailTableClass,
  detailLabelCell,
  detailValueCell,
} from './DetailModalShell';
import { useCtmPrefix, type CtmPrefixRecord } from '@/regionAPI/ctm';

interface CustomerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: any;
}

const val = (data: any, ...keys: string[]) => {
  for (const key of keys) {
    const v = data?.[key];
    if (v !== undefined && v !== null && String(v).trim() !== '') return String(v);
  }
  return '';
};

const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({ isOpen, onClose, formData }) => {
  const { data: prefixes } = useCtmPrefix();

  const prefixName = useMemo(() => {
    const raw = val(formData, 'prefix', 'namePrefix', 'name_prefix');
    if (!raw) return '';
    const found = (prefixes ?? []).find(
      (p: CtmPrefixRecord) =>
        p.code === raw || p.name === raw || String(p.id) === raw,
    );
    return found?.name ?? raw;
  }, [formData, prefixes]);

  const fullName = [prefixName, val(formData, 'firstName', 'first_name'), val(formData, 'lastName', 'last_name')]
    .filter(Boolean)
    .join(' ');

  const addressRows = [
    { label: 'รหัสลูกค้า', value: val(formData, 'customerId', 'customerCode', 'customer_id'), highlight: true },
    { label: 'ชื่อ-สกุล', value: fullName },
    { label: 'ที่อยู่', value: [val(formData, 'houseNo', 'address1'), val(formData, 'village', 'address2'), val(formData, 'address')].filter(Boolean).join(' ') },
    { label: 'ถนน', value: val(formData, 'street', 'road') },
    { label: 'ตำบล', value: val(formData, 'subDistrict', 'tambonName', 'tambon_name') },
    { label: 'อำเภอ', value: val(formData, 'district', 'amphurName', 'amphur_name') },
    { label: 'จังหวัด', value: val(formData, 'province', 'provinceName', 'province_name') },
    { label: 'รหัสไปรษณีย์', value: val(formData, 'zipCode', 'zip_code') },
    { label: 'โทรศัพท์', value: val(formData, 'customerPhone', 'phone', 'mobilePhone') },
    { label: 'เลขบัตรประชาชน', value: val(formData, 'idCardNo', 'id_card_no') },
  ].filter((r) => r.value || r.label);

  const paymentRows = [
    {
      label: 'เลขที่สัญญา / สินค้า',
      value: formData?.paymentInfo?.contractNo || val(formData, 'contract_no', 'contractNo') || '—',
    },
    {
      label: 'ค่างวด (บาท/เดือน)',
      value: formData?.paymentInfo?.installmentAmount
        || (formData?.monthly_installment ? Number(formData.monthly_installment).toLocaleString('th-TH', { minimumFractionDigits: 2 }) : '—'),
      tone: 'primary' as const,
    },
    {
      label: 'ยอดค้างชำระ (บาท)',
      value: formData?.paymentInfo?.overdueAmount || '0.00',
      tone: 'danger' as const,
    },
    {
      label: 'จำนวนงวดที่เหลือ',
      value: formData?.paymentInfo?.remainingInstallments
        ? `${formData.paymentInfo.remainingInstallments} / ${formData?.paymentInfo?.totalInstallments || 36} งวด`
        : formData?.lease_term_months
          ? `— / ${formData.lease_term_months} งวด`
          : '—',
      tone: 'accent' as const,
    },
  ];

  const toneClass = (tone?: string) => {
    if (tone === 'danger') return 'text-red-600 font-semibold';
    if (tone === 'primary') return 'text-primary-600 font-semibold';
    if (tone === 'accent') return 'text-amber-600 font-semibold';
    return 'text-slate-800';
  };

  return (
    <DetailModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="ที่อยู่ลูกค้า"
      subtitle="ข้อมูลที่อยู่และประวัติการผ่อนชำระ"
      icon={<TbUser className="w-6 h-6" />}
      footer={(
        <>
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 text-sm font-semibold transition-colors"
          >
            <TbPhoto className="w-4 h-4 text-slate-500" />
            รูปภาพ
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-900 text-sm font-semibold transition-colors"
          >
            ปิด
          </button>
        </>
      )}
    >
      <div className="space-y-8">
        <div>
          <DetailSectionTitle>ข้อมูลที่อยู่</DetailSectionTitle>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className={detailTableClass}>
              <DetailTableHead columns={['#', 'รายการ', 'ข้อมูล']} />
              <tbody className="divide-y divide-slate-100">
                {addressRows.map((row, index) => (
                  <tr key={row.label} className="hover:bg-slate-50/60 transition-colors">
                    <td className={`${detailLabelCell} text-center w-12 text-slate-400`}>{index + 1}</td>
                    <td className={detailLabelCell}>{row.label}</td>
                    <td className={`${detailValueCell} ${row.highlight ? 'text-primary-600 font-semibold' : ''}`}>
                      {row.value || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <DetailSectionTitle>ข้อมูลการชำระเงิน (ประวัติการผ่อนชำระ)</DetailSectionTitle>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className={detailTableClass}>
              <DetailTableHead columns={['รายการ', 'รายละเอียด']} />
              <tbody className="divide-y divide-slate-100">
                {paymentRows.map((row) => (
                  <tr key={row.label} className="hover:bg-slate-50/60 transition-colors">
                    <td className={detailLabelCell}>{row.label}</td>
                    <td className={`${detailValueCell} ${toneClass(row.tone)}`}>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DetailModalShell>
  );
};

export default CustomerDetailModal;

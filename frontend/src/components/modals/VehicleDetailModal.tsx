import React from 'react';
import { TbCar } from 'react-icons/tb';
import {
  DetailModalShell,
  DetailSectionTitle,
  DetailTableHead,
  detailTableClass,
  detailLabelCell,
  detailValueCell,
} from './DetailModalShell';

interface VehicleDetailModalProps {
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

const formatPrice = (data: any) => {
  const raw = data?.sellingPrice ?? data?.vehiclePrice ?? data?.sale_price_vat ?? data?.netVehiclePrice ?? data?.vehicle_price;
  if (raw === undefined || raw === null || raw === '') return '';
  const num = Number(raw);
  if (Number.isNaN(num)) return String(raw);
  return `฿${num.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`;
};

const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({ isOpen, onClose, formData }) => {
  const leftRows = [
    { label: 'เลขตัวถัง', value: val(formData, 'chassisNo', 'chassis_no', 'chassisNo'), highlight: true },
    { label: 'ยี่ห้อ', value: val(formData, 'brand', 'brand_name') },
    { label: 'แบบ', value: val(formData, 'style', 'model_desc', 'model_name', 'variant') },
    { label: 'ขนาด (ซีซี)', value: val(formData, 'cc', 'engine_size', 'size', 'displacement') },
    { label: 'เลขอ้างอิง', value: val(formData, 'referenceNo', 'referenceDocumentNo', 'saleDocumentNo', 'ref_no', 'contract_no') },
    { label: 'สาขา', value: val(formData, 'branch_name', 'branchName', 'branch_id') },
  ];

  const rightRows = [
    { label: 'เลขเครื่องยนต์', value: val(formData, 'engineNo', 'engine_no') },
    { label: 'รุ่น', value: val(formData, 'model', 'variant', 'series') },
    { label: 'สี', value: val(formData, 'color', 'color_name') },
    { label: 'สถานะ (N,O)', value: val(formData, 'status', 'vehicle_status') },
    { label: 'เลขกุญแจ', value: val(formData, 'keyNo', 'key_no') },
    { label: 'ทะเบียน', value: val(formData, 'licensePlate', 'license_plate') },
    { label: 'ราคาขาย', value: formatPrice(formData) },
  ];

  const maxLen = Math.max(leftRows.length, rightRows.length);
  const pairedRows = Array.from({ length: maxLen }, (_, i) => ({
    left: leftRows[i],
    right: rightRows[i],
  }));

  return (
    <DetailModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="รายละเอียดทรัพย์สิน"
      subtitle="ข้อมูลรถและรายละเอียดตัวถัง"
      icon={<TbCar className="w-6 h-6" />}
      footer={(
        <button
          type="button"
          onClick={onClose}
          className="ml-auto inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-900 text-sm font-semibold transition-colors"
        >
          ปิด
        </button>
      )}
    >
      <div>
        <DetailSectionTitle>ข้อมูลรถ</DetailSectionTitle>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className={detailTableClass}>
            <DetailTableHead columns={['รายการ', 'ข้อมูล', 'รายการ', 'ข้อมูล']} />
            <tbody className="divide-y divide-slate-100">
              {pairedRows.map((pair, index) => (
                <tr key={index} className="hover:bg-slate-50/60 transition-colors">
                  <td className={detailLabelCell}>{pair.left?.label ?? ''}</td>
                  <td className={`${detailValueCell} ${pair.left?.highlight ? 'text-primary-600 font-semibold' : ''}`}>
                    {pair.left?.value || '—'}
                  </td>
                  <td className={detailLabelCell}>{pair.right?.label ?? ''}</td>
                  <td className={detailValueCell}>{pair.right?.value || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DetailModalShell>
  );
};

export default VehicleDetailModal;

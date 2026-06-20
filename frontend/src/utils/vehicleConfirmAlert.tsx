import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { createRoot } from 'react-dom/client';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';

export type ConfirmHeaderField = {
  label: string;
  value: string;
  fullWidth?: boolean;
};

export type ConfirmVehicleItem = {
  brand?: string;
  model_desc?: string;
  sub_model?: string;
  type_code?: string;
  chassis_no?: string;
  engine_no?: string;
  color?: string;
  manufacture_year?: number | string;
  engine_size?: number | string;
  mileage?: number;
  license_plate?: string;
  Tax_Expire_Dat?: string;
  location?: string;
  total_cost?: number;
  cost_total?: number;
  repair_total?: number;
  sale_price_vat?: number;
  tax_invoice_no?: string;
  transfer_no?: string;
  receive_condition?: string;
  remark?: string;
};

export type VehicleConfirmOptions = {
  title?: string;
  headerTitle?: string;
  headerFields: ConfirmHeaderField[];
  vehicleList: ConfirmVehicleItem[];
  confirmButtonText?: string;
  cancelButtonText?: string;
};

const VehicleConfirmContent: React.FC<{
  headerTitle: string;
  headerFields: ConfirmHeaderField[];
  vehicleList: ConfirmVehicleItem[];
}> = ({ headerTitle, headerFields, vehicleList }) => {
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set(vehicleList.map((_, i) => i)));
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;
  const maxPage = Math.max(1, Math.ceil(vehicleList.length / itemsPerPage));

  const handleToggleAll = (checked: boolean) => {
    if (checked) {
      setSelectedIndices(new Set(vehicleList.map((_, i) => i)));
    } else {
      setSelectedIndices(new Set());
    }
  };

  const handleToggleItem = (index: number, checked: boolean) => {
    const next = new Set(selectedIndices);
    if (checked) next.add(index);
    else next.delete(index);
    setSelectedIndices(next);
  };

  const isAllSelected = selectedIndices.size === vehicleList.length && vehicleList.length > 0;

  return (
    <div className="text-left space-y-4 mt-2">
      {/* Header Card */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
        <SectionTitle className="text-[15px] mb-4 border-b border-slate-200 pb-2 flex items-center gap-2">
          {headerTitle}
        </SectionTitle>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-4">
          {headerFields.map((f, i) => (
            <div key={i} className={`flex flex-col ${f.fullWidth ? 'col-span-2 md:col-span-4' : ''}`}>
              <BodyText as="span" className="text-slate-400 text-[11px] mb-1 leading-none">{f.label}</BodyText>
              <BodyText as="span" className="font-bold text-[13px] whitespace-pre-wrap text-slate-700 leading-tight" dangerouslySetInnerHTML={{ __html: f.value }} />
            </div>
          ))}
        </div>
      </div>
      
      {/* Vehicles Section Split Layout */}
      <div className="flex flex-col lg:flex-row gap-4 mt-2">
        {/* Left: Selection List */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm w-full lg:w-[280px] shrink-0 flex flex-col max-h-[400px]">
          <SectionTitle className="text-[14px] mb-3 border-b border-slate-200 pb-2 flex justify-between items-center">
            <span>เลือกรถที่ต้องการดู</span>
            <BodyText as="span" className="text-slate-600 bg-slate-100 px-2 py-0.5 rounded text-[11px] font-semibold leading-none">
              {vehicleList.length} คัน
            </BodyText>
          </SectionTitle>
          <div className="mb-2 pb-2 border-b border-slate-100">
            <label className="flex items-center gap-2 text-[12px] cursor-pointer hover:bg-slate-50 p-1.5 rounded transition-colors">
              <input 
                type="checkbox" 
                checked={isAllSelected}
                onChange={(e) => handleToggleAll(e.target.checked)}
                className="rounded border-slate-300 text-primary-500 focus:ring-primary-500 cursor-pointer" 
              />
              <BodyText as="span" className="font-bold text-slate-700">เลือกทั้งหมด</BodyText>
            </label>
          </div>
          <div className="overflow-y-auto flex-1 space-y-1 custom-scrollbar pr-1 min-h-[200px]">
            {vehicleList.slice((page - 1) * itemsPerPage, page * itemsPerPage).map((v, localIdx) => {
              const globalIdx = (page - 1) * itemsPerPage + localIdx;
              return (
                <label key={globalIdx} className="flex items-start gap-2 text-[11px] cursor-pointer hover:bg-slate-50 p-2 rounded border border-transparent hover:border-slate-200 transition-all">
                  <input 
                    type="checkbox" 
                    checked={selectedIndices.has(globalIdx)}
                    onChange={(e) => handleToggleItem(globalIdx, e.target.checked)}
                    className="rounded border-slate-300 text-primary-500 focus:ring-primary-500 cursor-pointer mt-0.5" 
                  />
                  <div className="flex-1 min-w-0">
                    <BodyText as="div" className="font-bold text-slate-700 truncate" title={`${v.brand} ${v.model_desc}`}>
                      {globalIdx + 1}. {v.brand} {v.model_desc || '-'}
                    </BodyText>
                    <BodyText as="div" className="text-slate-500 font-mono text-[10px] mt-0.5 leading-none">
                      ตัวถัง: {v.chassis_no || '-'}
                    </BodyText>
                  </div>
                </label>
              );
            })}
          </div>
          
          {/* Pagination Controls */}
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
            <button 
              type="button" 
              disabled={page <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-600 font-semibold disabled:opacity-40 transition-colors text-[11px]"
            >
              ก่อนหน้า
            </button>
            <BodyText as="span" className="text-slate-500 font-medium text-[11px]">หน้า {page} / {maxPage}</BodyText>
            <button 
              type="button" 
              disabled={page >= maxPage}
              onClick={() => setPage(p => Math.min(maxPage, p + 1))}
              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-600 font-semibold disabled:opacity-40 transition-colors text-[11px]"
            >
              ถัดไป
            </button>
          </div>
        </div>

        {/* Right: Table */}
        <div className="bg-white p-0 rounded-lg border border-slate-200 shadow-sm flex-1 flex flex-col min-w-0 max-h-[400px]">
          <div className="p-4 border-b border-slate-200">
            <SectionTitle className="text-[14px] flex items-center gap-2 m-0">
              รายละเอียดรถ
            </SectionTitle>
          </div>
          <div className="overflow-x-auto overflow-y-auto custom-scrollbar flex-1 relative">
            <table className="w-full text-left text-[12px] text-slate-700 whitespace-nowrap min-w-[1000px] border-collapse">
              <thead className="sticky top-0 bg-slate-50 z-10 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                <tr className="text-slate-600 text-[11px]">
                  <th className="pb-2 pt-2 px-2 font-semibold rounded-tl-md">ยี่ห้อ / รุ่น / รุ่นย่อย</th>
                  <th className="pb-2 pt-2 px-2 font-semibold">เลขตัวถัง / เลขเครื่อง</th>
                  <th className="pb-2 pt-2 px-2 font-semibold">สี / ปี / CC / ไมล์</th>
                  <th className="pb-2 pt-2 px-2 font-semibold">ทะเบียน / ต่อภาษี / จอด</th>
                  <th className="pb-2 pt-2 px-2 font-semibold">ต้นทุนรวม</th>
                  <th className="pb-2 pt-2 px-2 font-semibold">ราคาขาย</th>
                  <th className="pb-2 pt-2 px-2 font-semibold">เอกสารย่อย (บิล/ย้าย)</th>
                  <th className="pb-2 pt-2 px-2 font-semibold rounded-tr-md">หมายเหตุ / สภาพ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {vehicleList.map((v, i) => {
                  if (!selectedIndices.has(i)) return null;
                  return (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2 px-3">
                        <div className="font-bold text-slate-800">{v.brand || '-'}</div>
                        <div className="text-[11px] text-slate-600">{v.model_desc || '-'}</div>
                        <div className="text-[10px] text-slate-400">{v.sub_model || '-'} | {v.type_code || '-'}</div>
                      </td>
                      <td className="py-2 px-2">
                        <div className="font-mono font-bold text-[13px]">{v.chassis_no || '-'}</div>
                        <div className="font-mono text-slate-500 text-[11px]">{v.engine_no || '-'}</div>
                      </td>
                      <td className="py-2 px-2">
                        <div className="font-semibold">{v.color || '-'} / ปี {v.manufacture_year || '-'}</div>
                        <div className="text-[11px] text-slate-500">{v.engine_size || '-'} CC / {v.mileage?.toLocaleString('th-TH') || '0'} กม.</div>
                      </td>
                      <td className="py-2 px-2">
                        <div className="font-semibold text-blue-700">{v.license_plate || '-'}</div>
                        <div className="text-[11px] text-slate-500">ภาษี: {v.Tax_Expire_Dat || '-'}</div>
                        <div className="text-[11px] text-slate-500">จุดจอด: {v.location || '-'}</div>
                      </td>
                      <td className="py-2 px-2">
                        <div className="font-bold text-red-600">{v.total_cost ? v.total_cost.toLocaleString('th-TH') : '0'}</div>
                        <div className="text-[10px] text-slate-400">รถ: {v.cost_total || '0'} | ซ่อม: {v.repair_total || '0'}</div>
                      </td>
                      <td className="py-2 px-2 font-semibold text-primary-600 text-[13px]">
                        {v.sale_price_vat ? v.sale_price_vat.toLocaleString('th-TH') : '0'}
                      </td>
                      <td className="py-2 px-2">
                        <div className="text-[11px] text-slate-600">บิล: {v.tax_invoice_no || '-'}</div>
                        <div className="text-[11px] text-slate-600">ย้าย: {v.transfer_no || '-'}</div>
                      </td>
                      <td className="py-2 px-2">
                        <div className="text-[11px] text-slate-600 max-w-[150px] truncate" title={v.receive_condition || '-'}>สภาพ: {v.receive_condition || '-'}</div>
                        <div className="text-[11px] text-slate-600 max-w-[150px] truncate" title={v.remark || '-'}>โน้ต: {v.remark || '-'}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export const showVehicleConfirmAlert = async ({
  title = 'ตรวจสอบและยืนยันการบันทึก',
  headerTitle = 'ข้อมูลเอกสาร',
  headerFields,
  vehicleList,
  confirmButtonText = 'ข้อมูลถูกต้อง ยืนยัน',
  cancelButtonText = 'กลับไปแก้ไข'
}: VehicleConfirmOptions) => {
  const container = document.createElement('div');
  const root = createRoot(container);

  root.render(<VehicleConfirmContent headerTitle={headerTitle} headerFields={headerFields} vehicleList={vehicleList} />);

  return new Promise((resolve) => {
    Swal.fire({
      title,
      html: container,
      showCancelButton: true,
      confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
      cancelButtonColor: '#64748b',
      confirmButtonText,
      cancelButtonText,
      customClass: {
        popup: 'rounded-[24px] border-none shadow-2xl font-sans !w-[1100px] !max-w-[95vw] !pt-5',
        title: 'text-[18px] font-bold text-slate-800 tracking-tight !mt-0',
        htmlContainer: 'm-0',
        confirmButton: 'rounded-xl px-6 py-2.5 font-bold text-[14px]',
        cancelButton: 'rounded-xl px-6 py-2.5 font-bold text-[14px]',
        actions: 'mt-6',
      },
    }).then((result) => {
      setTimeout(() => root.unmount(), 300);
      resolve(result);
    });
  });
};

export type RepairConfirmOptions = {
  title?: string;
  formData: {
    job_no?: string;
    record_date?: string;
    staff_name?: string;
    mechanic_name?: string;
    brand?: string;
    model_desc?: string;
    model_name?: string;
    sub_model?: string;
    chassis_no?: string;
    engine_no?: string;
    color?: string;
    engine_size?: string | number;
    condition?: string;
    license_plate?: string;
    vat_rate?: number;
  };
  repairLines: {
    item_name: string;
    quantity: number;
    unit_cost: number;
  }[];
  branchName: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
};

const RepairConfirmContent: React.FC<RepairConfirmOptions> = ({ formData, repairLines, branchName }) => {
  const vatRate = formData.vat_rate ?? 7;
  const beforeVatSum = repairLines.reduce((sum, item) => sum + (Number(item.quantity || 0) * Number(item.unit_cost || 0)), 0);
  const vatSum = (beforeVatSum * vatRate) / 100;
  const totalSum = beforeVatSum + vatSum;

  return (
    <div className="text-left space-y-4 mt-2">
      {/* 2-Column Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Document Info Card */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <SectionTitle className="text-[14px] mb-3 border-b border-slate-200 pb-1.5 flex items-center gap-2">
              ข้อมูลเอกสาร
            </SectionTitle>
            <div className="grid grid-cols-2 gap-x-2 gap-y-2">
              <div className="flex flex-col">
                <BodyText as="span" className="text-slate-400 text-[10px] leading-none mb-1">เลขที่ JOB</BodyText>
                <BodyText as="span" className="font-bold text-slate-800 text-[12px] leading-tight">{formData.job_no || '-'}</BodyText>
              </div>
              <div className="flex flex-col">
                <BodyText as="span" className="text-slate-400 text-[10px] leading-none mb-1">วันที่บันทึก</BodyText>
                <BodyText as="span" className="font-bold text-slate-800 text-[12px] leading-tight">{formData.record_date || '-'}</BodyText>
              </div>
              <div className="flex flex-col">
                <BodyText as="span" className="text-slate-400 text-[10px] leading-none mb-1">สาขาที่ทำรายการ</BodyText>
                <BodyText as="span" className="font-bold text-slate-800 text-[12px] leading-tight">{branchName}</BodyText>
              </div>
              <div className="flex flex-col">
                <BodyText as="span" className="text-slate-400 text-[10px] leading-none mb-1">ผู้บันทึก</BodyText>
                <BodyText as="span" className="font-bold text-slate-800 text-[12px] leading-tight">{formData.staff_name || '-'}</BodyText>
              </div>
              <div className="flex flex-col col-span-2">
                <BodyText as="span" className="text-slate-400 text-[10px] leading-none mb-1">ช่างผู้รับผิดชอบ</BodyText>
                <BodyText as="span" className="font-bold text-slate-800 text-[12px] leading-tight">{formData.mechanic_name || '-'}</BodyText>
              </div>
            </div>
          </div>
        </div>

        {/* Vehicle Info Card */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <SectionTitle className="text-[14px] mb-3 border-b border-slate-200 pb-1.5 flex items-center gap-2">
              ข้อมูลรถที่ซ่อม/เปลี่ยนอะไหล่
            </SectionTitle>
            <div className="grid grid-cols-2 gap-x-2 gap-y-2">
              <div className="flex flex-col col-span-2">
                <BodyText as="span" className="text-slate-400 text-[10px] leading-none mb-1">ยี่ห้อ / รุ่น / รุ่นย่อย</BodyText>
                <BodyText as="span" className="font-bold text-slate-800 text-[12px] leading-tight">{formData.brand || '-'} / {formData.model_desc || formData.model_name || '-'} {formData.sub_model ? `(${formData.sub_model})` : ''}</BodyText>
              </div>
              <div className="flex flex-col">
                <BodyText as="span" className="text-slate-400 text-[10px] leading-none mb-1">เลขตัวถัง</BodyText>
                <BodyText as="span" className="font-mono font-bold text-slate-800 text-[12px] leading-tight">{formData.chassis_no || '-'}</BodyText>
              </div>
              <div className="flex flex-col">
                <BodyText as="span" className="text-slate-400 text-[10px] leading-none mb-1">ทะเบียนรถ</BodyText>
                <BodyText as="span" className="font-bold text-blue-700 text-[12px] leading-tight">{formData.license_plate || '-'}</BodyText>
              </div>
              <div className="flex flex-col">
                <BodyText as="span" className="text-slate-400 text-[10px] leading-none mb-1">สี / สภาพ</BodyText>
                <BodyText as="span" className="font-bold text-slate-800 text-[12px] leading-tight">{formData.color || '-'} ({formData.condition || '-'})</BodyText>
              </div>
              <div className="flex flex-col">
                <BodyText as="span" className="text-slate-400 text-[10px] leading-none mb-1">ขนาดเครื่องยนต์</BodyText>
                <BodyText as="span" className="font-bold text-slate-800 text-[12px] leading-tight">{formData.engine_size ? `${formData.engine_size} CC` : '-'}</BodyText>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Parts & Labor Table Card */}
      <div className="bg-white p-0 rounded-lg border border-slate-200 shadow-sm flex flex-col max-h-[280px]">
        <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-lg">
          <SectionTitle className="text-[14px] flex items-center gap-2 m-0">
            รายการอะไหล่และค่าแรงที่บันทึก
          </SectionTitle>
          <BodyText as="span" className="text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded text-[11px] font-semibold leading-none">
            {repairLines.length} รายการ
          </BodyText>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px] text-slate-700 whitespace-nowrap min-w-[500px] border-collapse">
            <thead className="sticky top-0 bg-slate-100 z-10 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <tr className="text-slate-600 text-[11px]">
                <th className="py-2 px-3 font-semibold text-center w-12">ลำดับ</th>
                <th className="py-2 px-3 font-semibold">รายการอะไหล่ / ค่าบริการ</th>
                <th className="py-2 px-3 font-semibold text-right w-24">จำนวน</th>
                <th className="py-2 px-3 font-semibold text-right w-28">ราคา/หน่วย (บาท)</th>
                <th className="py-2 px-3 font-semibold text-right w-32 rounded-tr-md">จำนวนเงิน (บาท)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {repairLines.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-400 italic">ไม่มีรายการอะไหล่หรือค่าแรงที่เลือกไว้</td>
                </tr>
              ) : repairLines.map((l, i) => {
                const totalLine = Number(l.quantity || 0) * Number(l.unit_cost || 0);
                return (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2 px-3 text-center text-slate-500">{i + 1}</td>
                    <td className="py-2 px-3 font-medium text-slate-800">{l.item_name || '-'}</td>
                    <td className="py-2 px-3 text-right font-mono">{Number(l.quantity || 0).toLocaleString('th-TH')}</td>
                    <td className="py-2 px-3 text-right font-mono">{Number(l.unit_cost || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="py-2 px-3 text-right font-mono font-semibold text-slate-800">{totalLine.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cost Summary Card */}
      <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
        <BodyText className="text-[12px] text-slate-500 max-w-md leading-relaxed">
          <span className="font-medium text-slate-600">หมายเหตุ:</span> ยอดรวมสุทธิคำนวณตามอัตราภาษีมูลค่าเพิ่ม {vatRate}% ที่ระบุในเอกสาร กรุณาตรวจสอบความถูกต้องของรายการอะไหล่และเลขตัวถังรถยนต์ก่อนยืนยันบันทึกข้อมูล
        </BodyText>
        <div className="w-full md:w-80 space-y-1">
          <div className="flex justify-between">
            <BodyText as="span" className="text-[13px] font-medium text-slate-700">ต้นทุนก่อนภาษี:</BodyText>
            <BodyText as="span" className="font-mono text-[13px] text-slate-800">{beforeVatSum.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</BodyText>
          </div>
          <div className="flex justify-between border-b border-slate-200 pb-1">
            <BodyText as="span" className="text-[13px] font-medium text-slate-700">ภาษีมูลค่าเพิ่ม ({vatRate}%):</BodyText>
            <BodyText as="span" className="font-mono text-[13px] text-slate-800">{vatSum.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</BodyText>
          </div>
          <div className="flex justify-between pt-2 mt-1 border-t border-slate-200">
            <BodyText as="span" className="text-[15px] font-bold text-primary-600">ต้นทุนรวมสุทธิ:</BodyText>
            <BodyText as="span" className="font-bold text-[17px] text-primary-600 font-mono">{totalSum.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</BodyText>
          </div>
        </div>
      </div>
    </div>
  );
};

export const showRepairConfirmAlert = async (options: RepairConfirmOptions) => {
  const container = document.createElement('div');
  const root = createRoot(container);

  root.render(<RepairConfirmContent {...options} />);

  return new Promise((resolve) => {
    Swal.fire({
      title: options.title || 'ตรวจสอบและยืนยันการบันทึกรายการซ่อม',
      html: container,
      showCancelButton: true,
      confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
      cancelButtonColor: '#64748b',
      confirmButtonText: options.confirmButtonText || 'ข้อมูลถูกต้อง ยืนยัน',
      cancelButtonText: options.cancelButtonText || 'กลับไปแก้ไข',
      customClass: {
        popup: 'rounded-[24px] border-none shadow-2xl font-sans !w-[850px] !max-w-[95vw] !pt-5',
        title: 'text-[18px] font-bold text-slate-800 tracking-tight !mt-0',
        htmlContainer: 'm-0',
        confirmButton: 'rounded-xl px-6 py-2.5 font-bold text-[14px]',
        cancelButton: 'rounded-xl px-6 py-2.5 font-bold text-[14px]',
        actions: 'mt-6',
      },
    }).then((result) => {
      setTimeout(() => root.unmount(), 300);
      resolve(result);
    });
  });
};

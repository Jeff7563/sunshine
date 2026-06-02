import React from 'react';
import { FormField as Field } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';
import { readOnlyCls } from '../../../../components/SalesUI';
import DatePicker from "@/components/forms/DatePicker";
import { Button } from '@/components';

export const InfoTab = ({ formState, setIsNewCustomerModalOpen }: any) => {
  const { formData, setField, setShowBranchLookup, setShowCustomerLookup, setShowSalespersonLookup } = formState;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-gray-900">ข้อมูลใบคำขอสินเชื่อ</h3>
        <p className="text-xs text-gray-500 mt-1">รายละเอียดทั่วไปของคำขอสินเชื่อและลูกค้า</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 xl:gap-8">
        {/* LEFT COLUMN: Entity Lookups */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-4 lg:col-span-3">
              <LookupField
                label="รหัสสาขา"
                value={formData.branchCode}
                onClick={() => setShowBranchLookup(true)}
              />
            </div>
            <Field label="ชื่อสาขา" className="col-span-8 lg:col-span-9">
              <input className={readOnlyCls} value={formData.branchName || ''} readOnly />
            </Field>
          </div>

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-4 lg:col-span-3">
              <LookupField
                label="รหัสลูกค้า"
                required
                value={formData.customerCode}
                onClick={() => setShowCustomerLookup(true)}
              />
            </div>
            <Field label="ชื่อลูกค้า" className="col-span-5 lg:col-span-6">
              <input className={readOnlyCls} value={formData.customerName || ''} readOnly />
            </Field>
            <div className="col-span-3 lg:col-span-3 flex items-end">
              <Button
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => setIsNewCustomerModalOpen(true)}
              >
                บันทึกลูกค้าใหม่
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-4 lg:col-span-3">
              <LookupField
                label="รหัสพนักงานขาย"
                required
                value={formData.salespersonId}
                onClick={() => setShowSalespersonLookup(true)}
              />
            </div>
            <Field label="ชื่อพนักงานขาย" className="col-span-8 lg:col-span-9">
              <input className={readOnlyCls} value={formData.salespersonName || ''} readOnly />
            </Field>
          </div>
        </div>

        {/* RIGHT COLUMN: Key Dates */}
        <div className="lg:col-span-5">
          <div className="grid grid-cols-12 gap-4 h-full">
            <div className="col-span-7 space-y-4 flex flex-col justify-between">
              <Field label="วันที่ขอสินเชื่อ" required>
                <DatePicker value={formData.requestDate} onChange={(val) => setField('requestDate', val)} />
              </Field>
              <Field label="เลขที่ใบคำขอสินเชื่อ">
                <input className="w-full rounded-xl border border-gray-200 bg-yellow-50 px-4 py-2.5 text-sm font-bold text-gray-800 focus:outline-none" value={formData.creditRequestNo || ''} onChange={(e) => setField('creditRequestNo', e.target.value)} />
              </Field>
              <div className="flex gap-2 items-end">
                <div className="flex-1">
                  <LookupField
                    label="เลขที่ใบคำขอสินเชื่อ เดิม"
                    value={formData.previousCreditRequestNo}
                    onClick={() => {}}
                  />
                </div>
                {formData.approvalStatus === 'R' && (
                  <div className="text-red-500 font-bold text-sm whitespace-nowrap mb-2">
                    *** R:Reject
                  </div>
                )}
              </div>
            </div>

            <div className="col-span-5">
              <div className="h-full rounded-xl border border-gray-200 bg-gray-50 p-4 flex gap-6">
                <div className="flex flex-col items-center shrink-0">
                  <p className="mb-4 text-sm font-bold text-gray-800 whitespace-nowrap">ผลการพิจารณา</p>
                  <div className={`w-16 h-16 flex items-center justify-center text-3xl font-bold text-white shadow-inner rounded-xl ${
                    formData.approvalStatus === 'W' ? 'bg-orange-500' :
                    formData.approvalStatus === 'P' ? 'bg-green-500' :
                    formData.approvalStatus === 'C' ? 'bg-blue-500' :
                    formData.approvalStatus === 'R' ? 'bg-red-500' :
                    formData.approvalStatus === 'U' ? 'bg-gray-500' :
                    formData.approvalStatus === 'L' ? 'bg-purple-500' : 'bg-gray-300'
                  }`}>
                    {formData.approvalStatus || ''}
                  </div>
                </div>
                <div className="flex-1 flex flex-col justify-between py-0.5 text-[13px] text-gray-500 font-medium">
                  <div className={formData.approvalStatus === 'W' ? 'text-orange-600 font-bold text-[14px]' : ''}>W: รอพิจารณา</div>
                  <div className={formData.approvalStatus === 'P' ? 'text-green-600 font-bold text-[14px]' : ''}>P: อนุมัติผ่าน</div>
                  <div className={formData.approvalStatus === 'C' ? 'text-blue-600 font-bold text-[14px]' : ''}>C: ทำสัญญา</div>
                  <div className={formData.approvalStatus === 'R' ? 'text-red-600 font-bold text-[14px]' : ''}>R: Reject</div>
                  <div className={formData.approvalStatus === 'U' ? 'text-gray-800 font-bold text-[14px]' : ''}>U: ยกเลิกคำขอ</div>
                  <div className={formData.approvalStatus === 'L' ? 'text-purple-600 font-bold text-[14px]' : ''}>L: LOCK สินเชื่อ</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

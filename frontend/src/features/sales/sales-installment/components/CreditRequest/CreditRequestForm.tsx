import React from 'react';
import { MdCreditScore } from 'react-icons/md';
import { FaFloppyDisk } from 'react-icons/fa6';
import { StickyFormHeader } from '@/components/layout';
import { LineTabs } from '@/components/navigation';
import { Button } from '@/components';
import { FormField as Field } from '@/components/forms';
import { LookupField } from '../../../../stock/components';
import { readOnlyCls, Card, CardHeader } from '../../../components/SalesUI';
import { PriceTab } from './tabs/PriceTab';
import { GuarantorTab } from './tabs/GuarantorTab';
import { CreditLookupModals } from './CreditLookupModals';

export const CreditRequestForm = ({
  formState, mocks
}: any) => {
  const {
    activeTab, setActiveTab, formData, setField,
    setShowBranchLookup, setShowCustomerLookup, setShowSalespersonLookup
  } = formState;

  return (
    <div className="space-y-6">
      <StickyFormHeader
        title="บันทึกใบคำขอสินเชื่อ"
        icon={MdCreditScore}
        onBack={() => globalThis.history.back()}
        docNo={formData.creditRequestNo}
        docLabel="เลขที่ใบคำขอสินเชื่อ"
        recorderName="ผู้ใช้งานปัจจุบัน"
        recordDate={formData.requestDate || '-'}
        extraActions={
          <div className="flex gap-3 items-center w-full justify-between">
            <Button variant="outline" onClick={() => globalThis.history.back()}>ยกเลิก</Button>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setActiveTab('guarantor')}>
                ระบุผู้ค้าประกัน →
              </Button>
              <Button variant="primary" icon={FaFloppyDisk}>
                บันทึกข้อมูล
              </Button>
            </div>
          </div>
        }
      />

      <Card>
        <CardHeader title="ข้อมูลใบคำขอสินเชื่อ" />
        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12 xl:gap-8">
          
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
                <input className={readOnlyCls} value={formData.branchName} readOnly />
              </Field>
            </div>

            <div className="grid grid-cols-12 items-end gap-4">
              <div className="col-span-4 lg:col-span-3">
                <LookupField
                  label="รหัสลูกค้า"
                  required
                  value={formData.customerCode}
                  onClick={() => setShowCustomerLookup(true)}
                />
              </div>
              <Field label="ชื่อลูกค้า" className="col-span-5 lg:col-span-6">
                <input className={readOnlyCls} value={formData.customerName} readOnly />
              </Field>
              <div className="col-span-3 lg:col-span-3 pb-0.5">
                {formData.customerCode && (
                  <Button variant="outline" size="sm" fullWidth className="!rounded-xl border-orange-500 text-orange-600 hover:bg-orange-50">
                    ข้อมูลลูกค้า
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-12 items-end gap-4">
              <div className="col-span-4 lg:col-span-3">
                <LookupField
                  label="พนักงานขาย"
                  required
                  value={formData.salespersonId}
                  onClick={() => setShowSalespersonLookup(true)}
                />
              </div>
              <Field label="ชื่อพนักงานขาย" className="col-span-8 lg:col-span-9">
                <input className={readOnlyCls} value={formData.salespersonName} readOnly />
              </Field>
            </div>
          </div>

          {/* RIGHT COLUMN: Key Dates */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-5 space-y-4">
              <Field label="วันที่ยื่นเรื่อง" required>
                <input type="date" className={readOnlyCls} value={formData.requestDate} onChange={(e) => setField('requestDate', e.target.value)} />
              </Field>
              <Field label="วันที่อนุมัติ">
                <input type="date" className={readOnlyCls} value={formData.approvalDate} onChange={(e) => setField('approvalDate', e.target.value)} />
              </Field>
              <Field label="วันที่ทำสัญญา">
                <input type="date" className={readOnlyCls} value={formData.contractDate} readOnly />
              </Field>
            </div>
          </div>

        </div>

        {/* ── Tabs Content ── */}
        <div className="border-t border-gray-100 px-6 pt-4 pb-8">
          <LineTabs
            tabs={[
              { id: 'price', label: 'รายละเอียดและราคาสินค้า' },
              { id: 'guarantor', label: 'ผู้ค้ำประกันและหลักทรัพย์' },
            ]}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as any)}
          />

          <div className="mt-6">
            {activeTab === 'price' && <PriceTab {...formState} {...mocks} />}
            {activeTab === 'guarantor' && <GuarantorTab {...formState} {...mocks} />}
          </div>
        </div>
      </Card>

      <CreditLookupModals {...formState} {...mocks} />
    </div>
  );
};

import React from 'react';
import NotifySave from '@/components/notifysave/NotifySave';
import CustomerProfileConfirmModal from "../modals/CustomerProfileConfirmModal";
import type { CustomerAddress, CustomerEntityTab, CustomerProfileForm } from '@/regionAPI/ctm/ctm_customers/uiTypes';

interface CustomerSalesInfoTabProps {
    saving?: boolean;
    editingId: number | null;
    entityTab: CustomerEntityTab;
    onCancel: () => void;
    onSubmit: () => void;
    formData: CustomerProfileForm;
    previewAddresses: Record<string, CustomerAddress | null | undefined>;
    showSalesLevel?: boolean;
}

const INPUT_CLS = "w-full h-10 px-3 border border-slate-200 rounded-xl text-sm font-medium bg-slate-50 outline-none focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all";

const CustomerSalesInfoTab: React.FC<CustomerSalesInfoTabProps> = ({
    saving,
    editingId,
    entityTab,
    onCancel,
    onSubmit,
    formData,
    previewAddresses,
    showSalesLevel = false
}) => {
    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-8 animate-in fade-in duration-300">
            <div>
                <h3 className="text-lg font-bold text-slate-800 border-b pb-3 mb-6">ข้อมูลระดับการขายและเครดิต</h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    {showSalesLevel && (
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-semibold text-slate-700">ระดับราคาขาย</label>
                            <input type="text" readOnly value={formData.memberNo || ''} className={INPUT_CLS} placeholder="-" />
                        </div>
                    )}

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">สถานะ</label>
                        <input type="text" readOnly value={formData.customerStatus || ''} className={INPUT_CLS} placeholder="-" />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">เครดิต (วัน)</label>
                        <input type="text" readOnly value={formData.creditDays || ''} className={INPUT_CLS} placeholder="-" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">เขตการขาย</label>
                        <input type="text" readOnly value={formData.creditBranch || ''} className={INPUT_CLS} placeholder="-" />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">วงเงินเครดิต</label>
                        <input type="text" readOnly value={formData.creditLimit || ''} className={INPUT_CLS} placeholder="-" />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">วันซื้อล่าสุด</label>
                        <input type="text" readOnly value={formData.purchaseDate || ''} className={INPUT_CLS} placeholder="-" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">รายได้ต่อเดือน</label>
                        <input type="text" readOnly value={formData.monthlyIncome || ''} className={INPUT_CLS} placeholder="-" />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">รายได้เพิ่มเติม</label>
                        <input type="text" readOnly value={formData.extraIncome || ''} className={INPUT_CLS} placeholder="-" />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">รายได้ครอบครัว</label>
                        <input type="text" readOnly value={formData.familyIncome || ''} className={INPUT_CLS} placeholder="-" />
                    </div>
                </div>
            </div>

            <NotifySave
                editingId={editingId}
                onCancel={onCancel}
                onSubmit={onSubmit}
                formData={formData}
                disabled={Boolean(saving)}
                ConfirmModalComponent={CustomerProfileConfirmModal}
                onBeforeSubmit={() => ({
                    __type: "customerProfilePreview",
                    entityTab,
                    form: formData,
                    addresses: previewAddresses,
                    showSalesLevel,
                })}
            />
        </div>
    );
};

export default CustomerSalesInfoTab;

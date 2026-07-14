import React from 'react';
import { TbLayoutGrid, TbPlus, TbTrash } from 'react-icons/tb';
import { DashboardMainTable } from '@/features/premiums/components';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import DocDatePicker from '@/components/forms/DocDatePicker';
import type { WithdrawalReturnForm as FormType, WithdrawalReturnItem } from '@/regionAPI/pr/pr_product_withdrawal_return/constants';

interface WithdrawalReturnFormProps {
    form: FormType;
    setForm: (form: FormType) => void;
    activeTab: 'header' | 'items';
    items: WithdrawalReturnItem[];
    selectedItemId: number | null;
    onSelectItem: (id: number) => void;
    onChangeItem: (id: number, patch: Partial<WithdrawalReturnItem>) => void;
    onAddItem: () => void;
    onDeleteItem: () => void;
    onLookupBranch: () => void;
    onLookupEmployee: () => void;
    onLookupReturnNo: () => void;
    onLookupRefWithdrawal: () => void;
    onLookupCustomer: () => void;
}

const WithdrawalReturnForm: React.FC<WithdrawalReturnFormProps> = ({
    form,
    setForm,
    activeTab,
    items,
    selectedItemId,
    onSelectItem,
    onChangeItem,
    onAddItem,
    onDeleteItem,
    onLookupBranch,
    onLookupEmployee,
    onLookupReturnNo,
    onLookupRefWithdrawal,
    onLookupCustomer,
}) => {
    const patch = (partial: Partial<FormType>) => setForm({ ...form, ...partial });

    const totalWithdraw = items.reduce((sum, i) => sum + Number(i.withdrawQty || 0), 0);
    const totalReturn = items.reduce((sum, i) => sum + Number(i.returnQty || 0), 0);

    if (activeTab === 'header') {
        return (
            <div className="relative z-10 pt-4">
                <FormSection title="ข้อมูลใบรับคืน" cols={3}>
                    <FormField label="สาขาที่รับคืน" required>
                        <LookupField
                            value={form.branchName || form.branchCode}
                            placeholder="เลือกสาขา..."
                            onClick={onLookupBranch}
                        />
                    </FormField>

                    <FormField label="วันที่รับคืน" required>
                        <DocDatePicker
                            value={form.returnDate}
                            onChange={val => patch({ returnDate: val ?? form.returnDate })}
                        />
                    </FormField>

                    <FormField label="เลขที่ใบรับคืน">
                        <LookupField
                            readOnly={false}
                            value={form.returnNo}
                            placeholder="ระบุเลขที่ใบรับคืน..."
                            onChange={e => patch({ returnNo: e.target.value })}
                            onClick={onLookupReturnNo}
                        />
                    </FormField>

                    <FormField label="พนักงานรับคืน" required>
                        <LookupField
                            value={form.employeeName || form.employeeCode}
                            placeholder="เลือกพนักงาน..."
                            onClick={onLookupEmployee}
                        />
                    </FormField>

                    <FormField label="อ้างถึงใบเบิก">
                        <LookupField
                            readOnly={false}
                            value={form.refWithdrawalNo}
                            placeholder="ระบุเลขที่ใบเบิกอ้างอิง..."
                            onChange={e => patch({ refWithdrawalNo: e.target.value })}
                            onClick={onLookupRefWithdrawal}
                        />
                    </FormField>

                    <FormField label="เลขที่สัญญา">
                        <InputField
                            value={form.contractNo}
                            onChange={e => patch({ contractNo: e.target.value })}
                            placeholder="ระบุเลขที่สัญญา..."
                        />
                    </FormField>

                    <FormField label="วันที่ขาย">
                        <DatePicker
                            value={form.saleDate}
                            onChange={val => patch({ saleDate: val ?? '' })}
                        />
                    </FormField>

                    <FormField label="รหัสลูกค้า">
                        <LookupField
                            readOnly={false}
                            value={form.customerCode}
                            placeholder="ระบุรหัสลูกค้า..."
                            onChange={e => patch({ customerCode: e.target.value })}
                            onClick={onLookupCustomer}
                        />
                    </FormField>

                    <FormField label="ชื่อลูกค้า">
                        <InputField
                            readOnly
                            value={form.customerName}
                            placeholder="ชื่อลูกค้าจะปรากฏที่นี่..."
                        />
                    </FormField>

                    <div className="md:col-span-3">
                        <FormField label="สาเหตุที่รับคืน">
                            <textarea
                                value={form.returnReason || ''}
                                onChange={e => patch({ returnReason: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none resize-none"
                                rows={3}
                                placeholder="ระบุสาเหตุที่รับคืนสินค้า..."
                            />
                        </FormField>
                    </div>
                </FormSection>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {items.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5">
                    <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-8">
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                จำนวนเบิกรวม
                            </span>
                            <span className="text-xl font-black text-slate-800">
                                {totalWithdraw.toLocaleString()} ชิ้น
                            </span>
                        </div>
                        <div className="w-px h-10 bg-slate-200 hidden lg:block" />
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                จำนวนคืนรวม
                            </span>
                            <span className="text-2xl font-black text-primary-600">
                                {totalReturn.toLocaleString()} ชิ้น
                            </span>
                        </div>
                    </div>
                </div>
            )}

            <DashboardMainTable
                title="รายการสินค้าที่รับคืน"
                subtitle={`จำนวนทั้งหมด ${items.length} รายการ`}
                icon={TbLayoutGrid}
                isWhiteHeader={true}
                data={items}
                emptyMessage="ยังไม่มีรายการสินค้า กรุณาเพิ่มรายการเพื่อดำเนินการต่อ"
                headerActions={
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onDeleteItem}
                            disabled={!selectedItemId}
                            className="px-5 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            <TbTrash size={16} /> ลบรายการ
                        </button>
                        <button
                            type="button"
                            onClick={onAddItem}
                            className="px-5 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-50 transition-all flex items-center gap-2 shadow-sm"
                        >
                            <TbPlus size={16} /> เพิ่มรายการ
                        </button>
                    </div>
                }
                columns={[
                    {
                        header: 'ลำดับ',
                        render: (_item, index) => (
                            <span className="text-slate-400 font-bold">{index + 1}</span>
                        ),
                        width: '60px',
                        align: 'center',
                    },
                    {
                        header: 'รหัสอุปกรณ์',
                        render: (item: WithdrawalReturnItem) => (
                            <InputField
                                value={item.equipmentCode}
                                onChange={e =>
                                    onChangeItem(item.id, { equipmentCode: e.target.value })
                                }
                                onFocus={() => onSelectItem(item.id)}
                                placeholder="รหัส..."
                                className="font-bold text-primary-600"
                            />
                        ),
                        width: '130px',
                    },
                    {
                        header: 'ชื่ออุปกรณ์',
                        render: (item: WithdrawalReturnItem) => (
                            <InputField
                                value={item.equipmentName}
                                onChange={e =>
                                    onChangeItem(item.id, { equipmentName: e.target.value })
                                }
                                placeholder="ชื่ออุปกรณ์..."
                            />
                        ),
                    },
                    {
                        header: 'แถม (Y/N)',
                        render: (item: WithdrawalReturnItem) => (
                            <select
                                value={item.isGiveaway}
                                onChange={e =>
                                    onChangeItem(item.id, {
                                        isGiveaway: e.target.value as 'Y' | 'N',
                                    })
                                }
                                aria-label={`แถม ${item.equipmentCode}`}
                                className="px-2 py-1 border border-slate-200 rounded-lg text-xs font-bold bg-slate-50 focus:bg-white focus:border-primary-500 outline-none"
                            >
                                <option value="Y">Y</option>
                                <option value="N">N</option>
                            </select>
                        ),
                        align: 'center',
                        width: '100px',
                    },
                    {
                        header: 'จำนวนเบิก',
                        render: (item: WithdrawalReturnItem) => (
                            <InputField
                                type="number"
                                value={item.withdrawQty}
                                onChange={e =>
                                    onChangeItem(item.id, {
                                        withdrawQty: Number(e.target.value) || 0,
                                    })
                                }
                                aria-label={`จำนวนเบิก ${item.equipmentCode}`}
                                className="text-right w-24 ml-auto"
                            />
                        ),
                        align: 'right',
                        width: '110px',
                    },
                    {
                        header: 'จำนวนคืน',
                        render: (item: WithdrawalReturnItem) => (
                            <InputField
                                type="number"
                                value={item.returnQty}
                                onChange={e =>
                                    onChangeItem(item.id, {
                                        returnQty: Number(e.target.value) || 0,
                                    })
                                }
                                aria-label={`จำนวนคืน ${item.equipmentCode}`}
                                className="text-right w-24 ml-auto"
                            />
                        ),
                        align: 'right',
                        width: '110px',
                    },
                ]}
            />
        </div>
    );
};

export default WithdrawalReturnForm;

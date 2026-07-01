import React from 'react';
import { TbLayoutGrid, TbTrash, TbGift } from 'react-icons/tb';
import { DashboardMainTable } from '@/features/premiums/components';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import type { EquipmentGiftWithdrawalForm, EquipmentGiftWithdrawalItem } from '@/regionAPI/pr/pageHooks/product_equipment-gift-withdrawal/constants';

interface EquipmentGiftWithdrawalFormProps {
    form: EquipmentGiftWithdrawalForm;
    setForm: (form: EquipmentGiftWithdrawalForm) => void;
    activeTab: 'header' | 'items';
    items: EquipmentGiftWithdrawalItem[];
    selectedItemId: number | null;
    onSelectItem: (id: number) => void;
    onChangeItem: (id: number, patch: Partial<EquipmentGiftWithdrawalItem>) => void;
    onDeleteItem: () => void;
    onLoadGiveaways: () => void;
    onLookupChassis: () => void;
    onLookupBranch: () => void;
}

const EquipmentGiftWithdrawalFormComponent: React.FC<EquipmentGiftWithdrawalFormProps> = ({
    form,
    setForm,
    activeTab,
    items,
    selectedItemId,
    onSelectItem,
    onChangeItem,
    onDeleteItem,
    onLoadGiveaways,
    onLookupChassis,
    onLookupBranch,
}) => {
    const patch = (partial: Partial<EquipmentGiftWithdrawalForm>) =>
        setForm({ ...form, ...partial });

    const totalWithdraw = items.reduce((sum, i) => sum + Number(i.withdrawQty || 0), 0);
    const totalValue = items.reduce(
        (sum, i) => sum + Number(i.withdrawQty || 0) * Number(i.sellPrice || 0),
        0,
    );

    if (activeTab === 'header') {
        return (
            <div className="relative z-10 pt-4">
                <FormSection title="ข้อมูลเอกสารเบิก" cols={3}>
                    <FormField label="เลขตัวถัง" required>
                        <LookupField
                            value={form.chassisNo}
                            placeholder="เลือกเลขตัวถัง..."
                            onClick={onLookupChassis}
                        />
                    </FormField>

                    <FormField label="เลขที่สัญญา">
                        <InputField
                            value={form.contractNo}
                            onChange={e => patch({ contractNo: e.target.value })}
                            placeholder="ระบุเลขที่สัญญา..."
                        />
                    </FormField>

                    <FormField label="รหัสสาขาที่เบิกของแถม" required>
                        <LookupField
                            value={form.branchName || form.branchCode}
                            placeholder="เลือกสาขา..."
                            onClick={onLookupBranch}
                        />
                    </FormField>

                    <FormField label="วันที่" required>
                        <DatePicker
                            value={form.docDate}
                            onChange={val => patch({ docDate: val ?? form.docDate })}
                        />
                    </FormField>

                    <FormField label="เลขที่เอกสาร">
                        <InputField
                            readOnly
                            value={form.docNo}
                            placeholder="เลขที่เอกสาร..."
                        />
                    </FormField>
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
                                มูลค่ารวม
                            </span>
                            <span className="text-2xl font-black text-primary-600">
                                ฿{totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            <DashboardMainTable
                title="อุปกรณ์ + ของแถม"
                subtitle={`จำนวนทั้งหมด ${items.length} รายการ`}
                icon={TbLayoutGrid}
                isWhiteHeader={true}
                data={items}
                emptyMessage="ยังไม่มีรายการ — กด Load ของแถม เพื่อดึงรายการจากสัญญา"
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
                            onClick={onLoadGiveaways}
                            className="px-5 py-2.5 bg-primary-500 text-white rounded-xl text-xs font-bold hover:bg-primary-600 transition-all flex items-center gap-2 shadow-sm"
                        >
                            <TbGift size={16} /> Load ของแถม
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
                        render: (item: EquipmentGiftWithdrawalItem) => (
                            <button
                                type="button"
                                onClick={() => onSelectItem(item.id)}
                                className={`font-bold text-left hover:underline ${
                                    selectedItemId === item.id ? 'text-primary-700' : 'text-primary-600'
                                }`}
                            >
                                {item.equipmentCode}
                            </button>
                        ),
                        width: '130px',
                    },
                    {
                        header: 'ชื่ออุปกรณ์',
                        key: 'equipmentName',
                    },
                    {
                        header: 'แถม (Y/N)',
                        render: (item: EquipmentGiftWithdrawalItem) => (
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
                        header: 'จำนวนสั่ง',
                        render: (item: EquipmentGiftWithdrawalItem) => (
                            <InputField
                                type="number"
                                value={item.orderQty}
                                onChange={e =>
                                    onChangeItem(item.id, { orderQty: Number(e.target.value) || 0 })
                                }
                                aria-label={`จำนวนสั่ง ${item.equipmentCode}`}
                                className="text-right w-24 ml-auto"
                            />
                        ),
                        align: 'right',
                        width: '110px',
                    },
                    {
                        header: 'จำนวนเบิก',
                        render: (item: EquipmentGiftWithdrawalItem) => (
                            <InputField
                                type="number"
                                value={item.withdrawQty}
                                onChange={e =>
                                    onChangeItem(item.id, { withdrawQty: Number(e.target.value) || 0 })
                                }
                                aria-label={`จำนวนเบิก ${item.equipmentCode}`}
                                className="text-right w-24 ml-auto"
                            />
                        ),
                        align: 'right',
                        width: '110px',
                    },
                    {
                        header: 'ราคาขาย/หน่วย',
                        render: (item: EquipmentGiftWithdrawalItem) => (
                            <InputField
                                type="number"
                                value={item.sellPrice}
                                onChange={e =>
                                    onChangeItem(item.id, { sellPrice: Number(e.target.value) || 0 })
                                }
                                aria-label={`ราคาขาย ${item.equipmentCode}`}
                                className="text-right w-28 ml-auto"
                            />
                        ),
                        align: 'right',
                        width: '120px',
                    },
                    {
                        header: 'ยอดคงเหลือ',
                        render: (item: EquipmentGiftWithdrawalItem) => (
                            <span className="font-medium text-slate-500 text-right block">
                                {Number(item.remainingBalance ?? 0).toLocaleString()}
                            </span>
                        ),
                        align: 'right',
                        width: '110px',
                    },
                ]}
            />
        </div>
    );
};

export default EquipmentGiftWithdrawalFormComponent;

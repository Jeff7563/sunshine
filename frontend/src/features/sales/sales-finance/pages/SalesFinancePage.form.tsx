import DatePicker from "@/components/forms/DatePicker";
import { useMemo, useState } from 'react';
import { FaFloppyDisk, FaPlus, FaInfo, FaX } from 'react-icons/fa6';
import { PageHeader, LookupField, LookupModal, InputField, Button, FormField as Field } from '@/components';
import { emptyAccessory } from './SalesFinancePage.mock';
import type { SalesFinanceFormData, SalesFinanceItem, SalesFinanceAccessoryItem } from '../types';
import type { BranchItem } from '../../../parameters/setup-organization/branch/types';

interface SalesFinanceFormProps {
    formData: SalesFinanceFormData;
    setField: <K extends keyof SalesFinanceFormData>(key: K, value: SalesFinanceFormData[K]) => void;
    activeTab: 'customer' | 'accessories' | 'pricing' | 'activities' | 'payment';
    setActiveTab: (value: SalesFinanceFormProps['activeTab']) => void;
    onSave: () => void;
    onExit: () => void;
    onNew: () => void;
    resetForm: () => void;
    editingId: number | null;
    items: SalesFinanceItem[];
    activeBranches: BranchItem[];
}

export const SalesFinanceForm = ({
    formData,
    setField,
    activeTab,
    setActiveTab,
    onSave,
    onExit,
    onNew,
    resetForm,
    editingId,
    items,
    activeBranches,
}: SalesFinanceFormProps) => {
    const [newAccessory, setNewAccessory] = useState<Omit<SalesFinanceAccessoryItem, 'id'>>(emptyAccessory);
    const [branchModalOpen, setBranchModalOpen] = useState(false);
    const [bookingModalOpen, setBookingModalOpen] = useState(false);
    const [financeModalOpen, setFinanceModalOpen] = useState(false);
    const [vehicleModalOpen, setVehicleModalOpen] = useState(false);
    const [insuranceModalOpen, setInsuranceModalOpen] = useState(false);
    const [partnerModalOpen, setPartnerModalOpen] = useState(false);
    const [bankModalOpen, setBankModalOpen] = useState(false);
    const [distributorModalOpen, setDistributorModalOpen] = useState(false);
    const [userModalOpen, setUserModalOpen] = useState(false);
    const [financeTermModalOpen, setFinanceTermModalOpen] = useState(false);
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [otherWorkModalOpen, setOtherWorkModalOpen] = useState(false);

    const selectedBranch = useMemo(
        () => activeBranches.find((branch) => branch.branch_id === formData.branch_id) ?? null,
        [activeBranches, formData.branch_id],
    );

    const bookingLookupData = useMemo(
        () => items.filter((item) => item.bookingNo).map((item) => ({ id: item.id, bookingNo: item.bookingNo })),
        [items],
    );
    const financeLookupData = useMemo(
        () => items.filter((item) => item.financeName).map((item) => ({ id: item.id, financeName: item.financeName ?? '' })),
        [items],
    );
    const vehicleLookupData = useMemo(
        () => items.filter((item) => item.vehicleName).map((item) => ({ id: item.id, vehicleName: item.vehicleName ?? '' })),
        [items],
    );
    const insuranceLookupData = useMemo(
        () => items.filter((item) => item.insuranceProvider).map((item) => ({ id: item.id, insuranceProvider: item.insuranceProvider ?? '' })),
        [items],
    );
    const partnerLookupData = useMemo(
        () => items.filter((item) => item.partner).map((item) => ({ id: item.id, partner: item.partner ?? '' })),
        [items],
    );
    const bankLookupData = useMemo(
        () => items.filter((item) => item.bankName).map((item) => ({ id: item.id, bankName: item.bankName ?? '' })),
        [items],
    );
    const distributorLookupData = useMemo(
        () => items.filter((item) => item.distributorName).map((item) => ({ id: item.id, distributorName: item.distributorName ?? '' })),
        [items],
    );
    const userLookupData = useMemo(
        () => items.filter((item) => item.salesUserName).map((item) => ({ id: item.id, salesUserName: item.salesUserName ?? '' })),
        [items],
    );
    const financeTermLookupData = useMemo(
        () => items.filter((item) => item.financeTermName).map((item) => ({ id: item.id, financeTermName: item.financeTermName ?? '' })),
        [items],
    );

    const addAccessory = () => {
        if (!newAccessory.code || !newAccessory.name) {
            return;
        }

        const accessories = [...(formData.accessories ?? [])];
        accessories.push({ ...newAccessory, id: Date.now() });
        setField('accessories', accessories);
        setNewAccessory(emptyAccessory);
    };

    const removeAccessory = (index: number) => {
        const accessories = [...(formData.accessories ?? [])];
        accessories.splice(index, 1);
        setField('accessories', accessories);
    };

    const totalAccessoriesPrice = useMemo(
        () => (formData.accessories ?? []).reduce((sum, item) => sum + (item.unit_price * item.quantity - item.discount), 0),
        [formData.accessories],
    );

    const paymentItems = formData.paymentItems ?? [];
    const totalPaymentAmount = paymentItems.reduce((sum, item) => sum + (item.amount ?? 0), 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <PageHeader
                    title={editingId ? 'แก้ไขบันทึกการขายไฟแนนซ์' : 'การบันทึกการขายไฟแนนซ์ใหม่'}
                />
                <div className="flex flex-wrap items-center gap-3">
                    <Button variant="secondary" onClick={onNew} className="min-w-[170px]">
                        เริ่มรายการใหม่
                    </Button>
                    <Button variant="outline" onClick={onExit} className="min-w-[170px]">
                        ย้อนกลับไปหน้ารายการ
                    </Button>
                    <Button onClick={onSave} className="min-w-[170px] flex items-center gap-2">
                        <FaFloppyDisk /> บันทึกข้อมูล
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <Field label="เลขที่สัญญา / Reference Document No.">
                            <DatePicker
                                placeholder="ระบุเลขที่สัญญา"
                                value={formData.referenceDocumentNo ?? ''}
                                onChange={(val) => setField('referenceDocumentNo', val)}
                            />
                        </Field>
                        <Field label="ชื่อ-สกุลลูกค้า">
                            <InputField
                                placeholder="ระบุชื่อลูกค้า"
                                value={formData.customerName ?? ''}
                                onChange={(e) => setField('customerName', e.target.value)}
                            />
                        </Field>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <LookupField
                            label="สาขา"
                            value={selectedBranch?.branch_name ?? ''}
                            onClick={() => setBranchModalOpen(true)}
                            placeholder="เลือกสาขา"
                        />
                        <LookupField
                            label="Booking"
                            value={formData.bookingNo ?? ''}
                            onClick={() => setBookingModalOpen(true)}
                            placeholder="เลือก Booking"
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_auto] gap-4 items-end">
                        <LookupField
                            label="ไฟแนนซ์"
                            value={formData.financeName ?? ''}
                            onClick={() => setFinanceModalOpen(true)}
                            placeholder="เลือกบริษัทไฟแนนซ์"
                        />
                        <LookupField
                            label="รถจักรยานยนต์"
                            value={formData.vehicleName ?? ''}
                            onClick={() => setVehicleModalOpen(true)}
                            placeholder="เลือกสินค้า"
                        />
                        <div className="pb-1">
                            <Button
                                type="button"
                                variant="secondary"
                                className="bg-orangeUKH text-white flex items-center gap-2 h-10 px-4"
                                onClick={() => setDetailModalOpen(true)}
                            >
                                <FaInfo className="w-4 h-4" />
                                รายละเอียด
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <nav className="grid grid-cols-2 xl:grid-cols-5 gap-3">
                            {['customer', 'accessories', 'pricing', 'activities', 'payment'].map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setActiveTab(tab as SalesFinanceFormProps['activeTab'])}
                                    className={`rounded-2xl border transition-all px-4 py-3 text-sm font-semibold ${activeTab === tab ? 'bg-accent-600 text-white border-accent-600' : 'bg-white text-gray-500 border-gray-200 hover:border-accent-100'}`}
                                >
                                    {tab === 'customer' && 'ข้อมูลลูกค้า'}
                                    {tab === 'accessories' && 'อุปกรณ์เสริม'}
                                    {tab === 'pricing' && 'รายละเอียดราคา'}
                                    {tab === 'activities' && 'กิจกรรม'}
                                    {tab === 'payment' && 'การชำระเงิน'}
                                </button>
                            ))}
                        </nav>

                        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                            {activeTab === 'customer' && (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                        <Field label="เลขที่สัญญาใช้สำหรับอ้างอิง">
                                            <InputField
                                                value={formData.saleDocumentNo ?? ''}
                                                onChange={(e) => setField('saleDocumentNo', e.target.value)}
                                                placeholder="กรอกเลขที่เอกสาร"
                                            />
                                        </Field>
                                        <Field label="วันที่ทำสัญญา">
                                            <InputField

                                                value={formData.contractDate ?? ''}
                                                onChange={(e) => setField('contractDate', e.target.value)}
                                            />
                                        </Field>
                                        <Field label="วันที่ส่งมอบรถ">
                                            <DatePicker

                                                value={formData.deliveryDate ?? ''}
                                                onChange={(val) => setField('deliveryDate', val)}
                                            />
                                        </Field>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'accessories' && (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 xl:grid-cols-[1fr_240px] gap-4">
                                        <Field label="อุปกรณ์เสริม">
                                            <InputField
                                                placeholder="ระบุชื่ออุปกรณ์"
                                                value={newAccessory.name ?? ''}
                                                onChange={(e) => setNewAccessory({ ...newAccessory, name: e.target.value })}
                                            />
                                        </Field>
                                        <Field label="รหัสสินค้า">
                                            <InputField
                                                placeholder="ระบุรหัสสินค้า"
                                                value={newAccessory.code ?? ''}
                                                onChange={(e) => setNewAccessory({ ...newAccessory, code: e.target.value })}
                                            />
                                        </Field>
                                    </div>

                                    <div className="grid grid-cols-2 xl:grid-cols-[120px_120px_1fr] gap-4">
                                        <InputField
                                            type="text"
                                            label="จำนวน"
                                            value={String(newAccessory.quantity ?? 1)}
                                            onChange={(e) => setNewAccessory({ ...newAccessory, quantity: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })}
                                        />
                                        <InputField
                                            type="text"
                                            label="ราคา"
                                            value={String(newAccessory.unit_price ?? 0)}
                                            onChange={(e) => setNewAccessory({ ...newAccessory, unit_price: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })}
                                        />
                                        <Button onClick={addAccessory} className="min-w-[160px]">
                                            <FaPlus /> เพิ่มอุปกรณ์
                                        </Button>
                                    </div>

                                    <div className="overflow-hidden rounded-3xl border border-gray-200">
                                        <table className="w-full text-sm">
                                            <thead className="bg-gray-50 border-b border-gray-200">
                                                <tr>
                                                    {['สินค้า', 'รหัส', 'จำนวน', 'ราคา/หน่วย', 'ส่วนลด', ''].map((header) => (
                                                        <th key={header} className="px-4 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wide">
                                                            {header}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 bg-white">
                                                {(formData.accessories ?? []).map((item, index) => (
                                                    <tr key={item.id} className="hover:bg-gray-50">
                                                        <td className="px-4 py-3 text-sm text-gray-700">{item.name}</td>
                                                        <td className="px-4 py-3 text-sm text-gray-700">{item.code}</td>
                                                        <td className="px-4 py-3 text-sm text-gray-700">{item.quantity}</td>
                                                        <td className="px-4 py-3 text-sm text-gray-700">฿{item.unit_price.toLocaleString()}</td>
                                                        <td className="px-4 py-3 text-sm text-gray-700">฿{(item.unit_price * item.quantity - item.discount).toLocaleString()}</td>
                                                        <td className="px-4 py-3 text-right">
                                                            <button type="button" onClick={() => removeAccessory(index)} className="text-red-500 hover:text-red-600 text-sm font-semibold">
                                                                ลบ
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-gray-700">
                                        รวมมูลค่าอุปกรณ์เสริม: ฿{totalAccessoriesPrice.toLocaleString()}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'pricing' && (
                                <div className="grid gap-4">
                                    <Field label="ราคารถสุทธิ">
                                        <InputField
                                            type="text"
                                            value={String(formData.netVehiclePrice ?? 0)}
                                            onChange={(e) => setField('netVehiclePrice', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                                        />
                                    </Field>
                                    <Field label="ยอดคงเหลือหลังชำระดาวน์">
                                        <InputField
                                            type="text"
                                            value={String(formData.balance ?? 0)}
                                            onChange={(e) => setField('balance', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                                        />
                                    </Field>
                                    <Field label="รูปแบบการป้อนจำนวนเงิน">
                                        <div className="flex items-center gap-6 h-[42px]">
                                            {(['include', 'exclude'] as const).map((value) => (
                                                <label key={value} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="vatType"
                                                        value={value}
                                                        checked={formData.vatType === value}
                                                        onChange={() => setField('vatType', value)}
                                                        className="accent-gray-800"
                                                    />
                                                    {value === 'include' ? 'รวม VAT' : 'แยก VAT'}
                                                </label>
                                            ))}
                                        </div>
                                    </Field>
                                </div>
                            )}

                            {activeTab === 'activities' && (
                                <div className="grid gap-4">
                                    <LookupField
                                        label="ประกัน"
                                        value={formData.insuranceProvider ?? ''}
                                        placeholder="เลือกชื่อผู้ให้บริการ"
                                        onClick={() => setInsuranceModalOpen(true)}
                                    />
                                    <LookupField
                                        label="Partner"
                                        value={formData.partner ?? ''}
                                        placeholder="เลือก Partner"
                                        onClick={() => setPartnerModalOpen(true)}
                                    />
                                    <LookupField
                                        label="Bank"
                                        value={formData.bankName ?? ''}
                                        placeholder="เลือก Bank"
                                        onClick={() => setBankModalOpen(true)}
                                    />
                                </div>
                            )}

                            {activeTab === 'payment' && (
                                <div className="space-y-4">
                                    <Field label="เงื่อนไขการชำระเงิน">
                                        <InputField
                                            placeholder="ระบุวิธีการชำระเงิน"
                                            value={formData.paymentMethod ?? ''}
                                            onChange={(e) => setField('paymentMethod', e.target.value)}
                                        />
                                    </Field>
                                    <div className="overflow-hidden rounded-3xl border border-gray-200">
                                        <table className="w-full text-sm">
                                            <thead className="bg-gray-50 border-b border-gray-200">
                                                <tr>
                                                    {['ชำระค่า', 'รายการชำระ', 'มีภาษี', 'จำนวนเงิน', 'ส่วนลด', ''].map((header) => (
                                                        <th key={header} className="px-4 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wide">
                                                            {header}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 bg-white">
                                                {paymentItems.map((row, idx) => (
                                                    <tr key={row.id} className="hover:bg-gray-50">
                                                        <td className="px-4 py-3">
                                                            <InputField
                                                                value={row.paidBy ?? ''}
                                                                onChange={(e) => setField('paymentItems', paymentItems.map((item, i) =>
                                                                    i === idx ? { ...item, paidBy: e.target.value } : item
                                                                ))}
                                                            />
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <InputField
                                                                value={row.label ?? ''}
                                                                onChange={(e) => setField('paymentItems', paymentItems.map((item, i) =>
                                                                    i === idx ? { ...item, label: e.target.value } : item
                                                                ))}
                                                            />
                                                        </td>
                                                        <td className="px-4 py-3 text-center">
                                                            <input
                                                                type="checkbox"
                                                                checked={row.hasTax ?? false}
                                                                className="w-4 h-4 accent-gray-800"
                                                                onChange={(e) => setField('paymentItems', paymentItems.map((item, i) =>
                                                                    i === idx ? { ...item, hasTax: e.target.checked } : item
                                                                ))}
                                                            />
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <InputField
                                                                type="text"
                                                                value={String(row.amount ?? 0)}
                                                                onChange={(e) => setField('paymentItems', paymentItems.map((item, i) =>
                                                                    i === idx ? { ...item, amount: Number(String(e.target.value).replace(/[^0-9.]/g, '')) } : item
                                                                ))}
                                                            />
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <InputField
                                                                type="text"
                                                                value={String(row.discount ?? 0)}
                                                                onChange={(e) => setField('paymentItems', paymentItems.map((item, i) =>
                                                                    i === idx ? { ...item, discount: Number(String(e.target.value).replace(/[^0-9.]/g, '')) } : item
                                                                ))}
                                                            />
                                                        </td>
                                                        <td className="px-4 py-3 text-right">
                                                            <button
                                                                type="button"
                                                                onClick={() => setField('paymentItems', paymentItems.filter((_, i) => i !== idx))}
                                                                className="text-red-500 hover:text-red-600 text-sm font-semibold"
                                                            >
                                                                ลบ
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-gray-700">
                                        จำนวนเงินรวม: ฿{totalPaymentAmount.toLocaleString()}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Summary & notes moved below to keep form full-width */}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">สรุปรายการ</h3>
                    <div className="space-y-3 text-sm text-gray-600">
                        <div className="flex justify-between gap-3">
                            <span>อุปกรณ์เสริม</span>
                            <span>฿{totalAccessoriesPrice.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between gap-3">
                            <span>คงค้าง</span>
                            <span>฿{formData.balance?.toLocaleString() ?? '0'}</span>
                        </div>
                        <div className="flex justify-between gap-3 font-semibold text-gray-900">
                            <span>รวมทั้งสิ้น</span>
                            <span>฿{((formData.balance ?? 0) + totalAccessoriesPrice).toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900">บันทึกการทำงาน</h3>
                    <Field label="หมายเหตุเพิ่มเติม">
                        <InputField
                            placeholder="รายละเอียดเพิ่มเติม"
                            value={formData.remark ?? ''}
                            onChange={(e) => setField('remark', e.target.value)}
                        />
                    </Field>
                    <div className="mt-4">
                        <Button
                            type="button"
                            variant="primary"
                            className="w-full py-3 text-base shadow-sm hover:opacity-90 active:scale-95 transition-all"
                            onClick={() => setOtherWorkModalOpen(true)}
                        >
                            งานนอก + ของแถมอื่น ๆ
                        </Button>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3">
                <Button variant="secondary" onClick={resetForm}>
                    ล้างข้อมูล
                </Button>
                <Button onClick={onSave} className="flex items-center gap-2">
                    <FaFloppyDisk /> บันทึกข้อมูล
                </Button>
            </div>

            <LookupModal
                open={branchModalOpen}
                title="เลือกสาขา"
                columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]}
                data={activeBranches.map((branch) => ({ id: branch.branch_id, branch_name: branch.branch_name }))}
                onClose={() => setBranchModalOpen(false)}
                onSelect={(row) => {
                    setField('branch_id', Number(row.id ?? 0));
                    setBranchModalOpen(false);
                }}
            />

            <LookupModal
                open={bookingModalOpen}
                title="เลือก Booking"
                columns={[{ key: 'bookingNo', label: 'เลขที่ใบจอง' }]}
                data={bookingLookupData}
                onClose={() => setBookingModalOpen(false)}
                onSelect={(row) => {
                    setField('bookingNo', String(row.bookingNo ?? ''));
                    setBookingModalOpen(false);
                }}
            />

            <LookupModal
                open={financeModalOpen}
                title="เลือกบริษัทไฟแนนซ์"
                columns={[{ key: 'financeName', label: 'ชื่อไฟแนนซ์' }]}
                data={financeLookupData}
                onClose={() => setFinanceModalOpen(false)}
                onSelect={(row) => {
                    setField('financeName', String(row.financeName ?? ''));
                    setFinanceModalOpen(false);
                }}
            />

            <LookupModal
                open={vehicleModalOpen}
                title="เลือกรถจักรยานยนต์"
                columns={[{ key: 'vehicleName', label: 'ชื่อรถจักรยานยนต์' }]}
                data={vehicleLookupData}
                onClose={() => setVehicleModalOpen(false)}
                onSelect={(row) => {
                    const id = Number(row.id ?? 0);
                    const selected = items.find((it) => it.id === id) as Partial<SalesFinanceItem> | undefined;
                    if (selected) {
                        setField('vehicleName', String(selected.vehicleName ?? ''));
                        setField('chassisNo', String(selected.chassisNo ?? selected.chassis_no ?? ''));
                        setField('engineNo', String(selected.engineNo ?? selected.engine_no ?? ''));
                        setField('brand', String(selected.brand ?? selected.vehicle?.brand_name ?? ''));
                        setField('model', String(selected.model ?? selected.model_name ?? selected.variant ?? ''));
                        setField('engine_size', String(selected.engine_size ?? selected.size ?? selected.displacement ?? ''));
                        setField('vehiclePrice', Number(selected.vehiclePrice ?? selected.sale_price_vat ?? selected.netVehiclePrice ?? 0));
                        setField('keyNo', String(selected.keyNo ?? selected.key_no ?? ''));
                        setField('status', String(selected.status ?? ''));
                    } else {
                        setField('vehicleName', String(row.vehicleName ?? ''));
                    }
                    setVehicleModalOpen(false);
                }}
            />

            <LookupModal
                open={insuranceModalOpen}
                title="เลือกผู้ให้บริการประกัน"
                columns={[{ key: 'insuranceProvider', label: 'ผู้ให้บริการ' }]}
                data={insuranceLookupData}
                onClose={() => setInsuranceModalOpen(false)}
                onSelect={(row) => {
                    setField('insuranceProvider', String(row.insuranceProvider ?? ''));
                    setInsuranceModalOpen(false);
                }}
            />

            <LookupModal
                open={partnerModalOpen}
                title="เลือก Partner"
                columns={[{ key: 'partner', label: 'Partner' }]}
                data={partnerLookupData}
                onClose={() => setPartnerModalOpen(false)}
                onSelect={(row) => {
                    setField('partner', String(row.partner ?? ''));
                    setPartnerModalOpen(false);
                }}
            />

            <LookupModal
                open={bankModalOpen}
                title="เลือก Bank"
                columns={[{ key: 'bankName', label: 'ชื่อธนาคาร' }]}
                data={bankLookupData}
                onClose={() => setBankModalOpen(false)}
                onSelect={(row) => {
                    setField('bankName', String(row.bankName ?? ''));
                    setBankModalOpen(false);
                }}
            />

            <LookupModal
                open={distributorModalOpen}
                title="เลือกผู้จัดจำหน่าย"
                columns={[{ key: 'distributorName', label: 'ผู้จัดจำหน่าย' }]}
                data={distributorLookupData}
                onClose={() => setDistributorModalOpen(false)}
                onSelect={(row) => {
                    setField('distributorName', String(row.distributorName ?? ''));
                    setDistributorModalOpen(false);
                }}
            />

            <LookupModal
                open={userModalOpen}
                title="เลือกพนักงานขาย"
                columns={[{ key: 'salesUserName', label: 'พนักงานขาย' }]}
                data={userLookupData}
                onClose={() => setUserModalOpen(false)}
                onSelect={(row) => {
                    setField('salesUserName', String(row.salesUserName ?? ''));
                    setUserModalOpen(false);
                }}
            />

            <LookupModal
                open={financeTermModalOpen}
                title="เลือกเงื่อนไขไฟแนนซ์"
                columns={[{ key: 'financeTermName', label: 'เงื่อนไขไฟแนนซ์' }]}
                data={financeTermLookupData}
                onClose={() => setFinanceTermModalOpen(false)}
                onSelect={(row) => {
                    setField('financeTermName', String(row.financeTermName ?? ''));
                    setFinanceTermModalOpen(false);
                }}
            />

            {detailModalOpen && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-[60]">
                    <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-800">รายละเอียดทรัพย์สิน</h2>
                            <button type="button" onClick={() => setDetailModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <FaX className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-sm">
                                <div className="flex flex-col"><span className="text-gray-500 font-medium">เลขตัวถัง</span><span className="text-gray-900">{formData.chassisNo ?? '—'}</span></div>
                                <div className="flex flex-col"><span className="text-gray-500 font-medium">ยี่ห้อ</span><span className="text-gray-900">{formData.brand ?? formData.vehicle?.brand_name ?? '—'}</span></div>
                                <div className="flex flex-col"><span className="text-gray-500 font-medium">แบบ</span><span className="text-gray-900">{formData.model ?? formData.variant ?? '—'}</span></div>
                                <div className="flex flex-col"><span className="text-gray-500 font-medium">ขนาด[ซีซี)</span><span className="text-gray-900">{formData.size ?? formData.engine_size ?? formData.displacement ?? '—'}</span></div>
                                <div className="flex flex-col"><span className="text-gray-500 font-medium">เลขอ้างลิง</span><span className="text-gray-900">{formData.referenceDocumentNo ?? formData.saleDocumentNo ?? '—'}</span></div>
                                <div className="flex flex-col"><span className="text-gray-500 font-medium">สาขา</span><span className="text-gray-900">{selectedBranch?.branch_name ?? formData.branchName ?? '—'}</span></div>
                                <div className="flex flex-col"><span className="text-gray-500 font-medium">เลขเครื่องยนต์</span><span className="text-gray-900">{formData.engineNo ?? '—'}</span></div>
                                <div className="flex flex-col"><span className="text-gray-500 font-medium">รุ่น</span><span className="text-gray-900">{formData.variant ?? formData.model ?? '—'}</span></div>
                                <div className="flex flex-col"><span className="text-gray-500 font-medium">สถานะ(N,O)</span><span className="text-gray-900">{formData.vehicle_status ?? formData.vehicleStatus ?? formData.status ?? '—'}</span></div>
                                <div className="flex flex-col"><span className="text-gray-500 font-medium">เลขกุญแจ</span><span className="text-gray-900">{formData.keyNo ?? formData.key_no ?? '—'}</span></div>
                                <div className="col-span-2 flex flex-col"><span className="text-gray-500 font-medium">ราคาขาย</span><span className="text-gray-900">{(formData.vehiclePrice ?? formData.sale_price_vat ?? formData.netVehiclePrice ?? formData.vehicle_price) ? `฿${Number(formData.vehiclePrice ?? formData.sale_price_vat ?? formData.netVehiclePrice ?? formData.vehicle_price).toLocaleString()}` : '—'}</span></div>
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end">
                            <Button variant="secondary" onClick={() => setDetailModalOpen(false)}>
                                ปิด
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {otherWorkModalOpen && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-[60]">
                    <div className="bg-white rounded-2xl shadow-xl max-w-[90vw] w-full max-h-[90vh] overflow-y-auto overflow-x-hidden relative">
                        <div className="sticky top-0 z-10 flex justify-between items-center p-6 border-b border-gray-100 bg-white">
                            <h2 className="text-xl font-bold text-gray-800">งานนอก + ของแถมอื่น ๆ</h2>
                            <button type="button" onClick={() => setOtherWorkModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <FaX className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6">
                            <OtherWorkPage />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

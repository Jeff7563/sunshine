import { TbCashBanknote } from 'react-icons/tb';
import type { CustomerProfileForm } from '../types';
import CustomerProfileFormInput from './CustomerProfileFormInput';
import SectionHeader from './SectionHeader';
import { inputCls, numCls } from './uiClasses';

interface FinancialContactSectionProps {
    form: CustomerProfileForm;
    onFieldChange: <K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) => void;
}

const FinancialContactSection = ({ form, onFieldChange }: FinancialContactSectionProps) => (
    <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <SectionHeader title="ข้อมูลทางการเงินและติดต่อ" sub='กรอกข้อมูลการเงินและช่องทางการติดต่อ' icon={TbCashBanknote} />
        <div className="bg-white p-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <CustomerProfileFormInput
                label="วงเงินสินเชื่อ"
                type="number"
                value={form.creditLimit}
                onChange={(value) => onFieldChange('creditLimit', String(value))}
                placeholder="0.00"
            />

            <CustomerProfileFormInput
                label="เลขที่สมาชิก"
                value={form.memberNo}
                onChange={(value) => onFieldChange('memberNo', String(value))}
                placeholder="ระบุเลขที่สมาชิก"
            />

            <CustomerProfileFormInput
                label="รายได้ต่อเดือน"
                type="number"
                value={form.monthlyIncome}
                onChange={(value) => onFieldChange('monthlyIncome', String(value))}
                placeholder="0.00"
            />

            <CustomerProfileFormInput
                label="รายได้พิเศษ"
                type="number"
                value={form.extraIncome}
                onChange={(value) => onFieldChange('extraIncome', String(value))}
                placeholder="0.00"
            />

            <CustomerProfileFormInput
                label="เบอร์โทรศัพท์มือถือ"
                type="tel"
                value={form.mobilePhone}
                onChange={(value) => onFieldChange('mobilePhone', String(value))}
                placeholder="08X-XXX-XXXX"
            />

            <CustomerProfileFormInput
                label="e-mail"
                type="email"
                value={form.email}
                onChange={(value) => onFieldChange('email', String(value))}
                placeholder="ระบุ e-mail"
            />

            <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">สถานะลูกค้า</label>
                <select value={form.customerStatus} onChange={(event) => onFieldChange('customerStatus', event.target.value)} className={inputCls}>
                    <option value="N">N: ใหม่</option>
                    <option value="O">O: เก่า</option>
                    <option value="S">S: พิเศษ</option>
                </select>
            </div>

            <div className="space-y-1.5 md:col-span-2">
                <label className="text-sm font-semibold text-gray-700">จำนวนวันเครดิต / สาขา</label>
                <div className="grid grid-cols-2 gap-2">
                    <input type="number" value={form.creditDays} onChange={(event) => onFieldChange('creditDays', event.target.value)} placeholder="จำนวนวันเครดิต" className={numCls} />
                    <input value={form.creditBranch} onChange={(event) => onFieldChange('creditBranch', event.target.value)} placeholder="สาขา" className={inputCls} />
                </div>
            </div>

            <CustomerProfileFormInput
                label="ผู้ติดต่อ"
                value={form.contactPerson}
                onChange={(value) => onFieldChange('contactPerson', String(value))}
                placeholder="ระบุผู้ติดต่อ"
            />

            <div className="lg:col-span-3 rounded-xl border border-orange-100 overflow-hidden">
                <div className="px-4 py-2.5 bg-orange-50 border-b border-orange-100 flex items-center gap-2">
                    <div className="w-1 h-4 bg-orange-500 rounded-full" />
                    <span className="text-xs font-bold text-orange-600 uppercase tracking-widest">ข้อมูลคะแนนสะสม</span>
                </div>
                <div className="grid grid-cols-3 gap-4 p-4 bg-orange-50/30">
                    <CustomerProfileFormInput
                        label="คะแนนสูงสุด"
                        type="number"
                        value={form.maxScore}
                        onChange={(value) => onFieldChange('maxScore', String(value))}
                        placeholder="0"
                    />
                    <CustomerProfileFormInput
                        label="คะแนนที่ถอนได้"
                        type="number"
                        value={form.redeemableScore}
                        onChange={(value) => onFieldChange('redeemableScore', String(value))}
                        placeholder="0"
                    />
                    <CustomerProfileFormInput
                        label="คะแนนที่ได้"
                        type="number"
                        value={form.earnedScore}
                        onChange={(value) => onFieldChange('earnedScore', String(value))}
                        placeholder="0"
                    />
                </div>
            </div>

            <div className="lg:col-span-3">
                <CustomerProfileFormInput
                    label="หมายเหตุ"
                    type="textarea"
                    rows={4}
                    value={form.remarks}
                    onChange={(value) => onFieldChange('remarks', String(value))}
                    placeholder="พิมพ์รายละเอียดเพิ่มเติม..."
                />
            </div>
        </div>
    </section>
);

export default FinancialContactSection;

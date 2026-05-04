import { TbIdBadge2 } from 'react-icons/tb';
import LookupInput from '../../../../../components/LookupInput';
import { OCCUPATION_LOOKUP_DATA } from '../mocks/lookupData';
import FormInput from '../../../shared/components/FormInput';
import type { CustomerProfileForm } from '../types';
import { getLookupDisplay } from '../utils/customerProfileUtils';
import SectionHeader from './SectionHeader';
import { inputCls } from './uiClasses';

interface PersonalDetailsSectionProps {
    form: CustomerProfileForm;
    onFieldChange: <K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) => void;
    onBirthdayChange: (birthday: string) => void;
}

const PersonalDetailsSection = ({ form, onFieldChange, onBirthdayChange }: PersonalDetailsSectionProps) => (
    <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <SectionHeader title="ข้อมูลส่วนตัวและอาชีพ" sub="Personal Details" icon={TbIdBadge2} />
        <div className="bg-white p-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <FormInput
                label="ชื่อเล่น"
                value={form.nickname}
                onChange={(value) => onFieldChange('nickname', String(value))}
                placeholder="ระบุชื่อเล่น"
            />

            <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">วันเกิด</label>
                <input
                    type="date"
                    value={form.birthday}
                    onChange={(event) => onBirthdayChange(event.target.value)}
                    className={inputCls}
                />
            </div>
            <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">อายุ</label>
                <input value={form.age} readOnly placeholder="คำนวณจากวันเกิด" className={`${inputCls} bg-gray-50 text-gray-500`} />
            </div>

            <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">บัตรประจำตัว / เลขที่</label>
                <div className="flex gap-2">
                    <select
                        value={form.cardType}
                        onChange={(event) => onFieldChange('cardType', event.target.value)}
                        className={inputCls}
                    >
                        <option value="บัตรประชาชน">บัตรประชาชน</option>
                        <option value="Passport">Passport</option>
                        <option value="ใบขับขี่">ใบขับขี่</option>
                    </select>
                    <input
                        value={form.cardNumber}
                        onChange={(event) => onFieldChange('cardNumber', event.target.value)}
                        placeholder="เลขที่"
                        className={inputCls}
                    />
                </div>
            </div>

            <div className="lg:col-span-2">
                <FormInput
                    label="ออกโดย"
                    value={form.issuedBy}
                    onChange={(value) => onFieldChange('issuedBy', String(value))}
                    placeholder="หน่วยงานที่ออกบัตร"
                />
            </div>

            <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">วันที่ออกบัตร</label>
                <input
                    type="date"
                    value={form.cardIssuedDate}
                    onChange={(event) => onFieldChange('cardIssuedDate', event.target.value)}
                    className={inputCls}
                />
            </div>

            <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">บัตรหมดอายุ</label>
                <input
                    type="date"
                    value={form.cardExpiryDate}
                    onChange={(event) => onFieldChange('cardExpiryDate', event.target.value)}
                    className={inputCls}
                />
            </div>

            <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">สัญชาติ</label>
                <select
                    value={form.nationality}
                    onChange={(event) => onFieldChange('nationality', event.target.value)}
                    className={inputCls}
                >
                    <option value="ไทย">ไทย</option>
                    <option value="อังกฤษ">อังกฤษ</option>
                    <option value="ญี่ปุ่น">ญี่ปุ่น</option>
                    <option value="จีน">จีน</option>
                </select>
            </div>

            <div className="space-y-1.5">
                <LookupInput
                    label="รหัสอาชีพ"
                    placeholder="เลือกรหัสอาชีพ"
                    value={form.occupationCode}
                    displayValue={getLookupDisplay(form.occupationCode, OCCUPATION_LOOKUP_DATA, 'occupation_code', 'occupation_name')}
                    onChange={(value) => onFieldChange('occupationCode', value)}
                    onSelect={(item) => onFieldChange('occupationCode', String(item.occupation_code ?? ''))}
                    lookupColumns={[
                        { key: 'occupation_code', label: 'รหัสอาชีพ', width: '150px' },
                        { key: 'occupation_name', label: 'ชื่ออาชีพ' },
                    ]}
                    lookupData={OCCUPATION_LOOKUP_DATA}
                    lookupTitle="ค้นหารหัสอาชีพ"
                />
            </div>

            <div className="lg:col-span-3">
                <FormInput
                    label="ที่ทำงาน"
                    value={form.workplace}
                    onChange={(value) => onFieldChange('workplace', String(value))}
                    placeholder="ระบุที่ทำงาน"
                />
            </div>
        </div>
    </section>
);

export default PersonalDetailsSection;

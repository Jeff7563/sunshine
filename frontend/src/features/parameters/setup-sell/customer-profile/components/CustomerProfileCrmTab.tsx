import { TbCalendarHeart, TbCar, TbDeviceFloppy, TbHeartHandshake, TbLoader2, TbUserScan } from 'react-icons/tb';
import { useCallback } from 'react';
import type { CustomerProfileForm } from '../types';
import {
    MARITAL_STATUS_LOOKUP_DATA,
    RESIDENCE_LOOKUP_DATA,
    SPOUSE_LOOKUP_DATA,
    VEHICLE_BRAND_LOOKUP_DATA,
    VEHICLE_COLOR_LOOKUP_DATA,
    VEHICLE_MODEL_LOOKUP_DATA,
    VEHICLE_VARIANT_LOOKUP_DATA,
} from '../mocks/lookupData';
import CustomerProfileFormInput from './CustomerProfileFormInput';
import CustomerProfileLookupField from './CustomerProfileLookupField';
import SectionHeader from './SectionHeader';
import { inputCls } from './uiClasses';

interface CustomerProfileCrmTabProps {
    form: CustomerProfileForm;
    onFieldChange: <K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) => void;
    onSave: () => boolean | void | Promise<boolean | void>;
    saving?: boolean;
}

const genderOptions = [
    { value: '', label: 'เลือกเพศ' },
    { value: 'male', label: 'ชาย' },
    { value: 'female', label: 'หญิง' },
    { value: 'other', label: 'อื่น ๆ' },
];

const educationOptions = [
    { value: '', label: 'เลือกระดับการศึกษา' },
    { value: 'primary', label: 'ประถมศึกษา' },
    { value: 'secondary', label: 'มัธยมศึกษา' },
    { value: 'vocational', label: 'ปวช. / ปวส.' },
    { value: 'bachelor', label: 'ปริญญาตรี' },
    { value: 'master', label: 'ปริญญาโท' },
    { value: 'doctorate', label: 'ปริญญาเอก' },
];

interface SelectFieldProps {
    label: string;
    value: string;
    options: Array<{ value: string; label: string }>;
    onChange: (value: string) => void;
}

const SelectField = ({ label, value, options, onChange }: SelectFieldProps) => (
    <div className="space-y-1.5">
        <label className="block text-sm font-semibold text-gray-700">{label}</label>
        <select value={value} onChange={(event) => onChange(event.target.value)} className={inputCls}>
            {options.map((option) => (
                <option key={option.value || option.label} value={option.value}>
                    {option.label}
                </option>
            ))}
        </select>
    </div>
);

const dateFieldClassName = `${inputCls} [&::-webkit-calendar-picker-indicator]:cursor-pointer`;

const CustomerProfileCrmTab = ({ form, onFieldChange, onSave, saving = false }: CustomerProfileCrmTabProps) => {
    const handleSpouseSelect = useCallback((item: Record<string, unknown>) => {
        onFieldChange('spouseFirstName', String(item.first_name ?? ''));
        onFieldChange('spouseLastName', String(item.last_name ?? ''));
    }, [onFieldChange]);

    return (
        <div className="space-y-6">
            <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden bg-white">
                <SectionHeader title="ข้อมูลส่วนตัว" sub="กรอกรายละเอียดส่วนตัวของลูกค้า" icon={TbUserScan} />
                <div className="grid grid-cols-1 gap-4 bg-white p-6 md:grid-cols-2 xl:grid-cols-3">
                    <SelectField
                        label="เพศ"
                        value={form.gender}
                        options={genderOptions}
                        onChange={(value) => onFieldChange('gender', value)}
                    />
                    <SelectField
                        label="ระดับการศึกษา"
                        value={form.educationLevel}
                        options={educationOptions}
                        onChange={(value) => onFieldChange('educationLevel', value)}
                    />
                    <CustomerProfileFormInput
                        label="อีเมล์ 1"
                        type="email"
                        value={form.email1}
                        onChange={(value) => onFieldChange('email1', String(value))}
                        placeholder="example@company.com"
                    />
                    <CustomerProfileFormInput
                        label="อีเมล์ 2"
                        type="email"
                        value={form.email2}
                        onChange={(value) => onFieldChange('email2', String(value))}
                        placeholder="example2@company.com"
                    />
                    <CustomerProfileLookupField
                        label="ลักษณะที่อยู่อาศัย"
                        placeholder="เลือกลักษณะที่อยู่อาศัย"
                        value={form.residenceType}
                        valueKey="residence_code"
                        labelKey="residence_name"
                        columns={[
                            { key: 'residence_code', label: 'รหัส', width: '150px' },
                            { key: 'residence_name', label: 'ลักษณะที่อยู่อาศัย' },
                        ]}
                        data={RESIDENCE_LOOKUP_DATA}
                        title="ค้นหาลักษณะที่อยู่อาศัย"
                        onChange={(value) => onFieldChange('residenceType', value)}
                        onSelect={(item) => onFieldChange('residenceType', String(item.residence_code ?? ''))}
                    />
                    <CustomerProfileFormInput
                        label="ชื่อสถานที่ทำงาน"
                        value={form.workplaceName}
                        onChange={(value) => onFieldChange('workplaceName', String(value))}
                        placeholder="ระบุชื่อสถานที่ทำงาน"
                    />
                    <CustomerProfileFormInput
                        label="ตำแหน่ง"
                        value={form.jobTitle}
                        onChange={(value) => onFieldChange('jobTitle', String(value))}
                        placeholder="ระบุตำแหน่ง"
                    />
                    <CustomerProfileLookupField
                        label="สถานะภาพสมรส"
                        placeholder="เลือกสถานะภาพสมรส"
                        value={form.maritalStatus}
                        valueKey="status_code"
                        labelKey="status_name"
                        columns={[
                            { key: 'status_code', label: 'รหัส', width: '150px' },
                            { key: 'status_name', label: 'สถานะภาพสมรส' },
                        ]}
                        data={MARITAL_STATUS_LOOKUP_DATA}
                        title="ค้นหาสถานะภาพสมรส"
                        onChange={(value) => onFieldChange('maritalStatus', value)}
                        onSelect={(item) => onFieldChange('maritalStatus', String(item.status_code ?? ''))}
                    />
                    <CustomerProfileFormInput
                        label="จำนวนบุตร"
                        type="number"
                        value={form.childrenCount}
                        onChange={(value) => onFieldChange('childrenCount', String(value))}
                        placeholder="0"
                    />
                    <CustomerProfileFormInput
                        label="เลขที่ใบขับขี่"
                        value={form.driverLicenseNo}
                        onChange={(value) => onFieldChange('driverLicenseNo', String(value))}
                        placeholder="ระบุเลขที่ใบขับขี่"
                    />
                    <CustomerProfileFormInput
                        label="รายได้/ครอบครัว"
                        type="number"
                        value={form.familyIncome}
                        onChange={(value) => onFieldChange('familyIncome', String(value))}
                        placeholder="0.00"
                    />
                </div>
            </section>

            <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden bg-white">
                <SectionHeader title="วันเดือนปีเกิดครอบครัว" sub="กรอกวันเดือนปีเกิดของสมาชิกในครอบครัว" icon={TbCalendarHeart} />
                <div className="grid grid-cols-1 gap-4 bg-white p-6 md:grid-cols-2 xl:grid-cols-3">
                    <div className="space-y-1.5">
                        <label className="block text-sm font-semibold text-gray-700">วันเกิดคู่สมรส</label>
                        <input type="date" value={form.spouseBirthdate} onChange={(event) => onFieldChange('spouseBirthdate', event.target.value)} className={dateFieldClassName} />
                    </div>
                    <div className="space-y-1.5">
                        <label className="block text-sm font-semibold text-gray-700">วันเกิดบุตรคนที่ 1</label>
                        <input type="date" value={form.child1Birthdate} onChange={(event) => onFieldChange('child1Birthdate', event.target.value)} className={dateFieldClassName} />
                    </div>
                    <div className="space-y-1.5">
                        <label className="block text-sm font-semibold text-gray-700">วันเกิดบุตรคนที่ 2</label>
                        <input type="date" value={form.child2Birthdate} onChange={(event) => onFieldChange('child2Birthdate', event.target.value)} className={dateFieldClassName} />
                    </div>
                    <div className="space-y-1.5">
                        <label className="block text-sm font-semibold text-gray-700">วันเกิดบุตรคนที่ 3</label>
                        <input type="date" value={form.child3Birthdate} onChange={(event) => onFieldChange('child3Birthdate', event.target.value)} className={dateFieldClassName} />
                    </div>
                    <div className="space-y-1.5">
                        <label className="block text-sm font-semibold text-gray-700">วันเกิดบุตรคนที่ 4</label>
                        <input type="date" value={form.child4Birthdate} onChange={(event) => onFieldChange('child4Birthdate', event.target.value)} className={dateFieldClassName} />
                    </div>
                </div>
            </section>

            <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden bg-white">
                <SectionHeader title="รายละเอียดคู่สมรส" sub="กรอกรายละเอียดของคู่สมรส" icon={TbHeartHandshake} />
                <div className="grid grid-cols-1 gap-4 bg-white p-6 md:grid-cols-2 xl:grid-cols-3">
                    <CustomerProfileLookupField
                        label="ชื่อคู่สมรส"
                        placeholder="เลือกชื่อคู่สมรส"
                        value={form.spouseFirstName}
                        displayValue={form.spouseFirstName ? `${form.spouseFirstName} ${form.spouseLastName}`.trim() : ''}
                        valueKey="spouse_code"
                        labelKey="full_name"
                        columns={[
                            { key: 'spouse_code', label: 'รหัส', width: '130px' },
                            { key: 'full_name', label: 'ชื่อ-นามสกุล' },
                        ]}
                        data={SPOUSE_LOOKUP_DATA}
                        title="ค้นหาคู่สมรส"
                        onChange={(value) => onFieldChange('spouseFirstName', value)}
                        onSelect={handleSpouseSelect}
                    />
                    <div className="">
                        <CustomerProfileFormInput
                            label="นามสกุล"
                            value={form.spouseLastName}
                            onChange={(value) => onFieldChange('spouseLastName', String(value))}
                            placeholder="ระบุนามสกุลคู่สมรส"
                        />
                    </div>
                    <CustomerProfileFormInput
                        label="เลขที่บัตรประชาชน"
                        value={form.spouseIdCard}
                        onChange={(value) => onFieldChange('spouseIdCard', String(value))}
                        placeholder="ระบุเลขบัตรประชาชน"
                    />
                </div>
            </section>

            <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden bg-white">
                <SectionHeader title="ข้อมูลรถที่คาดว่าจะซื้อ" sub="กรอกรายละเอียดรถที่คาดว่าจะซื้อ" icon={TbCar} />
                <div className="grid grid-cols-1 gap-4 bg-white p-6 md:grid-cols-2 xl:grid-cols-3">
                    <CustomerProfileLookupField
                        label="ยี่ห้อรถ"
                        placeholder="เลือกยี่ห้อรถ"
                        value={form.intendedBrand}
                        valueKey="brand_code"
                        labelKey="brand_name"
                        columns={[
                            { key: 'brand_code', label: 'รหัส', width: '140px' },
                            { key: 'brand_name', label: 'ยี่ห้อรถ' },
                        ]}
                        data={VEHICLE_BRAND_LOOKUP_DATA}
                        title="ค้นหายี่ห้อรถ"
                        onChange={(value) => onFieldChange('intendedBrand', value)}
                        onSelect={(item) => onFieldChange('intendedBrand', String(item.brand_code ?? ''))}
                    />
                    <CustomerProfileLookupField
                        label="รุ่นรถ"
                        placeholder="เลือกรุ่นรถ"
                        value={form.intendedModel}
                        valueKey="model_code"
                        labelKey="model_name"
                        columns={[
                            { key: 'model_code', label: 'รหัส', width: '140px' },
                            { key: 'model_name', label: 'รุ่นรถ' },
                        ]}
                        data={VEHICLE_MODEL_LOOKUP_DATA}
                        title="ค้นหารุ่นรถ"
                        onChange={(value) => onFieldChange('intendedModel', value)}
                        onSelect={(item) => onFieldChange('intendedModel', String(item.model_code ?? ''))}
                    />
                    <CustomerProfileLookupField
                        label="แบบรถ"
                        placeholder="เลือกแบบรถ"
                        value={form.intendedVariant}
                        valueKey="variant_code"
                        labelKey="variant_name"
                        columns={[
                            { key: 'variant_code', label: 'รหัส', width: '140px' },
                            { key: 'variant_name', label: 'แบบรถ' },
                        ]}
                        data={VEHICLE_VARIANT_LOOKUP_DATA}
                        title="ค้นหาแบบรถ"
                        onChange={(value) => onFieldChange('intendedVariant', value)}
                        onSelect={(item) => onFieldChange('intendedVariant', String(item.variant_code ?? ''))}
                    />
                    <CustomerProfileLookupField
                        label="สีภายนอก"
                        placeholder="เลือกสีภายนอก"
                        value={form.intendedExteriorColor}
                        valueKey="color_code"
                        labelKey="color_name"
                        columns={[
                            { key: 'color_code', label: 'รหัส', width: '140px' },
                            { key: 'color_name', label: 'สีรถ' },
                        ]}
                        data={VEHICLE_COLOR_LOOKUP_DATA}
                        title="ค้นหาสีภายนอก"
                        onChange={(value) => onFieldChange('intendedExteriorColor', value)}
                        onSelect={(item) => onFieldChange('intendedExteriorColor', String(item.color_code ?? ''))}
                    />
                    <CustomerProfileLookupField
                        label="สีภายใน"
                        placeholder="เลือกสีภายใน"
                        value={form.intendedInteriorColor}
                        valueKey="color_code"
                        labelKey="color_name"
                        columns={[
                            { key: 'color_code', label: 'รหัส', width: '140px' },
                            { key: 'color_name', label: 'สีรถ' },
                        ]}
                        data={VEHICLE_COLOR_LOOKUP_DATA}
                        title="ค้นหาสีภายใน"
                        onChange={(value) => onFieldChange('intendedInteriorColor', value)}
                        onSelect={(item) => onFieldChange('intendedInteriorColor', String(item.color_code ?? ''))}
                    />
                    <CustomerProfileLookupField
                        label="สีหลังคา"
                        placeholder="เลือกสีหลังคา"
                        value={form.intendedRoofColor}
                        valueKey="color_code"
                        labelKey="color_name"
                        columns={[
                            { key: 'color_code', label: 'รหัส', width: '140px' },
                            { key: 'color_name', label: 'สีรถ' },
                        ]}
                        data={VEHICLE_COLOR_LOOKUP_DATA}
                        title="ค้นหาสีหลังคา"
                        onChange={(value) => onFieldChange('intendedRoofColor', value)}
                        onSelect={(item) => onFieldChange('intendedRoofColor', String(item.color_code ?? ''))}
                    />
                    <div className="space-y-1.5">
                        <label className="block text-sm font-semibold text-gray-700">วันที่จอง</label>
                        <input type="date" value={form.bookingDate} onChange={(event) => onFieldChange('bookingDate', event.target.value)} className={dateFieldClassName} />
                    </div>
                    <div className="space-y-1.5">
                        <label className="block text-sm font-semibold text-gray-700">วันที่ซื้อ</label>
                        <input type="date" value={form.purchaseDate} onChange={(event) => onFieldChange('purchaseDate', event.target.value)} className={dateFieldClassName} />
                    </div>
                    <div className="md:col-span-2 xl:col-span-3">
                        <CustomerProfileFormInput
                            label="Accessories"
                            type="textarea"
                            rows={4}
                            value={form.accessories}
                            onChange={(value) => onFieldChange('accessories', String(value))}
                            placeholder="ระบุอุปกรณ์ตกแต่งเพิ่มเติม"
                        />
                    </div>
                    <div className="md:col-span-2 xl:col-span-3">
                        <CustomerProfileFormInput
                            label="Remark"
                            type="textarea"
                            rows={4}
                            value={form.crmRemark}
                            onChange={(value) => onFieldChange('crmRemark', String(value))}
                            placeholder="ระบุหมายเหตุอื่น ๆ"
                        />
                    </div>
                </div>
            </section>

            <div className="flex justify-center">
                <button
                    type="button"
                    onClick={onSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-200/60 transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-orange-300"
                >
                    {saving ? <TbLoader2 className="animate-spin" size={18} /> : <TbDeviceFloppy size={18} />}
                    <span>{saving ? 'กำลังบันทึกข้อมูล' : 'บันทึกข้อมูล'}</span>
                </button>
            </div>
        </div>
    );
};

export default CustomerProfileCrmTab;
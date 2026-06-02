import { TbCar, TbDeviceFloppy, TbHeartHandshake, TbLoader2, TbUserScan } from "react-icons/tb";
import type { CustomerProfileForm } from '../types';
import CustomerProfileFormInput from './CustomerProfileFormInput';
import SectionHeader from './SectionHeader';
import FormInput from '../../../shared/components/FormInput';

interface CustomerProfileCrmTabProps {
    form: CustomerProfileForm;
    onFieldChange: <K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) => void;
    onSave: () => boolean | void | Promise<boolean | void>;
    saving?: boolean;
}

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
    <FormInput
        label={label}
        type="select"
        value={value}
        onChange={(nextValue) => onChange(String(nextValue))}
        options={options}
    />
);

const CustomerProfileCrmTab = ({ form, onFieldChange, onSave, saving = false }: CustomerProfileCrmTabProps) => {

    return (
        <div className="space-y-6">
            <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden bg-white">
                <SectionHeader title="ข้อมูลส่วนตัว" sub="กรอกรายละเอียดส่วนตัวของลูกค้า" icon={TbUserScan} />
                <div className="grid grid-cols-1 gap-4 bg-white p-6 md:grid-cols-2 xl:grid-cols-3">
                    <SelectField
                        label="ระดับการศึกษา"
                        value={form.educationLevel}
                        options={educationOptions}
                        onChange={(value) => onFieldChange('educationLevel', value)}
                    />
                    <CustomerProfileFormInput
                        label="e-mail"
                        type="email"
                        value={form.email1}
                        onChange={(value) => onFieldChange('email1', String(value))}
                        placeholder="example@company.com"
                    />
                    
                    <CustomerProfileFormInput
                        label="ลักษณะที่อยู่อาศัย"
                        value={form.residenceType}
                        onChange={(value) => onFieldChange('residenceType', String(value))}
                        placeholder="ระบุลักษณะที่อยู่อาศัย"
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
                    <CustomerProfileFormInput
                        label="สถานะภาพสมรส"
                        value={form.maritalStatus}
                        onChange={(value) => onFieldChange('maritalStatus', String(value))}
                        placeholder="ระบุสถานะภาพสมรส"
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
                <SectionHeader title="รายละเอียดคู่สมรส" sub="กรอกรายละเอียดของคู่สมรส" icon={TbHeartHandshake} />
                <div className="grid grid-cols-1 gap-4 bg-white p-6 md:grid-cols-2 xl:grid-cols-3">
                    <CustomerProfileFormInput
                        label="ชื่อคู่สมรส"
                        value={form.spouseFirstName}
                        onChange={(value) => onFieldChange('spouseFirstName', String(value))}
                        placeholder="ระบุชื่อคู่สมรส"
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
                        allowDigitsOnly
                        maxLength={13}
                    />
                </div>
            </section>

            <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden bg-white">
                <SectionHeader title="ข้อมูลรถที่คาดว่าจะซื้อ" sub="กรอกรายละเอียดรถที่คาดว่าจะซื้อ" icon={TbCar} />
                <div className="grid grid-cols-1 gap-4 bg-white p-6 md:grid-cols-2 xl:grid-cols-3">
                    <CustomerProfileFormInput
                        label="ยี่ห้อรถ"
                        value={form.intendedBrand}
                        onChange={(value) => onFieldChange('intendedBrand', String(value))}
                        placeholder="ระบุยี่ห้อรถ"
                    />
                    <CustomerProfileFormInput
                        label="รุ่นรถ"
                        value={form.intendedModel}
                        onChange={(value) => onFieldChange('intendedModel', String(value))}
                        placeholder="ระบุรุ่นรถ"
                    />
                    <CustomerProfileFormInput
                        label="แบบรถ"
                        value={form.intendedVariant}
                        onChange={(value) => onFieldChange('intendedVariant', String(value))}
                        placeholder="ระบุแบบรถ"
                    />
                    <CustomerProfileFormInput
                        label="สีภายนอก"
                        value={form.intendedExteriorColor}
                        onChange={(value) => onFieldChange('intendedExteriorColor', String(value))}
                        placeholder="ระบุสีภายนอก"
                    />
                    <CustomerProfileFormInput
                        label="สีภายใน"
                        value={form.intendedInteriorColor}
                        onChange={(value) => onFieldChange('intendedInteriorColor', String(value))}
                        placeholder="ระบุสีภายใน"
                    />
                    <CustomerProfileFormInput
                        label="สีหลังคา"
                        value={form.intendedRoofColor}
                        onChange={(value) => onFieldChange('intendedRoofColor', String(value))}
                        placeholder="ระบุสีหลังคา"
                    />
                    <FormInput
                        label="วันที่จอง"
                        type="date"
                        value={form.bookingDate}
                        onChange={(value) => onFieldChange('bookingDate', String(value))}
                    />
                    <FormInput
                        label="วันที่ซื้อ"
                        type="date"
                        value={form.purchaseDate}
                        onChange={(value) => onFieldChange('purchaseDate', String(value))}
                    />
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
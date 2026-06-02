import { TbUserSquareRounded, TbAlertTriangle, TbChevronRight, TbUserScan } from "react-icons/tb";
import { useState } from 'react';
import {
  CUSTOMER_GRADE_LOOKUP_DATA,
  CUSTOMER_GROUP_LOOKUP_DATA,
  CUSTOMER_LOOKUP_DATA,
  NAME_PREFIX_LOOKUP_DATA,
} from '../mocks/lookupData';
import type { CustomerProfileForm } from '../types';
import type { ThaiReaderServiceStatus } from '@/features/sales/customer/services/thaiIdCardApi';
import FormInput from '../../../shared/components/FormInput';
import CustomerProfileLookupField from './CustomerProfileLookupField';
import SectionHeader from './SectionHeader';

interface PersonCustomerFormProps {
    form: CustomerProfileForm;
    errors?: Partial<Record<keyof CustomerProfileForm, string>>;
    onFieldChange: <K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) => void;
    onBirthdayChange: (birthday: string) => void;
    onNameChange: (field: 'firstName' | 'lastName', value: string) => void;
    onCheckReaderStatus?: () => void;
    onReadThaiIdCard?: () => void;
    onCustomerSelect: (item: Record<string, unknown>) => void;
    onNext?: () => void;
    disabled?: boolean;
    readingCard?: boolean;
    checkingReaderStatus?: boolean;
    readerStatus?: ThaiReaderServiceStatus | null;
}

const PersonCustomerForm = ({
    form,
    errors,
    onFieldChange,
    onBirthdayChange,
    onNameChange,
    onCheckReaderStatus,
    onReadThaiIdCard,
    onCustomerSelect,
    onNext,
    disabled,
    readingCard,
    checkingReaderStatus,
    readerStatus,
}: PersonCustomerFormProps) => {
    const [selectedGradeItem, setSelectedGradeItem] = useState<Record<string, unknown> | null>(null);

    const handleGradeSelect = (item: Record<string, unknown>) => {
        setSelectedGradeItem(item);
        onFieldChange('customerGrade', String(item.grade_code ?? ''));
    };

    const isGradeRestricted = selectedGradeItem?.loan_restricted === true;
    const readerStatusClass = readerStatus
        ? readerStatus.reachable
            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
            : 'border-amber-200 bg-amber-50 text-amber-700'
        : 'border-gray-200 bg-gray-50 text-gray-500';

    return (
    <section className={`rounded-2xl border border-gray-200 shadow-sm overflow-hidden ${disabled ? 'pointer-events-none opacity-80' : ''}`}>
        <SectionHeader title="ข้อมูลลูกค้า — บุคคล" sub="กรอกข้อมูลลูกค้าประเภทบุคคลธรรมดา" icon={TbUserSquareRounded} />
        <div className="bg-white p-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* รหัสลูกค้า */}
            <CustomerProfileLookupField
                label="รหัสลูกค้า"
                placeholder="เลือกรหัสลูกค้า"
                value={form.customerCode}
                valueKey="customer_code"
                labelKey="full_name"
                onChange={(value) => onFieldChange('customerCode', value)}
                onSelect={onCustomerSelect}
                columns={[
                    { key: 'customer_code', label: 'รหัสลูกค้า', width: '150px' },
                    { key: 'full_name', label: 'ชื่อ-สกุล' },
                ]}
                data={CUSTOMER_LOOKUP_DATA}
                title="ค้นหารหัสลูกค้า"
                error={errors?.customerCode}
            />

            {/* เลขที่บัตร */}
            <FormInput
                label="เลขที่บัตร"
                value={form.cardNumber ?? ''}
                onChange={(value) => {
                    const text = String(value);
                    onFieldChange('cardNumber', text === '' ? null : Number(text));
                }}
                placeholder="ระบุเลขที่บัตร"
                allowDigitsOnly
                maxLength={13}
                error={errors?.cardNumber}
            />

            <div className="space-y-2 md:col-span-2 lg:col-span-2">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                        type="button"
                        onClick={onCheckReaderStatus}
                        disabled={disabled || checkingReaderStatus || !onCheckReaderStatus}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-[11px] text-sm font-semibold text-sky-700 transition-all hover:border-sky-300 hover:bg-sky-100 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400"
                        title="ตรวจสถานะเครื่องอ่านบัตร"
                    >
                        <span>{checkingReaderStatus ? 'กำลังตรวจสอบ...' : 'ตรวจสถานะเครื่องอ่าน'}</span>
                    </button>

                    <button
                        type="button"
                        onClick={onReadThaiIdCard}
                        disabled={disabled || readingCard || !onReadThaiIdCard}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-[11px] text-sm font-semibold text-orange-700 transition-all hover:border-orange-300 hover:bg-orange-100 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400"
                        title="อ่านข้อมูลจากบัตรประชาชน"
                    >
                        <TbUserScan size={18} />
                        <span>{readingCard ? 'กำลังอ่านบัตร...' : 'อ่านบัตรประชาชน'}</span>
                    </button>
                </div>

                <div className={`rounded-xl border px-3 py-2 text-xs ${readerStatusClass}`}>
                    {readerStatus ? readerStatus.message : 'ยังไม่ได้ตรวจสถานะเครื่องอ่าน'}
                </div>
            </div>

            {/* คำนำหน้า */}
            <CustomerProfileLookupField
                label="คำนำหน้า"
                placeholder="เลือกคำนำหน้า"
                value={form.namePrefix}
                valueKey="prefix_code"
                labelKey="prefix_name"
                onChange={(value) => onFieldChange('namePrefix', value)}
                onSelect={(item) => onFieldChange('namePrefix', String(item.prefix_code ?? ''))}
                columns={[
                    { key: 'prefix_code', label: 'รหัส', width: '120px' },
                    { key: 'prefix_name', label: 'คำนำหน้า' },
                ]}
                data={NAME_PREFIX_LOOKUP_DATA}
                title="ค้นหาคำนำหน้า"
                error={errors?.namePrefix}
            />

            {/* ชื่อ */}
            <FormInput
                label="ชื่อ"
                value={form.firstName}
                onChange={(value) => onNameChange('firstName', String(value))}
                placeholder="ระบุชื่อ"
                error={errors?.firstName}
            />

            {/* นามสกุล */}
            <FormInput
                label="นามสกุล"
                value={form.lastName}
                onChange={(value) => onNameChange('lastName', String(value))}
                placeholder="ระบุนามสกุล"
                error={errors?.lastName}
            />

            {/* กลุ่มลูกค้า */}
            <CustomerProfileLookupField
                label="กลุ่มลูกค้า"
                placeholder="เลือกกลุ่มลูกค้า"
                value={form.customerGroup}
                valueKey="group_code"
                labelKey="group_name"
                onChange={(value) => onFieldChange('customerGroup', value)}
                onSelect={(item) => onFieldChange('customerGroup', String(item.group_code ?? ''))}
                columns={[
                    { key: 'group_code', label: 'รหัสกลุ่ม', width: '150px' },
                    { key: 'group_name', label: 'ชื่อกลุ่มลูกค้า' },
                ]}
                data={CUSTOMER_GROUP_LOOKUP_DATA}
                title="ค้นหากลุ่มลูกค้า"
                error={errors?.customerGroup}
            />

            {/* เกรดลูกค้า */}
            <div className="space-y-1.5">
                <CustomerProfileLookupField
                    label="เกรดลูกค้า"
                    placeholder="เลือกเกรดลูกค้า"
                    value={form.customerGrade}
                    valueKey="grade_code"
                    labelKey="grade_name"
                    onChange={(value) => {
                        onFieldChange('customerGrade', value);
                        if (!value) setSelectedGradeItem(null);
                    }}
                    onSelect={handleGradeSelect}
                    columns={[
                        { key: 'grade_code', label: 'รหัสเกรด', width: '150px' },
                        { key: 'grade_name', label: 'ชื่อเกรดลูกค้า' },
                    ]}
                    data={CUSTOMER_GRADE_LOOKUP_DATA}
                    title="ค้นหาเกรดลูกค้า"
                    error={errors?.customerGrade}
                />
                {isGradeRestricted && (
                    <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">
                        <TbAlertTriangle className="w-4 h-4 flex-shrink-0" />
                        <span>ไม่ควรปล่อยสินเชื่อ</span>
                    </div>
                )}
            </div>

            <FormInput
                label="วันเดือนปีเกิด"
                type="date"
                value={form.birthday}
                onChange={(value) => onBirthdayChange(String(value))}
                placeholder=""
                error={errors?.birthday}
            />

            <FormInput
                label="อายุ"
                value={form.age}
                onChange={() => {}}
                readOnly
                placeholder="คำนวณจากวันเกิด"
                error={errors?.age}
            />

            <FormInput
                label="วันที่ออกบัตร"
                type="date"
                value={form.cardIssuedDate}
                onChange={(value) => onFieldChange('cardIssuedDate', String(value))}
                placeholder=""
                error={errors?.cardIssuedDate}
            />

            <FormInput
                label="วันหมดอายุบัตร"
                type="date"
                value={form.cardExpiryDate}
                onChange={(value) => onFieldChange('cardExpiryDate', String(value))}
                placeholder=""
                error={errors?.cardExpiryDate}
            />

            {/* ที่อยู่ตามบัตร */}
            <div className="md:col-span-2 lg:col-span-3">
                <FormInput
                    label="ที่อยู่ตามบัตร"
                    type="textarea"
                    rows={2}
                    value={form.idCardAddress}
                    onChange={(value) => onFieldChange('idCardAddress', String(value))}
                    placeholder="ระบุที่อยู่ตามบัตรประชาชน"
                    error={errors?.idCardAddress}
                />
            </div>

            {/* Next button */}
            <div className="md:col-span-2 lg:col-span-3 flex justify-center pt-2">
                {onNext && (
                    <button
                        type="button"
                        onClick={onNext}
                        disabled={disabled}
                        className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-orange-200 active:scale-95"
                        title="ไปยังหน้าที่อยู่ลูกค้า"
                    >
                        <span>ถัดไป</span>
                        <TbChevronRight size={18} />
                    </button>
                )}
            </div>
        </div>
    </section>
    );
};

export default PersonCustomerForm;

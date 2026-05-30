import { TbBuildingSkyscraper, TbAlertTriangle, TbChevronRight } from "react-icons/tb";
import { useState } from 'react';
import type { CustomerProfileForm } from '../types';
import {
    COMPANY_TYPE_LOOKUP_DATA,
    CUSTOMER_GRADE_LOOKUP_DATA,
    CUSTOMER_GROUP_LOOKUP_DATA,
    CUSTOMER_LOOKUP_DATA,
} from '../mocks/lookupData';
import FormInput from '../../../shared/components/FormInput';
import CustomerProfileLookupField from './CustomerProfileLookupField';
import SectionHeader from './SectionHeader';

interface CompanyCustomerFormProps {
    form: CustomerProfileForm;
    errors?: Partial<Record<keyof CustomerProfileForm, string>>;
    onFieldChange: <K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) => void;
    onNameChange: (value: string) => void;
    onCustomerSelect: (item: Record<string, unknown>) => void;
    onNext?: () => void;
    disabled?: boolean;
}

const CompanyCustomerForm = ({
    form,
    errors,
    onFieldChange,
    onNameChange,
    onCustomerSelect,
    onNext,
    disabled,
}: CompanyCustomerFormProps) => {
    const [selectedGradeItem, setSelectedGradeItem] = useState<Record<string, unknown> | null>(null);

    const handleGradeSelect = (item: Record<string, unknown>) => {
        setSelectedGradeItem(item);
        onFieldChange('customerGrade', String(item.grade_code ?? ''));
    };

    const isGradeRestricted = selectedGradeItem?.loan_restricted === true;

    return (
    <section className={`rounded-2xl border border-gray-200 shadow-sm overflow-hidden ${disabled ? 'pointer-events-none opacity-80' : ''}`}>
        <SectionHeader title="ข้อมูลลูกค้า — นิติบุคคล" sub="กรอกข้อมูลลูกค้าประเภทนิติบุคคล" icon={TbBuildingSkyscraper} />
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
                    { key: 'full_name', label: 'ชื่อนิติบุคคล' },
                ]}
                data={CUSTOMER_LOOKUP_DATA}
                title="ค้นหารหัสลูกค้า"
                error={errors?.customerCode}
            />

            {/* เลขประจำตัวผู้เสียภาษี */}
            <FormInput
                label="เลขประจำตัวผู้เสียภาษี"
                value={form.taxId ?? ''}
                onChange={(value) => {
                    const text = String(value);
                    onFieldChange('taxId', text === '' ? null : Number(text));
                }}
                placeholder="ระบุเลขประจำตัวผู้เสียภาษี"
                allowDigitsOnly
                maxLength={13}
                error={errors?.taxId}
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

            {/* ชื่อ (บริษัท/นิติบุคคล) */}
            <FormInput
                label="ชื่อ (บริษัท / นิติบุคคล)"
                value={form.fullName}
                onChange={(value) => onNameChange(String(value))}
                placeholder="ระบุชื่อบริษัท / นิติบุคคล"
                error={errors?.fullName}
            />

            {/* ชื่อกรรมการตามหนังสือรับรอง */}
            <FormInput
                label="ชื่อกรรมการตามหนังสือรับรอง"
                value={form.directorName}
                onChange={(value) => onFieldChange('directorName', String(value))}
                placeholder="ระบุชื่อกรรมการตามหนังสือรับรอง"
                error={errors?.directorName}
            />

            {/* ที่อยู่ */}
            <div className="md:col-span-2 lg:col-span-3">
                <FormInput
                    label="ที่อยู่"
                    type="textarea"
                    rows={2}
                    value={form.idCardAddress}
                    onChange={(value) => onFieldChange('idCardAddress', String(value))}
                    placeholder="ระบุที่อยู่บริษัท / นิติบุคคล"
                    error={errors?.idCardAddress}
                />
            </div>

            {/* ชื่อผู้ติดต่อ */}
            <FormInput
                label="ชื่อผู้ติดต่อ"
                value={form.contactPerson}
                onChange={(value) => onFieldChange('contactPerson', String(value))}
                placeholder="ระบุชื่อผู้ติดต่อ"
                error={errors?.contactPerson}
            />

            {/* เบอร์โทรศัพท์ */}
            <FormInput
                label="เบอร์โทรศัพท์"
                type="tel"
                value={form.mobilePhone}
                onChange={(value) => onFieldChange('mobilePhone', String(value))}
                placeholder="0X-XXX-XXXX"
                allowDigitsOnly
                maxLength={10}
                error={errors?.mobilePhone}
            />

            {/* e-mail */}
            <FormInput
                label="e-mail"
                type="email"
                value={form.email}
                onChange={(value) => onFieldChange('email', String(value))}
                placeholder="ระบุ e-mail"
                error={errors?.email}
            />

            {/* ประเภทบริษัท */}
            <CustomerProfileLookupField
                label="ประเภทบริษัท"
                placeholder="เลือกประเภทบริษัท"
                value={form.companyType}
                valueKey="type_code"
                labelKey="type_name"
                onChange={(value) => onFieldChange('companyType', value as CustomerProfileForm['companyType'])}
                onSelect={(item) => onFieldChange('companyType', (String(item.type_code ?? '') as CustomerProfileForm['companyType']))}
                columns={[
                    { key: 'type_code', label: 'รหัสประเภท', width: '150px' },
                    { key: 'type_name', label: 'ประเภทบริษัท' },
                ]}
                data={COMPANY_TYPE_LOOKUP_DATA}
                title="ค้นหาประเภทบริษัท"
                selectOnRowClick
                error={errors?.companyType}
            />

            {/* ประเภทองค์กร */}
            <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-gray-700 leading-tight">ประเภทองค์กร</label>
                <div className="flex gap-6 items-center px-4 py-2.5 border border-gray-200 rounded-xl bg-white">
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                        <input
                            type="radio"
                            value="head-office"
                            checked={form.organizationType === 'head-office'}
                            onChange={() => {
                                onFieldChange('organizationType', 'head-office');
                                onFieldChange('branchCode', '');
                            }}
                            className="h-4 w-4 text-orange-500 focus:ring-orange-500"
                        />
                        สำนักงานใหญ่
                    </label>
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                        <input
                            type="radio"
                            value="branch"
                            checked={form.organizationType === 'branch'}
                            onChange={() => onFieldChange('organizationType', 'branch')}
                            className="h-4 w-4 text-orange-500 focus:ring-orange-500"
                        />
                        สาขา
                    </label>
                </div>
            </div>

            {/* รหัสสาขา */}
            {form.organizationType === 'branch' && (
                <FormInput
                    label="รหัสสาขา"
                    value={form.branchCode}
                    onChange={(value) => onFieldChange('branchCode', String(value))}
                    placeholder="ระบุรหัสสาขา (เช่น 00001, 00002)"
                    type="text"
                    error={errors?.branchCode}
                />
            )}

            {/* Next button */}
            <div className="md:col-span-2 lg:col-span-3 flex justify-center pt-2">
                {onNext && (
                    <button
                        type="button"
                        onClick={onNext}
                        disabled={disabled}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-blue-200 active:scale-95"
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

export default CompanyCustomerForm;

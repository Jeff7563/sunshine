import { TbBuildingSkyscraper, TbAlertTriangle } from 'react-icons/tb';
import { useState } from 'react';
import {
  CUSTOMER_GRADE_LOOKUP_DATA,
  CUSTOMER_GROUP_LOOKUP_DATA,
  CUSTOMER_LOOKUP_DATA,
} from '../mocks/lookupData';
import type { CustomerProfileForm } from '../types';
import { INPUT_CLS, COMPANY_TYPE_OPTIONS } from '../constants';
import FormInput from '../../../shared/components/FormInput';
import CustomerProfileLookupField from './CustomerProfileLookupField';
import SectionHeader from './SectionHeader';

interface CompanyCustomerFormProps {
    form: CustomerProfileForm;
    onFieldChange: <K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) => void;
    onCustomerSelect: (item: Record<string, unknown>) => void;
    disabled?: boolean;
}

const CompanyCustomerForm = ({
    form,
    onFieldChange,
    onCustomerSelect,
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
            />

            {/* เลขประจำตัวผู้เสียภาษี */}
            <FormInput
                label="เลขประจำตัวผู้เสียภาษี"
                value={form.taxId}
                onChange={(value) => onFieldChange('taxId', String(value))}
                placeholder="ระบุเลขประจำตัวผู้เสียภาษี"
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
                />
                {isGradeRestricted && (
                    <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">
                        <TbAlertTriangle className="w-4 h-4 flex-shrink-0" />
                        <span>ไม่ควรปล่อยสินเชื่อ</span>
                    </div>
                )}
            </div>

            {/* ชื่อ (บริษัท/นิติบุคคล) */}
            <div className="md:col-span-2">
                <FormInput
                    label="ชื่อ (บริษัท / นิติบุคคล)"
                    value={form.fullName}
                    onChange={(value) => onFieldChange('fullName', String(value))}
                    placeholder="ระบุชื่อบริษัท / นิติบุคคล"
                />
            </div>

            {/* ชื่อกรรมการตามหนังสือรับรอง */}
            <div className="lg:col-span-3">
                <FormInput
                    label="ชื่อกรรมการตามหนังสือรับรอง"
                    value={form.directorName}
                    onChange={(value) => onFieldChange('directorName', String(value))}
                    placeholder="ระบุชื่อกรรมการตามหนังสือรับรอง"
                />
            </div>

            {/* ที่อยู่ */}
            <div className="md:col-span-2 lg:col-span-3">
                <FormInput
                    label="ที่อยู่"
                    type="textarea"
                    rows={2}
                    value={form.idCardAddress}
                    onChange={(value) => onFieldChange('idCardAddress', String(value))}
                    placeholder="ระบุที่อยู่บริษัท / นิติบุคคล"
                />
            </div>

            {/* ชื่อผู้ติดต่อ */}
            <FormInput
                label="ชื่อผู้ติดต่อ"
                value={form.contactPerson}
                onChange={(value) => onFieldChange('contactPerson', String(value))}
                placeholder="ระบุชื่อผู้ติดต่อ"
            />

            {/* เบอร์โทรศัพท์ */}
            <FormInput
                label="เบอร์โทรศัพท์"
                type="tel"
                value={form.mobilePhone}
                onChange={(value) => onFieldChange('mobilePhone', String(value))}
                placeholder="0X-XXX-XXXX"
            />

            {/* e-mail */}
            <FormInput
                label="e-mail"
                type="email"
                value={form.email}
                onChange={(value) => onFieldChange('email', String(value))}
                placeholder="ระบุ e-mail"
            />

            {/* ประเภทบริษัท */}
            <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">ประเภทบริษัท</label>
                <select
                    value={form.companyType}
                    onChange={(e) => onFieldChange('companyType', e.target.value as CustomerProfileForm['companyType'])}
                    className={INPUT_CLS}
                >
                    <option value="">-- เลือกประเภทบริษัท --</option>
                    {COMPANY_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            </div>

            {/* ประเภทองค์กร */}
            <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">ประเภทองค์กร</label>
                <div className="flex gap-4 items-center h-[42px] px-4 border border-gray-200 rounded-xl bg-white">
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
                        สนญ.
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
                    {form.organizationType === 'branch' && (
                        <input
                            value={form.branchCode}
                            onChange={(e) => onFieldChange('branchCode', e.target.value)}
                            placeholder="รหัสสาขา"
                            className="ml-2 flex-1 text-sm border-b border-gray-300 focus:outline-none focus:border-orange-500"
                        />
                    )}
                </div>
            </div>
        </div>
    </section>
    );
};

export default CompanyCustomerForm;

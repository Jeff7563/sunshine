import { TbBuildingSkyscraper, TbChevronRight } from "react-icons/tb";
import type { CustomerProfileForm } from '@/regionAPI/ctm/ctm_customers/uiTypes';
import FormInput from "@/components/setup/FormInput";
import CustomerProfileLookupField from "../fields/CustomerProfileLookupField";
import SectionHeader from "../layout/SectionHeader";
import { SmartImageUploader } from "@/components/forms/id-scanner/SmartImageUploader";
import { useOgOrgTypes } from "@/regionAPI/og/og_org_types";

interface CompanyCustomerFormProps {
    form: CustomerProfileForm;
    customerLookupData: Record<string, unknown>[];
    customerGroupOptions: Array<{ value: string; label: string }>;
    customerGradeOptions: Array<{ value: string; label: string }>;
    errors?: Partial<Record<keyof CustomerProfileForm, string>>;
    onFieldChange: <K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) => void;
    onNameChange: (value: string) => void;
    onCustomerSelect: (item: Record<string, unknown>) => void;
    onNext?: () => void;
    disabled?: boolean;
}

const CompanyCustomerForm = ({
    form,
    customerLookupData,
    customerGroupOptions,
    customerGradeOptions,
    errors,
    onFieldChange,
    onNameChange,
    onCustomerSelect,
    onNext,
    disabled,
}: CompanyCustomerFormProps) => {
    const groupSelectOptions = [{ value: '', label: 'เลือกกลุ่มลูกค้า' }, ...customerGroupOptions];
    const gradeSelectOptions = [{ value: '', label: 'เลือกเกรดลูกค้า' }, ...customerGradeOptions];
    const { data: orgTypes } = useOgOrgTypes();
    const isBranchSelected = orgTypes?.find((t: any) => t.code === form.organizationType)?.code?.toLowerCase() === 'branch' 
        || orgTypes?.find((t: any) => t.code === form.organizationType)?.name?.includes('สาขา') 
        || form.organizationType === 'branch';

    return (
    <section className={`rounded-2xl border border-gray-200 shadow-sm overflow-hidden ${disabled ? 'pointer-events-none opacity-80' : ''}`}>
        <SectionHeader title="ข้อมูลลูกค้า — นิติบุคคล" sub="กรอกข้อมูลลูกค้าประเภทนิติบุคคล" icon={TbBuildingSkyscraper} />
        <div className="bg-white p-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* รหัสลูกค้า */}
            <CustomerProfileLookupField
                label="รหัสลูกค้า"
                placeholder="กรอกหรือเลือกรหัสลูกค้า"
                value={form.customerCode}
                valueKey="customer_code"
                labelKey="full_name"
                onChange={(value) => onFieldChange('customerCode', value)}
                onSelect={onCustomerSelect}
                columns={[
                    { key: 'customer_code', label: 'รหัสลูกค้า', width: '150px' },
                    { key: 'full_name', label: 'ชื่อนิติบุคคล' },
                ]}
                data={customerLookupData}
                title="ค้นหารหัสลูกค้า"
                error={errors?.customerCode}
                allowManualInput
            />

            {/* เลขประจำตัวผู้เสียภาษี */}
            <FormInput
                label="เลขประจำตัวผู้เสียภาษี"
                value={form.taxId ?? ''}
                onChange={(value) => {
                    const text = String(value);
                    onFieldChange('taxId', text);
                }}
                placeholder="ระบุเลขประจำตัวผู้เสียภาษี"
                allowDigitsOnly
                maxLength={13}
                error={errors?.taxId}
            />

            {/* กลุ่มลูกค้า */}
            <FormInput
                label="กลุ่มลูกค้า"
                value={form.customerGroup}
                onChange={(value) => onFieldChange('customerGroup', String(value))}
                type="select"
                options={groupSelectOptions}
                error={errors?.customerGroup}
            />

            {/* เกรดลูกค้า */}
            <FormInput
                label="เกรดลูกค้า"
                value={form.customerGrade}
                onChange={(value) => onFieldChange('customerGrade', String(value))}
                type="select"
                options={gradeSelectOptions}
                error={errors?.customerGrade}
            />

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
                value={form.phone}
                onChange={(value) => onFieldChange('phone', String(value))}
                placeholder="0X-XXX-XXXX"
                allowDigitsOnly
                maxLength={10}
                error={errors?.phone}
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
            <FormInput
                label="ประเภทบริษัท"
                value={form.companyType}
                onChange={(value) => onFieldChange('companyType', String(value) as CustomerProfileForm['companyType'])}
                placeholder="ระบุประเภทบริษัท"
                error={errors?.companyType}
            />

            {/* ประเภทองค์กร */}
            <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700 leading-tight">ประเภทองค์กร</label>
                <div className="flex gap-6 items-center px-4 py-2.5 border border-gray-200 rounded-xl bg-white">
                    {orgTypes?.map((t: any) => {
                        const isBranch = t.code?.toLowerCase() === 'branch' || t.name?.includes('สาขา');
                        return (
                            <label key={t.code} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                <input
                                    type="radio"
                                    value={t.code}
                                    checked={form.organizationType === t.code}
                                    onChange={() => {
                                        onFieldChange('organizationType', t.code as any);
                                        if (!isBranch) {
                                            onFieldChange('branchCode', '');
                                        }
                                    }}
                                    className="h-4 w-4 text-primary-500 focus:ring-primary-500"
                                />
                                {t.name}
                            </label>
                        );
                    }) || (
                        <>
                            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                <input
                                    type="radio"
                                    value="head-office"
                                    checked={form.organizationType === 'head-office'}
                                    onChange={() => {
                                        onFieldChange('organizationType', 'head-office');
                                        onFieldChange('branchCode', '');
                                    }}
                                    className="h-4 w-4 text-primary-500 focus:ring-primary-500"
                                />
                                สำนักงานใหญ่
                            </label>
                            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                <input
                                    type="radio"
                                    value="branch"
                                    checked={form.organizationType === 'branch'}
                                    onChange={() => onFieldChange('organizationType', 'branch')}
                                    className="h-4 w-4 text-primary-500 focus:ring-primary-500"
                                />
                                สาขา
                            </label>
                        </>
                    )}
                </div>
            </div>

            {/* รหัสสาขา */}
            {isBranchSelected && (
                <FormInput
                    label="รหัสสาขา"
                    value={form.branchCode}
                    onChange={(value) => onFieldChange('branchCode', String(value))}
                    placeholder="ระบุรหัสสาขา (เช่น 00001, 00002)"
                    type="text"
                    error={errors?.branchCode}
                />
            )}

            {/* ภาพบัตร */}
            <div className="md:col-span-2 lg:col-span-3">
                <SmartImageUploader
                    label="ภาพบัตร (ID Card Picture)"
                    value={form.id_card_picture}
                    onChange={(dataUrl: string) =>
                        onFieldChange("id_card_picture", dataUrl)
                    }
                />
            </div>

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

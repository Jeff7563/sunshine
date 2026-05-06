import {
    CUSTOMER_GRADE_LOOKUP_DATA,
    CUSTOMER_GROUP_LOOKUP_DATA,
    CUSTOMER_LOOKUP_DATA,
    RECEIVABLE_ACCOUNT_LOOKUP_DATA,
} from '../mocks/lookupData';
import type { CustomerProfileForm } from '../types';
import CustomerProfileFormInput from './CustomerProfileFormInput';
import CustomerProfileLookupField from './CustomerProfileLookupField';
import SectionHeader from './SectionHeader';
import { inputCls } from './uiClasses';
import { TbUserSquareRounded } from 'react-icons/tb';

interface MainIdentitySectionProps {
    form: CustomerProfileForm;
    onFieldChange: <K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) => void;
    onNameChange: (field: 'firstName' | 'lastName', value: string) => void;
    onCustomerSelect: (item: Record<string, unknown>) => void;
}

const MainIdentitySection = ({ form, onFieldChange, onNameChange, onCustomerSelect }: MainIdentitySectionProps) => (
    <section className="rounded-2xl border shadow-sm overflow-hidden">
        <SectionHeader title="ข้อมูลหลักลูกค้า" sub='กรอกข้อมูลลูกค้า' icon={TbUserSquareRounded} />
        <div className="bg-white p-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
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
                    { key: 'full_name', label: 'ชื่อ-สกุล / ชื่อนิติบุคคล' },
                ]}
                data={CUSTOMER_LOOKUP_DATA}
                title="ค้นหารหัสลูกค้า"
            />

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

            <CustomerProfileLookupField
                label="เกรดลูกค้า"
                placeholder="เลือกเกรดลูกค้า"
                value={form.customerGrade}
                valueKey="grade_code"
                labelKey="grade_name"
                onChange={(value) => onFieldChange('customerGrade', value)}
                onSelect={(item) => onFieldChange('customerGrade', String(item.grade_code ?? ''))}
                columns={[
                    { key: 'grade_code', label: 'รหัสเกรด', width: '150px' },
                    { key: 'grade_name', label: 'ชื่อเกรดลูกค้า' },
                ]}
                data={CUSTOMER_GRADE_LOOKUP_DATA}
                title="ค้นหาเกรดลูกค้า"
            />

            <CustomerProfileFormInput
                label="เลขอนุมัติเครดิต"
                value={form.creditApprovalNo}
                onChange={(value) => onFieldChange('creditApprovalNo', String(value))}
                placeholder="ระบุเลขอนุมัติเครดิต"
            />

            <div className="md:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <CustomerProfileFormInput
                    label="ชื่อ"
                    value={form.firstName}
                    onChange={(value) => onNameChange('firstName', String(value))}
                    placeholder="ระบุชื่อ"
                />
                <CustomerProfileFormInput
                    label="นามสกุล"
                    value={form.lastName}
                    onChange={(value) => onNameChange('lastName', String(value))}
                    placeholder="ระบุนามสกุล"
                />
            </div>

            <div className="space-y-2 lg:col-span-3">
                <label className="text-sm font-semibold text-gray-700">ประเภทลูกค้า</label>
                <div className="flex flex-wrap items-center gap-6 rounded-xl border border-gray-100 bg-gray-50/50 px-4 py-3">
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                        <input
                            type="radio"
                            checked={form.customerType === 'person'}
                            onChange={() => {
                                onFieldChange('customerType', 'person');
                                onFieldChange('organizationType', 'head-office');
                                onFieldChange('branchCode', '');
                            }}
                            className="h-4 w-4 text-orange-500 focus:ring-orange-500"
                        />
                        บุคคล
                    </label>
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                        <input
                            type="radio"
                            checked={form.customerType === 'company'}
                            onChange={() => onFieldChange('customerType', 'company')}
                            className="h-4 w-4 text-orange-500 focus:ring-orange-500"
                        />
                        นิติบุคคล
                    </label>
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer ml-4 border-l border-gray-200 pl-4">
                        <input
                            type="checkbox"
                            checked={form.isWholesale}
                            onChange={(event) => onFieldChange('isWholesale', event.target.checked)}
                            className="h-4 w-4 rounded text-orange-500 focus:ring-orange-500"
                        />
                        เป็นลูกค้าขายส่ง
                    </label>
                </div>
            </div>

            <CustomerProfileFormInput
                label="เลขประจำตัวผู้เสียภาษี"
                value={form.taxId}
                onChange={(value) => onFieldChange('taxId', String(value))}
                placeholder="Tax ID / ID Card"
            />

            <CustomerProfileLookupField
                label="รหัสบัญชีลูกหนี้"
                placeholder="เลือกรหัสบัญชีลูกหนี้"
                value={form.receivableAccountCode}
                valueKey="account_code"
                labelKey="account_name"
                onChange={(value) => onFieldChange('receivableAccountCode', value)}
                onSelect={(item) => onFieldChange('receivableAccountCode', String(item.account_code ?? ''))}
                columns={[
                    { key: 'account_code', label: 'รหัสบัญชี', width: '150px' },
                    { key: 'account_name', label: 'ชื่อบัญชีลูกหนี้' },
                ]}
                data={RECEIVABLE_ACCOUNT_LOOKUP_DATA}
                title="ค้นหารหัสบัญชีลูกหนี้"
            />

            {form.customerType === 'company' && (
                <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">ประเภทองค์กร</label>
                    <div className="space-y-2 rounded-xl border border-gray-100 bg-gray-50/50 p-3">
                        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                            <input
                                type="radio"
                                checked={form.organizationType === 'head-office'}
                                onChange={() => onFieldChange('organizationType', 'head-office')}
                                className="h-4 w-4 text-orange-500 focus:ring-orange-500"
                            />
                            สำนักงานใหญ่
                        </label>
                        <div className="flex items-center gap-2">
                            <label className="flex items-center gap-2 text-sm text-gray-700 whitespace-nowrap cursor-pointer">
                                <input
                                    type="radio"
                                    checked={form.organizationType === 'branch'}
                                    onChange={() => onFieldChange('organizationType', 'branch')}
                                    className="h-4 w-4 text-orange-500 focus:ring-orange-500"
                                />
                                สาขาที่
                            </label>
                            <input
                                value={form.branchCode}
                                onChange={(event) => onFieldChange('branchCode', event.target.value)}
                                placeholder="รหัสสาขา"
                                className={inputCls}
                                disabled={form.organizationType !== 'branch'}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    </section>
);

export default MainIdentitySection;

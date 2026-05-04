import { useState } from 'react';
import CustomerAddressTab from '../components/CustomerAddressTab';
import CustomerProfileSidebar from '../components/CustomerProfileSidebar';
import CustomerProfileTabs from '../components/CustomerProfileTabs';
import FinancialContactSection from '../components/FinancialContactSection';
import MainIdentitySection from '../components/MainIdentitySection';
import PersonalDetailsSection from '../components/PersonalDetailsSection';
import { customerProfileApi } from '../services/customerProfileApi';
import type { CustomerProfileForm, CustomerProfileTab } from '../types';
import { mapCustomerLookupToForm } from '../utils/customerLookupMapper';
import { calculateAgeFromBirthday } from '../utils/customerProfileUtils';

const CustomerProfilePage = () => {
    const [activeTab, setActiveTab] = useState<CustomerProfileTab>('history');
    const [form, setForm] = useState<CustomerProfileForm>(customerProfileApi.getInitialForm());

    const tabs: Array<{ id: CustomerProfileTab; label: string }> = [
        { id: 'history', label: 'ประวัติลูกค้า' },
        { id: 'address', label: 'ที่อยู่ลูกค้า' },
        { id: 'crm', label: 'ข้อมูลทั่วไป (CRM)' },
    ];

    const setField = <K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleBirthdayChange = (birthday: string) => {
        setForm((prev) => ({
            ...prev,
            birthday,
            age: calculateAgeFromBirthday(birthday),
        }));
    };

    const handleNameChange = (field: 'firstName' | 'lastName', value: string) => {
        setForm((prev) => {
            const nextFirstName = field === 'firstName' ? value : prev.firstName;
            const nextLastName = field === 'lastName' ? value : prev.lastName;

            return {
                ...prev,
                [field]: value,
                fullName: `${nextFirstName} ${nextLastName}`.trim(),
            };
        });
    };

    const handleCustomerSelect = (item: Record<string, unknown>) => {
        setForm((prev) => mapCustomerLookupToForm(prev, item));
    };

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            <div className="p-6 max-w-[1680px] mx-auto space-y-6">
                <CustomerProfileTabs activeTab={activeTab} tabs={tabs} onChange={setActiveTab} />

                {activeTab === 'address' ? (
                    <CustomerAddressTab />
                ) : (
                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_340px]">
                        <div className="space-y-6">
                            <MainIdentitySection
                                form={form}
                                onFieldChange={setField}
                                onNameChange={handleNameChange}
                                onCustomerSelect={handleCustomerSelect}
                            />

                            <PersonalDetailsSection 
                                form={form}
                                onFieldChange={setField}
                                onBirthdayChange={handleBirthdayChange}
                            />

                            <FinancialContactSection form={form} onFieldChange={setField} />
                        </div>

                        <CustomerProfileSidebar />
                    </div>
                )}
            </div>
        </div>
    );
};

export default CustomerProfilePage;

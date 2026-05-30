import { TbUsers } from "react-icons/tb";
import CustomerAddressTab from '../components/CustomerAddressTab';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import CustomerProfileCrmTab from '../components/CustomerProfileCrmTab';
import CustomerProfileSidebar from '../components/CustomerProfileSidebar';
import CustomerProfileTabs from '../components/CustomerProfileTabs';

import { PersonSearchBar, CompanySearchBar } from '../components/CustomerSearchBar';
import PersonCustomerForm from '../components/PersonCustomerForm';
import CompanyCustomerForm from '../components/CompanyCustomerForm';
import CreditHistoryTable from '../components/CreditHistoryTable';
import { ModalFrame } from '../../../../../components/ui/Modal';
import type { CustomerProfileTab } from '../types';
import { useCustomerAddressForm } from '../hooks/useCustomerAddressForm';
import { useCustomerProfilePage } from '../hooks/useCustomerProfilePage';

const CUSTOMER_PROFILE_TABS: Array<{ id: CustomerProfileTab; label: string }> = [
    { id: 'history', label: 'ประวัติลูกค้า' },
    { id: 'address', label: 'ที่อยู่ลูกค้า' },
    { id: 'crm', label: 'ข้อมูลทั่วไป (CRM)' },
];

// Entity tabs inlined to avoid a separate component file
const ENTITY_TABS = [
    { id: 'person', label: 'บุคคล' },
    { id: 'company', label: 'นิติบุคคล' },
];

// รับ prop `isModal` เพื่อซ่อน Header และ background เมื่อถูกเรียกจาก Modal
interface CustomerProfilePageProps {
    isModal?: boolean;
}

const CustomerProfilePage = ({ isModal = false }: CustomerProfilePageProps) => {
    const addressForm = useCustomerAddressForm();
    const {
        activeTab,
        entityTab,
        setActiveTab,
        setEntityTab,

        // CRM tab
        form,
        saving,
        setField,
        handleSave,

        // person tab
        personForm,
        personLoading,
        personSaving,
        personSearch,
        setPersonField,
        handlePersonBirthdayChange,
        handlePersonNameChange,
        handlePersonCustomerSelect,
        handlePersonSearch,
        handlePersonSearchReset,
        setPersonSearchField,

        // company tab
        companyForm,
        companyLoading,
        companySaving,
        companySearch,
        setCompanyField,
        handleCompanyCustomerSelect,
        handleCompanySearch,
        handleCompanySearchReset,
        setCompanySearchField,
    } = useCustomerProfilePage();

    const isPersonBusy = personLoading || personSaving;
    const isCompanyBusy = companyLoading || companySaving;

    const renderContent = () => {
        if (activeTab === 'address') {
            return <CustomerAddressTab addressForm={addressForm} />;
        }
        if (activeTab === 'crm') {
            return <CustomerProfileCrmTab form={form} onFieldChange={setField} onSave={handleSave} saving={saving} />;
        }
        return (
            <div className="space-y-4">
                {/* Sub-tabs: บุคคล / นิติบุคคล */}
                <div>
                    <div className="px-4 py-3">
                        <div role="tablist" aria-label="Customer entity tabs" className="inline-flex items-center gap-1 rounded-full bg-gray-100 p-1">
                            {ENTITY_TABS.map((tab) => {
                                const isActive = entityTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => setEntityTab(tab.id as any)}
                                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all focus:outline-none ${
                                            isActive
                                                ? 'bg-orange-50 text-orange-600 shadow-sm'
                                                : 'text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {entityTab === 'person' ? (
                    <div className="space-y-4">
                        <PersonSearchBar
                            search={personSearch}
                            onSearchChange={setPersonSearchField}
                            onSearch={handlePersonSearch}
                            onReset={handlePersonSearchReset}
                        />
                        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
                            <div className="space-y-4">
                                <PersonCustomerForm
                                    form={personForm}
                                    onFieldChange={setPersonField}
                                    onBirthdayChange={handlePersonBirthdayChange}
                                    onNameChange={handlePersonNameChange}
                                    onCustomerSelect={handlePersonCustomerSelect}
                                    disabled={isPersonBusy}
                                />
                                <CreditHistoryTable />
                            </div>
                            <CustomerProfileSidebar
                                addresses={addressForm.addresses}
                                addressOrder={addressForm.addressOrder}
                                onAddressOrderChange={addressForm.handleAddressOrderChange}
                                onOpenAddressCreate={addressForm.openCreateModal}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <CompanySearchBar
                            search={companySearch}
                            onSearchChange={setCompanySearchField}
                            onSearch={handleCompanySearch}
                            onReset={handleCompanySearchReset}
                        />
                        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
                            <div className="space-y-4">
                                <CompanyCustomerForm
                                    form={companyForm}
                                    onFieldChange={setCompanyField}
                                    onCustomerSelect={handleCompanyCustomerSelect}
                                    disabled={isCompanyBusy}
                                />
                                <CreditHistoryTable />
                            </div>
                            <CustomerProfileSidebar
                                addresses={addressForm.addresses}
                                addressOrder={addressForm.addressOrder}
                                onAddressOrderChange={addressForm.handleAddressOrderChange}
                                onOpenAddressCreate={addressForm.openCreateModal}
                            />
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // เมื่อถูกเรียกจาก Modal ให้ตัด Header และ background ออก เพื่อไม่ให้ซ้อนกัน
    if (isModal) {
        return (
            <div className="space-y-4">
                <CustomerProfileTabs activeTab={activeTab} tabs={CUSTOMER_PROFILE_TABS} onChange={setActiveTab} />

                {renderContent()}

                {addressForm.createModalOpen ? (
                    <ModalFrame
                        title="เพิ่มที่อยู่ลูกค้า"
                        subtitle="เลือกประเภทที่อยู่ในฟอร์มได้ทันที โดยระบบจะตั้งค่าตามรายการที่เปิดมาล่าสุดให้ก่อน"
                        maxWidth="7xl"
                        onClose={addressForm.closeCreateModal}
                    >
                        <CustomerAddressTab addressForm={addressForm} variant="modal" />
                    </ModalFrame>
                ) : null}
            </div>
        );
    }

    // แสดงผลแบบเต็มหน้า (default สำหรับ Route ปกติ)
    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            <div className="p-6 max-w-[1680px] mx-auto space-y-6">
                <SetupPageHeader title="โปรไฟล์ลูกค้า" subtitle="ค้นหาและจัดการข้อมูลลูกค้า" icon={TbUsers} />
                <CustomerProfileTabs activeTab={activeTab} tabs={CUSTOMER_PROFILE_TABS} onChange={setActiveTab} />

                {renderContent()}

                {addressForm.createModalOpen ? (
                    <ModalFrame
                        title="เพิ่มที่อยู่ลูกค้า"
                        subtitle="เลือกประเภทที่อยู่ในฟอร์มได้ทันที โดยระบบจะตั้งค่าตามรายการที่เปิดมาล่าสุดให้ก่อน"
                        maxWidth="7xl"
                        onClose={addressForm.closeCreateModal}
                    >
                        <CustomerAddressTab addressForm={addressForm} variant="modal" />
                    </ModalFrame>
                ) : null}
            </div>
        </div>
    );
};

export default CustomerProfilePage;

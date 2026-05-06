import { TbUsers } from 'react-icons/tb';
import CustomerAddressTab from '../components/CustomerAddressTab';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import CustomerProfileCrmTab from '../components/CustomerProfileCrmTab';
import CustomerProfileSidebar from '../components/CustomerProfileSidebar';
import CustomerProfileTabs from '../components/CustomerProfileTabs';
import FinancialContactSection from '../components/FinancialContactSection';
import MainIdentitySection from '../components/MainIdentitySection';
import PersonalDetailsSection from '../components/PersonalDetailsSection';
import { ModalFrame } from '../../../../../components/ui/Modal';
import type { CustomerProfileTab } from '../types';
import { useCustomerAddressForm } from '../hooks/useCustomerAddressForm';
import { useCustomerProfilePage } from '../hooks/useCustomerProfilePage';

const CUSTOMER_PROFILE_TABS: Array<{ id: CustomerProfileTab; label: string }> = [
    { id: 'history', label: 'ประวัติลูกค้า' },
    { id: 'address', label: 'ที่อยู่ลูกค้า' },
    { id: 'crm', label: 'ข้อมูลทั่วไป (CRM)' },
];

const CustomerProfilePage = () => {
    const addressForm = useCustomerAddressForm();
    const {
        activeTab,

        form,
        handleBirthdayChange,
        handleCustomerSelect,
        handleSave,
        handleNameChange,
        loading,
        saving,
        setActiveTab,
        setField,
    } = useCustomerProfilePage();

    const isBusy = loading || saving;

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            <div className="p-6 max-w-[1680px] mx-auto space-y-6">
                <SetupPageHeader title="โปรไฟล์ลูกค้า" subtitle="ค้นหาและจัดการข้อมูลลูกค้า" icon={TbUsers} />
                <CustomerProfileTabs activeTab={activeTab} tabs={CUSTOMER_PROFILE_TABS} onChange={setActiveTab} />

                {activeTab === 'address' ? (
                    <CustomerAddressTab addressForm={addressForm} />
                ) : activeTab === 'crm' ? (
                    <CustomerProfileCrmTab form={form} onFieldChange={setField} onSave={handleSave} saving={saving} />
                ) : (
                    <div className="space-y-6">

                        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_340px]">
                            <div className={`space-y-6 ${isBusy ? 'pointer-events-none opacity-80' : ''}`}>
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

                            <CustomerProfileSidebar
                                addresses={addressForm.addresses}
                                addressOrder={addressForm.addressOrder}
                                onAddressOrderChange={addressForm.handleAddressOrderChange}
                                onOpenAddressCreate={addressForm.openCreateModal}
                            />
                        </div>
                    </div>
                )}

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

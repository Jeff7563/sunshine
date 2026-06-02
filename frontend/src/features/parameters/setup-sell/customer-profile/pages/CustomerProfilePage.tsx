import { TbUsers } from "react-icons/tb";
import CustomerAddressTab from "../components/CustomerAddressTab";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import CustomerProfileCrmTab from "../components/CustomerProfileCrmTab";
import CustomerProfileSidebar from "../components/CustomerProfileSidebar";
import CustomerProfileStepper from "../components/CustomerProfileStepper";

import {
  PersonSearchBar,
  CompanySearchBar,
} from "../components/CustomerSearchBar";
import PersonCustomerForm from "../components/PersonCustomerForm";
import CompanyCustomerForm from "../components/CompanyCustomerForm";
import CreditHistoryTable from "../components/CreditHistoryTable";
import { ModalFrame } from "../../../../../components/ui/Modal";
import { useCustomerAddressForm } from "../hooks/useCustomerAddressForm";
import { useCustomerProfilePage } from "../hooks/useCustomerProfilePage";

// Entity tabs inlined to avoid a separate component file
const ENTITY_TABS = [
  { id: "person", label: "บุคคล" },
  { id: "company", label: "นิติบุคคล" },
];

const buildAddressValidationContext = (
  addressForm: ReturnType<typeof useCustomerAddressForm>,
) => ({
  currentAddress: addressForm.current,
  selectedOrderKey: addressForm.selectedOrderKey,
});

type CustomerProfilePageProps = {
  isModal?: boolean;
};

export default function CustomerProfilePage({
  isModal = false,
}: CustomerProfilePageProps) {
  const addressForm = useCustomerAddressForm();
  const {
    activeTab,
    entityTab,
    handleTabChange,
    setEntityTab,
    completedSteps,

    // CRM tab
    form,
    saving,
    setField,
    handleSave,

    // person tab
    personForm,
    personLoading,
    personSaving,
    personValidationErrors,
    personIdCardAvatarUrl,
    personReadingCard,
    personReaderStatus,
    personCheckingReaderStatus,
    personSearch,
    setPersonField,
    handlePersonBirthdayChange,
    handlePersonNameChange,
    handlePersonCheckReaderStatus,
    handlePersonReadThaiIdCard,
    handlePersonCustomerSelect,
    handlePersonSearch,
    handlePersonSearchReset,
    setPersonSearchField,
    customerLookupData,
    customerPrefixOptions,
    customerGroupOptions,
    customerGradeOptions,

    // company tab
    companyForm,
    companyLoading,
    companySaving,
    companyValidationErrors,
    companySearch,
    setCompanyField,
    handleCompanyNameChange,
    handleCompanyCustomerSelect,
    handleCompanySearch,
    handleCompanySearchReset,
    setCompanySearchField,
  } = useCustomerProfilePage();

  const isPersonBusy = personLoading || personSaving;
  const isCompanyBusy = companyLoading || companySaving;

  const currentForm = entityTab === "person" ? personForm : companyForm;

  const handleReadThaiIdCard = async () => {
    const card = await handlePersonReadThaiIdCard();
    if (card?.address) {
      addressForm.applyThaiIdCardAddress(card.address);
    }
  };

  const idCardData = {
    idNumber: entityTab === "company" ? currentForm.taxId : currentForm.cardNumber,
    firstNameEN: currentForm.firstName,
    lastNameEN: currentForm.lastName,
    birthDateEN: currentForm.birthday,
    addressEN: currentForm.idCardAddress,
    issueDateEN: currentForm.cardIssuedDate,
    govOfficerEN: currentForm.issuedBy,
    expiryDateEN: currentForm.cardExpiryDate,
    avatarUrl: entityTab === "person" ? personIdCardAvatarUrl : "",
  };

  const renderContent = () => {
    if (activeTab === "address") {
      return (
        <CustomerAddressTab
          addressForm={addressForm}
          onNext={() =>
            handleTabChange("crm", buildAddressValidationContext(addressForm))
          }
        />
      );
    }
    if (activeTab === "crm") {
      return (
        <CustomerProfileCrmTab
          form={form}
          onFieldChange={setField}
          onSave={() => handleSave(buildAddressValidationContext(addressForm))}
          saving={saving}
        />
      );
    }
    return (
      <div className="space-y-4">
        {/* Sub-tabs: บุคคล / นิติบุคคล */}
        <div>
          <div className="px-4 py-3">
            <div
              role="tablist"
              aria-label="Customer entity tabs"
              className="inline-flex items-center gap-1 rounded-full bg-gray-100 p-1"
            >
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
                        ? "bg-orange-50 text-orange-600 shadow-sm"
                        : "text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {entityTab === "person" ? (
          <div className="space-y-4">
            <PersonSearchBar
              search={personSearch}
              customerGroupOptions={customerGroupOptions}
              customerGradeOptions={customerGradeOptions}
              onSearchChange={setPersonSearchField}
              onSearch={handlePersonSearch}
              onReset={handlePersonSearchReset}
            />

            <CustomerProfileSidebar
                addresses={addressForm.addresses}
                addressOrder={addressForm.addressOrder}
                onAddressOrderChange={addressForm.handleAddressOrderChange}
                onOpenAddressCreate={addressForm.openCreateModal}
                idCardData={idCardData}
              />

            {/* <div className="grid grid-cols-1 gap-4 xl:grid-cols-[340px_1fr]"> */}
              <div className="space-y-4">
                <PersonCustomerForm
                  form={personForm}
                  customerLookupData={customerLookupData}
                  customerPrefixOptions={customerPrefixOptions}
                  customerGroupOptions={customerGroupOptions}
                  customerGradeOptions={customerGradeOptions}
                  errors={personValidationErrors}
                  onFieldChange={setPersonField}
                  onBirthdayChange={handlePersonBirthdayChange}
                  onNameChange={handlePersonNameChange}
                  onCheckReaderStatus={handlePersonCheckReaderStatus}
                  onReadThaiIdCard={handleReadThaiIdCard}
                  onCustomerSelect={handlePersonCustomerSelect}
                  onNext={() => handleTabChange("address")}
                  disabled={isPersonBusy}
                  readingCard={personReadingCard}
                  checkingReaderStatus={personCheckingReaderStatus}
                  readerStatus={personReaderStatus}
                />
                <CreditHistoryTable />
              </div>
            {/* </div> */}
          </div>
        ) : (
          <div className="space-y-4">
            <CompanySearchBar
              search={companySearch}
              customerGroupOptions={customerGroupOptions}
              customerGradeOptions={customerGradeOptions}
              onSearchChange={setCompanySearchField}
              onSearch={handleCompanySearch}
              onReset={handleCompanySearchReset}
            />

            <CustomerProfileSidebar
                addresses={addressForm.addresses}
                addressOrder={addressForm.addressOrder}
                onAddressOrderChange={addressForm.handleAddressOrderChange}
                onOpenAddressCreate={addressForm.openCreateModal}
                idCardData={idCardData}
              />
            {/* <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]"> */}
              <div className="space-y-4">
                <CompanyCustomerForm
                  form={companyForm}
                  customerLookupData={customerLookupData}
                  customerGroupOptions={customerGroupOptions}
                  customerGradeOptions={customerGradeOptions}
                  errors={companyValidationErrors}
                  onFieldChange={setCompanyField}
                  onNameChange={handleCompanyNameChange}
                  onCustomerSelect={handleCompanyCustomerSelect}
                  onNext={() => handleTabChange("address")}
                  disabled={isCompanyBusy}
                />
                <CreditHistoryTable />
              </div>
            {/* </div> */}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={isModal ? "bg-transparent" : "min-h-screen bg-gray-50/50 pb-20"}>
      <div className={isModal ? "space-y-6" : "p-6 max-w-[1680px] mx-auto space-y-6"}>
        {!isModal ? (
          <SetupPageHeader
            title="โปรไฟล์ลูกค้า"
            subtitle="ค้นหาและจัดการข้อมูลลูกค้า"
            icon={TbUsers}
          />
        ) : null}
        <CustomerProfileStepper
          activeTab={activeTab}
          onStepClick={(step) => {
            if (step.id !== "save") {
              handleTabChange(
                step.id as any,
                buildAddressValidationContext(addressForm),
              );
            }
          }}
          completedSteps={completedSteps}
        />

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
}

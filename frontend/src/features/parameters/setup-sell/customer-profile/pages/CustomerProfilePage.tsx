import { TbUsers } from "react-icons/tb";
import CustomerAddressTab from "../components/address/CustomerAddressTab";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import CustomerProfileSidebar from "../components/layout/CustomerProfileSidebar";
import CustomerProfileStepper from "../components/layout/CustomerProfileStepper";

import { BodyText } from "@/components";

import {
  PersonSearchBar,
  CompanySearchBar,
} from "../components/search/CustomerSearchBar";
import PersonCustomerForm from "../components/forms/PersonCustomerForm";
import CompanyCustomerForm from "../components/forms/CompanyCustomerForm";
import CreditHistoryTable from "../components/tables/CreditHistoryTable";
import { ModalFrame } from "../../../../../components/ui/Modal";
import CustomerSalesInfoTab from "../components/sales/CustomerSalesInfoTab";
import NotifySave from "@/components/notifysave/NotifySave";
<<<<<<< HEAD
import CustomerProfileConfirmModal from "../components/modals/CustomerProfileConfirmModal";
=======
import CustomerProfileConfirmModal from '../components/modals/CustomerProfileConfirmModal';
>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50
import { useCustomerAddressForm } from "@/regionAPI/ctm/ctm_customers";
import { useCustomerProfilePage } from "@/regionAPI/ctm/ctm_customers";
import { useCtmPartyType } from "@/regionAPI/ctm";
import type { CustomerEntityTab } from "@/regionAPI/ctm/ctm_customers";

const TARGET_PARTY_CODES = ["IND", "CORP"];

const buildAddressValidationContext = (
  addressForm: ReturnType<typeof useCustomerAddressForm>,
) => ({
  currentAddress: addressForm.current,
  selectedOrderKey: addressForm.selectedOrderKey,
});

const buildAddressPreviewMap = (addressForm: ReturnType<typeof useCustomerAddressForm>) => {
  const addressMap: Record<string, any> = {};
  addressForm.addressOrder.forEach((order) => {
    const addr = addressForm.addresses.find((a) => a.id === order.addressId);
    if (addr) addressMap[order.label] = addr;
  });
  return addressMap;
};

type CustomerProfilePageProps = {
  isModal?: boolean;
  showSalesLevel?: boolean;
};

export default function CustomerProfilePage({
  isModal = false,
  showSalesLevel = false,
}: CustomerProfilePageProps) {
  const { data: partyTypes } = useCtmPartyType();
  const addressForm = useCustomerAddressForm();
  const {
    activeTab,
    entityTab,
    handleTabChange,
    setEntityTab,
    completedSteps,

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
    isPersonFormValid,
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
    customerNationalityLookupData,
    customerCountryLookupData,
    customerCardTypeOptions,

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
    handlePersonSave,
    handleCompanySave,
    validateAllTabs,
    personProfileId,
    companyProfileId,
  } = useCustomerProfilePage();

  const isPersonBusy = personLoading || personSaving;
  const isCompanyBusy = companyLoading || companySaving;

  const currentForm = entityTab === "IND" ? personForm : companyForm;

  const handleReadThaiIdCard = async () => {
    const card = await handlePersonReadThaiIdCard();
    if (card?.address) {
      addressForm.applyThaiIdCardAddress(card.address);
    }
  };

  const makeSaveWithAddress = (save: () => Promise<number | null>, getForm: () => typeof personForm) =>
    async (): Promise<boolean> => {
      const id = await save();
      if (id == null) return false;
      try {
        const phone = getForm().phone;
        if (phone) addressForm.setField('phone', phone);
        await addressForm.persistToServer(id, addressForm.deletedDbIds);
      } catch {
        // address save failed silently — customer profile already saved
      }
      return true;
    };

  const idCardData = {
    idNumber: entityTab === "CORP" ? currentForm.taxId : currentForm.cardNumber,
    cardType: currentForm.cardType,
    firstNameEN: currentForm.firstName,
    lastNameEN: currentForm.lastName,
    birthDateEN: currentForm.birthday,
    addressEN: currentForm.idCardAddress,
    issueDateEN: currentForm.cardIssuedDate,
    govOfficerEN: currentForm.issuedBy,
    expiryDateEN: currentForm.cardExpiryDate,
    avatarUrl: entityTab === "IND" ? personIdCardAvatarUrl : "",
  };

  const savePersonWithAddress = makeSaveWithAddress(handlePersonSave, () => personForm);
  const saveCompanyWithAddress = makeSaveWithAddress(handleCompanySave, () => companyForm);

  const handlePersonSelectWithAddress = async (item: Record<string, unknown>) => {
    await handlePersonCustomerSelect(item);
    const id = personProfileId;
    if (id != null) {
      const addresses = await addressForm.loadFromServer(id).catch(() => []);
      const phone = addresses?.[0]?.phone;
      if (phone) setPersonField('phone', phone);
    }
  };

  const handleCompanySelectWithAddress = async (item: Record<string, unknown>) => {
    await handleCompanyCustomerSelect(item);
    const id = companyProfileId;
    if (id != null) {
      const addresses = await addressForm.loadFromServer(id).catch(() => []);
      const phone = addresses?.[0]?.phone;
      if (phone) setCompanyField('phone', phone);
    }
  };

  const renderContent = () => {
    const previewAddresses = buildAddressPreviewMap(addressForm);

    if (activeTab === "address") {
      return (
        <div className="space-y-4">
          <CustomerAddressTab
            addressForm={addressForm}
            onNext={
              showSalesLevel
                ? () =>
                    handleTabChange(
                      "salesInfo",
                      buildAddressValidationContext(addressForm)
                    )
                : undefined
            }
          />

          {!showSalesLevel ? (
            <NotifySave
              editingId={entityTab === "IND" ? personProfileId : companyProfileId}
              onCancel={() => handleTabChange("history")}
              onSubmit={entityTab === "IND" ? savePersonWithAddress : saveCompanyWithAddress}
              formData={entityTab === "IND" ? personForm : companyForm}
              ConfirmModalComponent={CustomerProfileConfirmModal}
              onBeforeSubmit={() => {
                const ok = validateAllTabs(buildAddressValidationContext(addressForm));
                if (!ok) return false;
                return {
                  __type: "customerProfilePreview",
                  entityTab,
                  form: entityTab === "IND" ? personForm : companyForm,
                  addresses: previewAddresses,
                  showSalesLevel: false,
                };
              }}
              disabled={Boolean(entityTab === "IND" ? personSaving : companySaving)}
            />
          ) : null}
        </div>
      );
    }
    if (activeTab === "salesInfo") {
      return (
        <CustomerSalesInfoTab
          editingId={entityTab === "IND" ? personProfileId : companyProfileId}
          entityTab={entityTab}
          onCancel={() => handleTabChange("address")}
          onSubmit={entityTab === "IND" ? savePersonWithAddress : saveCompanyWithAddress}
          formData={entityTab === "IND" ? personForm : companyForm}
          previewAddresses={previewAddresses}
          saving={entityTab === "IND" ? personSaving : companySaving}
          showSalesLevel={showSalesLevel}
        />
      );
    }
    return (
      <div className="space-y-4">
        {/* Sub-tabs: Dynamic party types from API */}
        <div>
          <div className="px-4 py-3">
            <div
              role="tablist"
              aria-label="Customer entity tabs"
              className="inline-flex items-center gap-1 rounded-full bg-gray-100 p-1"
            >
              {TARGET_PARTY_CODES.map((code) => {
                const pt = partyTypes.find((p) => p.code === code);
                if (!pt) return null;
                const isActive = entityTab === code;
                return (
                  <button
                    key={code}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setEntityTab(code as CustomerEntityTab)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-all focus:outline-none ${
                      isActive
                        ? "bg-primary-50 text-primary-600 shadow-sm"
                        : "text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    <BodyText as="span" className={isActive ? 'font-semibold text-primary-600' : 'text-gray-600 font-semibold'}>
                      {pt.name}
                    </BodyText>
                  </button>
                );
              }).filter(Boolean)}
            </div>
          </div>
        </div>

        {entityTab === "IND" ? (
          <div className="space-y-4">
            <PersonSearchBar
              search={personSearch}
              customerGroupOptions={customerGroupOptions}
              customerGradeOptions={customerGradeOptions}
              onSearchChange={setPersonSearchField}
              onSearch={handlePersonSearch}
              onReset={handlePersonSearchReset}
            />

            <div className="flex flex-col gap-6">
              <CustomerProfileSidebar
                idCardData={idCardData}
                onCheckReaderStatus={handlePersonCheckReaderStatus}
                onReadThaiIdCard={handleReadThaiIdCard}
                readingCard={personReadingCard}
                checkingReaderStatus={personCheckingReaderStatus}
                readerStatus={personReaderStatus}
                showReaderActions={personForm.cardType === "THAICARD"}
                disabled={isPersonBusy}
              />

              <div className="space-y-4">
                <PersonCustomerForm
                  form={personForm}
                  customerLookupData={customerLookupData}
                  customerPrefixOptions={customerPrefixOptions}
                  customerGroupOptions={customerGroupOptions}
                  customerGradeOptions={customerGradeOptions}
                  customerNationalityLookupData={customerNationalityLookupData}
                  customerCountryLookupData={customerCountryLookupData}
                  customerCardTypeOptions={customerCardTypeOptions}
                  errors={personValidationErrors}
                  onFieldChange={setPersonField}
                  onBirthdayChange={handlePersonBirthdayChange}
                  onNameChange={handlePersonNameChange}
                  onCustomerSelect={handlePersonSelectWithAddress}
                  onNext={() => handleTabChange("address")}
                  canProceed={isPersonFormValid}
                  disabled={isPersonBusy}
                />
                <CreditHistoryTable />
              </div>
            </div>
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

            <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
              <CustomerProfileSidebar
                idCardData={idCardData}
                showReaderActions={false}
              />
              <div className="space-y-4 min-w-0">
                <CompanyCustomerForm
                  form={companyForm}
                  customerLookupData={customerLookupData}
                  customerGroupOptions={customerGroupOptions}
                  customerGradeOptions={customerGradeOptions}
                  errors={companyValidationErrors}
                  onFieldChange={setCompanyField}
                  onNameChange={handleCompanyNameChange}
                  onCustomerSelect={handleCompanySelectWithAddress}
                  onNext={() => handleTabChange("address")}
                  disabled={isCompanyBusy}
                />
                <CreditHistoryTable />
              </div>
            </div>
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
            handleTabChange(
              step.id as any,
              buildAddressValidationContext(addressForm),
            );
          }}
          completedSteps={completedSteps}
          showSalesLevel={showSalesLevel}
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

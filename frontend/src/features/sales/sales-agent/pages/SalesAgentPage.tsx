import { useSalesAgent } from '../hooks/useSalesAgent';
import { SalesAgentForm } from '../components/SalesAgent/SalesAgentForm';
import { useNavigate } from 'react-router-dom';

const SalesAgentPage = () => {
  const navigate = useNavigate();
  const {
    formData,
    setField,
    activeTab,
    setActiveTab,
    handleSave,
    paymentItems,
    activeBranches,
    importExcelRef,
    handleExcelImportChange,
    // Lookups
    branchLookupData,
    bookingLookupData,
    quotationLookupData,
    customerLookupData,
    prefixLookupData,
    chassisLookupData,
    licensePlateLookupData,
    paymentMethodLookupData,
    salespersonLookupData,
    salesActivityLookupData,
    referrerLookupData,
    modalState,
    setModalOpen,
  } = useSalesAgent();

  const lookups = {
    branchLookupData, bookingLookupData, quotationLookupData, customerLookupData,
    prefixLookupData, chassisLookupData, licensePlateLookupData, paymentMethodLookupData,
    salespersonLookupData, salesActivityLookupData, referrerLookupData
  };

  return (
    <div className="relative min-h-0">
      <SalesAgentForm
        formData={formData}
        setField={setField}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        paymentItems={paymentItems}
        importExcelRef={importExcelRef}
        handleExcelImportChange={handleExcelImportChange}
        modalStates={modalState}
        setModalOpen={setModalOpen}
        handleSave={handleSave}
        setIsFormOpen={() => navigate('/sales/order/dashboard')}
        lookups={lookups}
        activeBranches={activeBranches}
      />
    </div>
  );
};

export default SalesAgentPage;
import { useSalesAgent } from '../hooks/useSalesAgent';
import { SalesAgentDashboard } from '../components/SalesAgent/SalesAgentDashboard';
import { SalesAgentForm } from '../components/SalesAgent/SalesAgentForm';

const SalesAgentPage = () => {
  const {
    formData,
    setField,
    activeTab,
    setActiveTab,
    searchTerm,
    setSearchTerm,
    openNew,
    openEdit,
    handleSave,
    handleDelete,
    handleComplete,
    currentPage,
    pageSize,
    paginatedItems,
    totalItems,
    setCurrentPage,
    setPageSize,
    filteredItems,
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

    isFormOpen,
    setIsFormOpen,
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
      {isFormOpen ? (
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
          setIsFormOpen={setIsFormOpen}
          lookups={lookups}
          activeBranches={activeBranches}
        />
      ) : (
        <SalesAgentDashboard
          filteredItems={filteredItems}
          paginatedItems={paginatedItems}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={totalItems}
          setCurrentPage={setCurrentPage}
          setPageSize={setPageSize}
          onNew={() => { openNew(); setIsFormOpen(true); setActiveTab('customer'); }}
          onEdit={(id) => { openEdit(id); setIsFormOpen(true); setActiveTab('customer'); }}
          onComplete={handleComplete}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
};

export default SalesAgentPage;
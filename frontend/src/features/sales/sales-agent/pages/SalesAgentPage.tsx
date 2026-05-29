import React from 'react';
import { useSalesAgent } from '../hooks/useSalesAgent';
import { SalesAgentDashboard } from '../components/SalesAgent/SalesAgentDashboard';
import { SalesAgentForm } from '../components/SalesAgent/SalesAgentForm';
import { PageHeader } from '../../../stock/components';

const SalesAgentPage = () => {
  const {
    formData,
    setField,
    resetForm,
    activeTab,
    setActiveTab,
    editingId,
    searchTerm,
    setSearchTerm,
    selectedOrderId,
    setSelectedOrderId,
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
    updatePaymentItem,
    removePaymentItem,
    calculateItemTotals,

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
    <>
      {!isFormOpen ? (
        <div className="relative min-h-0 bg-gray-50/30 rounded-3xl p-6">
          <div className="mt-6">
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
          </div>
        </div>
      ) : (
        <SalesAgentForm
          formData={formData}
          setField={setField}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          paymentItems={paymentItems}
          importExcelRef={importExcelRef}
          handleExcelImportChange={handleExcelImportChange}
          updatePaymentItem={updatePaymentItem}
          removePaymentItem={removePaymentItem}
          calculateItemTotals={calculateItemTotals}
          modalStates={modalState}
          setModalOpen={setModalOpen}
          handleSave={handleSave}
          setIsFormOpen={setIsFormOpen}
          lookups={lookups}
          activeBranches={activeBranches}
        />
      )}
    </>
  );
};

export default SalesAgentPage;
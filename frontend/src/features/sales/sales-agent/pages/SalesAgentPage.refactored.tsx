/**
 * ============================================================
 * หน้า SalesAgent หลัก (ที่ปรับปรุงแล้ว)
 * ============================================================
 * Main SalesAgentPage refactored into modular components
 * All data binding remains the same, but code is better organized
 */

import { useState } from 'react';
import { useSalesAgent } from '../hooks/useSalesAgent';
import { FormView } from './SalesAgent.FormView';
import { DashboardView } from './SalesAgent.DashboardView';
import { ViewMode } from './SalesAgent.constants';
import { ScrollToTop } from '../../../stock/components';

/**
 * SalesAgentPage - หน้าหลักที่จัดการมุมมองแดชบอร์ดและแบบฟอร์ม
 * 
 * โครงสร้าง:
 * - ใช้ hook useSalesAgent สำหรับจัดการข้อมูลและสถานะ
 * - เลือกระหว่างมุมมองแดชบอร์ด (dashboard) และแบบฟอร์ม (agent_form)
 * - ส่วนประกอบแต่ละส่วนแยกออกเป็นไฟล์ต่างหาก
 */
const SalesAgentPage = () => {
  // ─── ข้อมูลจาก Hook ───────────────────────────────────
  const {

    formData,
    setField,
    activeTab,
    setActiveTab,
    editingId,
    searchTerm,
    setSearchTerm,
    selectedOrderId,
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
    branchModalOpen,
    setBranchModalOpen,
    bookingModalOpen,
    setBookingModalOpen,
    quotationModalOpen,
    setQuotationModalOpen,
    customerModalOpen,
    setCustomerModalOpen,
    prefixModalOpen,
    setPrefixModalOpen,
    chassisModalOpen,
    setChassisModalOpen,
    licensePlateModalOpen,
    setLicensePlateModalOpen,
    paymentMethodModalOpen,
    setPaymentMethodModalOpen,
    salespersonModalOpen,
    setSalespersonModalOpen,
    salesActivityModalOpen,
    setSalesActivityModalOpen,
    referrerModalOpen,
    setReferrerModalOpen,
    inquiryRows,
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
  } = useSalesAgent();

  // ─── สถานะมุมมอง ───────────────────────────────────────
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');

  // ─── Wrapper สำหรับการกระทำ ───────────────────────────

  /**
   * สร้างรายการใหม่และเปลี่ยนไปยังมุมมองแบบฟอร์ม
   */
  const handleNew = () => {
    openNew();
    setViewMode('agent_form');
    setActiveTab('customer');
  };

  /**
   * แก้ไขรายการที่เลือกและเปลี่ยนไปยังมุมมองแบบฟอร์ม
   */
  const handleEdit = (id: number) => {
    openEdit(id);
    setViewMode('agent_form');
    setActiveTab('customer');
  };

  /**
   * บันทึกและกลับไปยังมุมมองแดชบอร์ด
   */
  const handleSubmit = () => {
    handleSave();
    setViewMode('dashboard');
  };

  /**
   * ย้อนกลับไปยังมุมมองแดชบอร์ด
   */
  const handleBack = () => {
    setViewMode('dashboard');
  };

  // ─── Render ───────────────────────────────────────────

  return (
    <div className="relative min-h-0">
      {/* ─── มุมมองแดชบอร์ด ─── */}
      {viewMode === 'dashboard' && (
        <DashboardView
          filteredItems={filteredItems}
          paginatedItems={paginatedItems}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={totalItems}
          setCurrentPage={setCurrentPage}
          setPageSize={setPageSize}
          onNew={handleNew}
          onEdit={handleEdit}
          onComplete={handleComplete}
          onDelete={handleDelete}
        />
      )}

      {/* ─── มุมมองแบบฟอร์ม ─── */}
      {viewMode === 'agent_form' && (
        <FormView
          formData={formData}
          setField={setField as any}
          activeTab={activeTab as any}
          setActiveTab={(tab) => setActiveTab(tab as any)}
          editingId={editingId}
          inquiryRows={inquiryRows}
          selectedOrderId={selectedOrderId}
          activeBranches={activeBranches}
          paymentItems={paymentItems}
          importExcelRef={importExcelRef}
          handleExcelImportChange={handleExcelImportChange}
          // Modal states
          branchModalOpen={branchModalOpen}
          setBranchModalOpen={setBranchModalOpen}
          bookingModalOpen={bookingModalOpen}
          setBookingModalOpen={setBookingModalOpen}
          
          
          customerModalOpen={customerModalOpen}
          setCustomerModalOpen={setCustomerModalOpen}
          prefixModalOpen={prefixModalOpen}
          setPrefixModalOpen={setPrefixModalOpen}
          
          
          
          
          paymentMethodModalOpen={paymentMethodModalOpen}
          setPaymentMethodModalOpen={setPaymentMethodModalOpen}
          salespersonModalOpen={salespersonModalOpen}
          setSalespersonModalOpen={setSalespersonModalOpen}
          salesActivityModalOpen={salesActivityModalOpen}
          setSalesActivityModalOpen={setSalesActivityModalOpen}
          referrerModalOpen={referrerModalOpen}
          setReferrerModalOpen={setReferrerModalOpen}
          // Lookup data
          branchLookupData={branchLookupData}
          bookingLookupData={bookingLookupData}
          
          customerLookupData={customerLookupData}
          prefixLookupData={prefixLookupData}
          
          
          paymentMethodLookupData={paymentMethodLookupData}
          salespersonLookupData={salespersonLookupData}
          salesActivityLookupData={salesActivityLookupData}
          referrerLookupData={referrerLookupData}
          // Actions
          onSave={handleSubmit}
          onBack={handleBack}
          onNewRecord={handleNew}
          onEdit={handleEdit}
        />
      )}

      {/* Scroll to top button */}
      <ScrollToTop />
    </div>
  );
};

export default SalesAgentPage;

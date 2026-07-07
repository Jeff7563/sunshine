import { useState } from 'react';
import Swal from 'sweetalert2';
import { useCustomer } from '@/regionAPI/sl/sl_sales_customer/hooks/Usecustomer';
import { useCustomerForm } from '@/regionAPI/sl/sl_sales_customer/hooks/useCustomerForm';
import { CustomerHeader } from '../components/CustomerHeader';
import { CustomerSummaryCards } from '../components/CustomerSummaryCards';
import { CustomerTable } from '../components/CustomerTable';
import { CustomerFormModal } from '../components/CustomerFormModal/CustomerFormModal';
import { CustomerLookupModals } from '../components/CustomerFormModal/CustomerLookupModals';
import { usePagination } from '@/components/pagination';
import { formatDateBuddhist as formatDate } from '@/utils/core/format';

const CustomerPage = () => {
  const {
    filteredItems,
    searchTerm,
    setSearchTerm,
    addItem,
    updateItem,
    deleteItem
  } = useCustomer();

  const {
    isFormOpen, setIsFormOpen,
    activeTab, setActiveTab,
    selectedCustomerId, setSelectedCustomerId,
    formData, set,
    modals, setModal,
    imageInputRef,
    resetForm, openNew, openEdit, handleSubmit, handleImageUpload
  } = useCustomerForm(filteredItems, addItem, updateItem);

  const [pageSize, setPageSize] = useState(10);
  const { currentPage, pagedItems: paginatedItems, totalItems, setCurrentPage } =
    usePagination({ items: filteredItems, pageSize });

  const inquiryRows = filteredItems.map((item) => ({
    ...item,
    registered_date_display: formatDate(item.registered_date),
    full_name: `${item.prefix}${item.first_name} ${item.last_name}`,
  }));

  const handleDelete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการระงับลูกค้า',
      text: 'ต้องการระงับการใช้งานลูกค้ารายนี้?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'ระงับ',
      cancelButtonText: 'ยกเลิก',
    });
    if (r.isConfirmed) {
      deleteItem(id);
      Swal.fire('ระงับแล้ว', '', 'success');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <CustomerHeader onOpenNew={openNew} />
      <CustomerSummaryCards
        totalCount={totalItems}
        activeCount={filteredItems.filter(i => i.status === 'active').length}
        vipCount={filteredItems.filter(i => i.customer_grade === 'A').length}
      />
      <CustomerTable
        inquiryRows={inquiryRows}
        paginatedItems={paginatedItems}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        selectedCustomerId={selectedCustomerId}
        setSelectedCustomerId={setSelectedCustomerId}
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={totalItems}
        setCurrentPage={setCurrentPage}
        setPageSize={setPageSize}
        onOpenEdit={openEdit}
        onDelete={handleDelete}
      />
      
      <CustomerFormModal
        isFormOpen={isFormOpen} setIsFormOpen={setIsFormOpen}
        activeTab={activeTab} setActiveTab={setActiveTab}
        formData={formData} set={set}
        imageInputRef={imageInputRef} handleImageUpload={handleImageUpload}
        modals={modals} setModal={setModal}
        resetForm={resetForm} openEdit={openEdit} handleSubmit={handleSubmit}
        inquiryRows={inquiryRows} selectedCustomerId={selectedCustomerId}
      />

      <CustomerLookupModals modals={modals} setModal={setModal} set={set} />
    </div>
  );
};

export default CustomerPage;

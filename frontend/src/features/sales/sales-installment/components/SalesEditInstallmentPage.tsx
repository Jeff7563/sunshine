import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import SalesEditInstallmentModal, { ContractFormData } from './SalesEditInstallment';


const SalesEditInstallmentPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const contractId = searchParams.get('id') ? Number(searchParams.get('id')) : undefined;
  const [isModalOpen, setIsModalOpen] = useState(true);

  // Close modal and go back
  const handleClose = () => {
    setIsModalOpen(false);
    navigate('/sales/installment/contract');
  };

  // Handle save from modal
  const handleSave = (data: ContractFormData) => {
    // TODO: Replace mock save with real API call
    console.log('Save contract data:', data);
  };

  return (
    <div className="min-h-screen">
      <SalesEditInstallmentModal
        open={isModalOpen}
        onClose={handleClose}
        contractId={contractId}
        onSave={handleSave}
      />
    </div>
  );
};

export default SalesEditInstallmentPage;
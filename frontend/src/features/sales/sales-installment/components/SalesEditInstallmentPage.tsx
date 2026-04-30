import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import SalesEditInstallmentModal from './SalesEditInstallment';
import type { SalesInstallmentContractFormData } from '../type';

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
  const handleSave = (data: SalesInstallmentContractFormData) => {
    // TODO: Call API to save data
    console.log('Save contract data:', data);
  };

  // Auto open modal when page loads
  useEffect(() => {
    setIsModalOpen(true);
  }, []);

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
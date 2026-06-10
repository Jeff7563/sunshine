import React from 'react';
import { useNavigate } from 'react-router-dom';
import { QuotationForm } from '../components/QuotationForm';

export default function QuotationPage() {
  const navigate = useNavigate();

  const handleClose = () => {
    navigate('/sales/quotation/dashboard');
  };

  return (
    <div className="w-full">
      <QuotationForm 
        item={undefined} 
        onClose={handleClose} 
        onSave={() => {
          // Mock save
          handleClose();
        }}
      />
    </div>
  );
}

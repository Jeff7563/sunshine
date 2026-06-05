import React, { useState } from 'react';
import { QuotationList } from '../components/QuotationList';
import { mockQuotations, QuotationItem } from '../mocks/quotation.mock';

// We'll build QuotationForm next
import { QuotationForm } from '../components/QuotationForm';

export default function QuotationPage() {
  const [view, setView] = useState<'list' | 'form'>('list');
  const [selectedId, setSelectedId] = useState<number | undefined>();
  
  const [items, setItems] = useState<QuotationItem[]>(mockQuotations);

  const handleOpenQuotation = (id?: number) => {
    setSelectedId(id);
    setView('form');
  };

  const handleCloseForm = () => {
    setSelectedId(undefined);
    setView('list');
  };

  if (view === 'form') {
    const selectedItem = items.find(i => i.id === selectedId);
    return (
      <QuotationForm 
        item={selectedItem} 
        onClose={handleCloseForm} 
        onSave={() => {
          // Mock save
          handleCloseForm();
        }}
      />
    );
  }

  return (
    <div className="h-[calc(100vh-140px)] w-full">
      <QuotationList 
        items={items} 
        onOpenQuotation={handleOpenQuotation} 
      />
    </div>
  );
}

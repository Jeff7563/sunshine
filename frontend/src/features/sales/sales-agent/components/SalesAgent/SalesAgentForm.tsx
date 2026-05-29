import React from 'react';
import { FaFloppyDisk, FaChevronDown, FaArrowLeft } from 'react-icons/fa6';
import { TbUser, TbReportMoney, TbFileText, TbPrinter } from 'react-icons/tb';
import { CustomerTab } from './tabs/CustomerTab';
import { PaymentTab } from './tabs/PaymentTab';
import { NotesTab } from './tabs/NotesTab';
import { AgentLookupModals } from './AgentLookupModals';
import ActionSpeedDial from '@/components/navigation/ActionSpeedDial';

export const SalesAgentForm = ({
  formData, setField,
  activeTab, setActiveTab,
  paymentItems, importExcelRef, handleExcelImportChange,
  updatePaymentItem, removePaymentItem, calculateItemTotals,
  modalStates, setModalOpen,
  handleSave, setIsFormOpen,
  lookups, // Object containing all lookup data
  activeBranches
}: any) => {

  const tabs = [
    { key: 'customer' as const, label: 'ผู้ซื้อสินค้า',    icon: <TbUser size={16} />,     color: 'accent' },
    { key: 'payment'  as const, label: 'รายการสินค้า',     icon: <TbReportMoney size={16} />,  color: 'blue',    badge: paymentItems?.length > 0 ? paymentItems.length : undefined },
    { key: 'notes'    as const, label: 'บันทึกเพิ่มเติม', icon: <TbFileText size={16} />,     color: 'emerald' },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 h-[calc(100vh-120px)] flex flex-col overflow-hidden relative">
      <ActionSpeedDial
        actions={['tax_invoice', 'delivery_note']}
        onAction={(action: string) => {
          if (action === 'tax_invoice') window.open('/reports/tax-invoice', '_blank');
        }}
      />
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-8 py-5 shrink-0 z-10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setIsFormOpen(false)}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 text-gray-500 hover:bg-accent-50 hover:text-accent-600 transition-colors"
          >
            <FaArrowLeft />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-xl font-bold text-gray-900">บันทึกการขายเอเยนต์</h2>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-accent-500 text-white font-medium rounded-xl hover:bg-accent-600 transition-all active:scale-95 shadow-sm shadow-accent-500/25"
          >
            <FaFloppyDisk />
            บันทึกข้อมูล
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-[62px] z-20 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
        {tabs.map(({ key, label, icon, color, badge }) => {
          const isActive = activeTab === key;
          const colorMap = {
            accent:  { active: 'border-accent-500 text-accent-700 bg-accent-50/50',  icon: 'bg-white border-accent-100 text-accent-500' },
            blue:    { active: 'border-blue-500 text-blue-700 bg-blue-50/50',         icon: 'bg-white border-blue-100 text-blue-500' },
            emerald: { active: 'border-emerald-500 text-emerald-700 bg-emerald-50/50',icon: 'bg-white border-emerald-100 text-emerald-500' },
          };
          const { active: activeStyle, icon: iconActive } = colorMap[color as keyof typeof colorMap];
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-3 px-8 py-4 text-sm font-medium transition-all border-b-4 rounded-t-2xl ${isActive ? activeStyle : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
            >
              <div className={`p-1.5 rounded-lg border transition-colors ${isActive ? iconActive : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                {icon}
              </div>
              {label}
              {badge !== undefined && (
                <span className="bg-blue-500 text-white text-[10px] font-semibold rounded-full w-5 h-5 flex items-center justify-center ml-2 shadow-sm">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
        <div className="flex-1" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto bg-gray-50/30">
        <div className="p-8 max-w-[1200px] mx-auto space-y-6">
          {activeTab === 'customer' && (
            <div className="animate-in fade-in duration-300">
              <CustomerTab formData={formData} setField={setField} setModalOpen={setModalOpen} activeBranches={activeBranches} />
            </div>
          )}
          {activeTab === 'payment' && (
            <div className="animate-in fade-in duration-300">
              <PaymentTab
                formData={formData} setField={setField} setModalOpen={setModalOpen}
                paymentItems={paymentItems} importExcelRef={importExcelRef}
                handleExcelImportChange={handleExcelImportChange}
                updatePaymentItem={updatePaymentItem} removePaymentItem={removePaymentItem}
                calculateItemTotals={calculateItemTotals}
              />
            </div>
          )}
          {activeTab === 'notes' && (
            <div className="animate-in fade-in duration-300">
              <NotesTab formData={formData} setField={setField} setModalOpen={setModalOpen} />
            </div>
          )}
        </div>
      </div>

      <AgentLookupModals
        modalStates={modalStates} setModalOpen={setModalOpen} setField={setField}
        {...lookups}
      />
    </div>
  );
};

export const InstallmentContractForm = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  updatePaymentItem, paymentItems,
  guarantors, selectedG, updateGuarantor, addGuarantor, removeGuarantor, setSelectedG,
  collaterals, selectedC, updateCollateral, addCollateral, removeCollateral, setSelectedC,
  modals, setModal, emptyAccessory,
  activeTab, setActiveTab, setViewMode, handleSubmit, resetForm, editingId
}: any) => {
  
  const tabs = [
    { key: 'customer', icon: <TbUser className="w-4 h-4" />, label: 'รายละเอียดผู้เช่าซื้อ/รถ' },
    { key: 'accessories', icon: <TbGift className="w-4 h-4" />, label: 'อุปกรณ์ & ของแถม', count: formData.accessories.length },
    { key: 'conditions', icon: <TbCar className="w-4 h-4" />, label: 'เงื่อนไขการผ่อน' },
    { key: 'vehicle', icon: <TbFile className="w-4 h-4" />, label: 'รายละเอียดสัญญา' },
    { key: 'guarantees', icon: <TbFile3D className="w-4 h-4" />, label: 'การค้ำประกัน' },
    { key: 'finance', icon: <TbBuildingBank className="w-4 h-4" />, label: 'สรุปการเก็บรับเงิน', badge: formData.finance_company || undefined },
    { key: 'documents', icon: <TbFile className="w-4 h-4" />, label: 'เอกสารทำสัญญา' },
  ] as const;

  const tabProps = {
    formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
    updatePaymentItem, paymentItems,
    guarantors, selectedG, updateGuarantor, addGuarantor, removeGuarantor, setSelectedG,
    collaterals, selectedC, updateCollateral, addCollateral, removeCollateral, setSelectedC,
    modals, setModal, emptyAccessory
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
      <div className="flex flex-col h-full bg-white">
        <StickyFormHeader
          title="บันทึกสัญญาเช่าซื้อ"
          icon={TbFileText}
          onBack={() => setViewMode('dashboard')}
          onSave={handleSubmit}
          onNew={resetForm}
          isNew={!editingId}
          saveLabel="บันทึกสัญญา"
          docNo={formData.contract_no}
          docLabel="CONTRACT NO."
          recorderName={formData.first_name ? `${formData.prefix}${formData.first_name} ${formData.last_name}` : '-'}
          recordDate={formData.contract_date}
        />

        <LineTabs
          tabs={tabs.map((t) => ({
            id: t.key,
            label: (
              <div className="flex items-center gap-2">
                {t.icon}
                <span>{t.label}</span>
              </div>
            ),
            badge: (t as any).badge,
            count: (t as any).count,
          }))}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8">
          <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-4">
            {activeTab === 'customer' && <CustomerTab {...tabProps} />}
            {activeTab === 'accessories' && <AccessoriesTab {...tabProps} />}
            {activeTab === 'conditions' && <ConditionsTab {...tabProps} />}
            {activeTab === 'vehicle' && <VehicleTab {...tabProps} />}
            {activeTab === 'guarantees' && <GuaranteesTab {...tabProps} />}
            {activeTab === 'finance' && <FinanceTab {...tabProps} />}
            {activeTab === 'documents' && <DocumentsTab {...tabProps} />}
          </div>
        </div>
      </div>
    </div>
  );
};
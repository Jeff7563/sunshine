import { SectionTitle } from '@/components';
import { TbUser, TbHome, TbAddressBook, TbTools, TbFileText } from 'react-icons/tb';
import CustomerModal from '../../pages/CustomerModal'; 
import { ProfileTab } from './ProfileTab';
import { AddressTab } from './AddressTab';
import { CrmTab } from './CrmTab';
import { InquiryButton } from '../../../../stock/components';

export const CustomerFormModal = ({
  isFormOpen, setIsFormOpen, activeTab, setActiveTab,
  formData, set, imageInputRef, handleImageUpload, modals, setModal,
  resetForm, openEdit, handleSubmit,
  inquiryRows, selectedCustomerId
}: any) => {
  return (
    <CustomerModal open={isFormOpen} onClose={() => setIsFormOpen(false)} title="ข้อมูลลูกค้า">
      <div className="flex flex-col h-full bg-gray-50/50">
        <div className="bg-white px-6 pt-5 pb-0 border-b border-gray-200 shrink-0">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent-100 flex items-center justify-center border border-accent-200">
              <TbUser className="w-5 h-5 text-accent-600" />
            </div>
            <div>
              <SectionTitle className="text-xl font-black text-gray-800">ข้อมูลลูกค้า</SectionTitle>
              <p className="text-xs font-medium text-gray-500">จัดการรายละเอียดประวัติและข้อมูลลูกค้า</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {[
              { id: 'profile', label: 'ประวัติลูกค้า', icon: <TbUser className="w-4 h-4" /> },
              { id: 'address', label: 'ที่อยู่ลูกค้า', icon: <TbHome className="w-4 h-4" /> },
              { id: 'crm', label: 'ข้อมูลทั่วไป (CRM)', icon: <TbAddressBook className="w-4 h-4" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-accent-500 text-accent-700 bg-accent-50/50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
          {activeTab === 'profile' && (
            <ProfileTab
              formData={formData} set={set}
              imageInputRef={imageInputRef} handleImageUpload={handleImageUpload}
              modals={modals} setModal={setModal}
            />
          )}
          {activeTab === 'address' && (
             <AddressTab formData={formData} set={set} modals={modals} setModal={setModal} />
          )}
          {activeTab === 'crm' && (
             <CrmTab formData={formData} set={set} modals={modals} setModal={setModal} />
          )}
        </div>

        {/* Bottom Action Bar */}
        <div className="bg-gray-100 px-6 py-4 border-t border-gray-200 flex flex-wrap gap-2 justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button type="button" className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 flex items-center justify-center transition-colors">
              <TbTools className="text-gray-600 w-5 h-5" />
            </button>
            <button type="button" className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 flex items-center justify-center transition-colors">
              <TbFileText className="text-gray-600 w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { resetForm(); setActiveTab('profile'); }}
              className="px-6 py-2 border border-blue-200 rounded-lg bg-blue-50 hover:bg-blue-100 text-sm font-bold text-blue-700 flex items-center gap-2 transition-colors"
            >
              <span className="text-blue-500 font-bold text-base leading-none">+</span> เริ่มรายการใหม่
            </button>
            <InquiryButton
              title="สอบถามลูกค้า"
              columns={[
                { key: 'customer_code', label: 'รหัสลูกค้า' },
                { key: 'full_name', label: 'ชื่อ-นามสกุล' },
                { key: 'phone', label: 'โทรศัพท์' },
              ]}
              data={inquiryRows}
              selectedRowId={selectedCustomerId}
              selectOnRowClick
              onSelect={(row) => openEdit(row.id as number)}
              customTrigger={(onClick) => (
                <button
                  type="button"
                  onClick={onClick}
                  className="px-6 py-2 border border-indigo-200 rounded-lg hover:bg-indigo-50 bg-white text-sm font-bold text-indigo-700 flex items-center gap-2 transition-colors"
                >
                  <span className="text-indigo-500 font-bold text-base leading-none">?</span> สอบถาม
                </button>
              )}
            />
            <button
              type="button"
              onClick={handleSubmit}
              className="px-8 py-2 bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-lg hover:from-primary-600 hover:to-primary-700 text-sm font-bold flex items-center gap-2 shadow-md shadow-primary-200 transition-all hover:-translate-y-0.5"
            >
              บันทึกข้อมูล
            </button>
            <div className="w-[1px] h-6 bg-gray-300 mx-2" />
            <button
              type="button"
              onClick={() => { resetForm(); setIsFormOpen(false); }}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 text-sm font-bold text-gray-700 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 bg-white text-sm font-bold text-gray-700 transition-all"
            >
              ออก
            </button>
          </div>
        </div>
      </div>
    </CustomerModal>
  );
};

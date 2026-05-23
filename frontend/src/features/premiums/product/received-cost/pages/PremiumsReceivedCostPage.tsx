/**
 * หน้า "บันทึกต้นทุนสินค้ารับเข้า" (Premiums Received Cost Page) - V4 Standard
 * ทำหน้าที่จัดการข้อมูลเอกสารการรับสินค้าพรีเมียมและอะไหล่เข้าสต็อก
 */
import React, { useState } from 'react';
import {
    TbBox,
    TbTruck
} from 'react-icons/tb';
import { StickyFormHeader } from '@/features/premiums/components';

// Import Modular Components
import ReceivingHeaderInfo from '../components/ReceivingHeaderInfo';
import ReceivingSidebar from '../components/ReceivingSidebar';
import ReceivingItemsTable from '../components/ReceivingItemsTable';
import { GenericLookupModal } from '@/features/premiums/gift-spare/shared/components/GenericLookupModal';
import { SUPPLIERS_UI_ONLY, WAREHOUSES_UI_ONLY, BRANCHES_UI_ONLY, EMPLOYEES_UI_ONLY } from '../../receive/components/constants';

interface PremiumsReceivedCostPageProps {
    onBack?: () => void;
}

const PremiumsReceivedCostPage: React.FC<PremiumsReceivedCostPageProps> = ({ onBack }) => {
    const [activeTab, setActiveTab] = useState('receiving');
    const [paymentType, setPaymentType] = useState('credit');
    const [vatType, setVatType] = useState('exclude');

    // Lookup State
    const [lookupConfig, setLookupConfig] = useState<{ show: boolean, type: string, title: string, data: any[], columns: any[], onSelect: (item: any) => void }>({
        show: false, type: '', title: '', data: [], columns: [], onSelect: () => { }
    });
    const [lookupSearch, setLookupSearch] = useState('');

    const openLookup = (type: string, title: string, data: any[], columns: any[], onSelect: (item: any) => void) => {
        setLookupSearch('');
        setLookupConfig({ show: true, type, title, data, columns, onSelect });
    };

    const handleSave = () => {
        // Implementation for saving data
    };

    return (
        <div className="min-h-screen bg-slate-50/50 -mt-6 -mx-6 animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col">
            {/* V4 Standard Sticky Header */}
            <StickyFormHeader
                title="บันทึกรับสินค้าเข้าสต็อก"
                icon={TbTruck}
                breadcrumbs={[
                    { label: 'พรีเมียม' },
                    { label: 'รับสินค้า' },
                    { label: 'บันทึกรับเข้าสต็อก', active: true }
                ]}
                onBack={() => onBack ? onBack() : window.history.back()}
                onSave={handleSave}
                onExit={() => onBack ? onBack() : window.history.back()}
                onNew={() => { }}
                onInquiry={() => { }}
                recorderName="SP137 (แอดมิน)"
                recordDate="12/5/2569 13:37:35"
                docNo="--"
                docLabel="เลขที่เอกสารรับ"
            />

            {/* Sub-Navigation Tabs */}
            <div className="bg-white border-b border-gray-100 px-8 py-1 flex items-center gap-8 shadow-sm relative z-10">
                <button
                    onClick={() => setActiveTab('receiving')}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-black transition-all relative ${activeTab === 'receiving' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    <TbTruck size={18} />
                    <span>รับสินค้าเข้าสต็อก</span>
                    {activeTab === 'receiving' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-t-full" />}
                </button>
                <button
                    onClick={() => setActiveTab('items')}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-black transition-all relative ${activeTab === 'items' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    <TbBox size={18} />
                    <span>รายการสินค้า</span>
                    {activeTab === 'items' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-t-full" />}
                </button>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 p-8 overflow-y-auto">
                <div className="max-w-[1600px] mx-auto pb-12">
                    {activeTab === 'receiving' ? (
                        <div className="grid grid-cols-12 gap-8">
                            {/* Left Panel: Header Information & Vendor Data */}
                            <div className="col-span-12 lg:col-span-8 space-y-6">
                                <ReceivingHeaderInfo
                                    onLookupBranch={() => openLookup('branch', 'เลือกสาขา', BRANCHES_UI_ONLY, [{ header: 'รหัส', key: 'code' }, { header: 'สาขา', key: 'name' }], () => { setLookupConfig({ ...lookupConfig, show: false }); })}
                                    onLookupEmployee={() => openLookup('employee', 'เลือกพนักงานรับ', EMPLOYEES_UI_ONLY, [{ header: 'รหัส', key: 'code' }, { header: 'ชื่อพนักงาน', key: 'name' }], () => { setLookupConfig({ ...lookupConfig, show: false }); })}
                                    onLookupSupplier={() => openLookup('supplier', 'เลือกผู้จำหน่าย', SUPPLIERS_UI_ONLY, [{ header: 'รหัสเจ้าหนี้', key: 'code' }, { header: 'ชื่อผู้จำหน่าย', key: 'name' }, { header: 'เบอร์โทรศัพท์', key: 'tel' }], () => { setLookupConfig({ ...lookupConfig, show: false }); })}
                                    onLookupWarehouse={() => openLookup('warehouse', 'เลือกคลัง', WAREHOUSES_UI_ONLY, [{ header: 'รหัส', key: 'code' }, { header: 'ชื่อคลัง', key: 'name' }], () => { setLookupConfig({ ...lookupConfig, show: false }); })}
                                    onLookupPO={() => openLookup('po', 'เลือกใบสั่งซื้อ (P/O)', [{ poNo: 'PO-2605-001', date: '2026-05-10', total: 15000 }], [{ header: 'เลขที่ P/O', key: 'poNo' }, { header: 'วันที่', key: 'date' }, { header: 'ยอดรวม', key: 'total' }], () => { setLookupConfig({ ...lookupConfig, show: false }); })}
                                />
                            </div>

                            {/* Right Panel: Sidebar Metadata */}
                            <div className="col-span-12 lg:col-span-4 space-y-6">
                                <ReceivingSidebar
                                    paymentType={paymentType}
                                    setPaymentType={setPaymentType}
                                    vatType={vatType}
                                    setVatType={setVatType}
                                />
                            </div>
                        </div>
                    ) : (
                        <ReceivingItemsTable />
                    )}
                </div>
            </div>
            <GenericLookupModal
                show={lookupConfig.show}
                onClose={() => setLookupConfig({ ...lookupConfig, show: false })}
                title={lookupConfig.title}
                search={lookupSearch}
                setSearch={setLookupSearch}
                data={lookupConfig.data}
                columns={lookupConfig.columns}
                onSelect={lookupConfig.onSelect}
            />
        </div>
    );
};

export default PremiumsReceivedCostPage;

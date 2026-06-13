/**
 * แบบฟอร์มค้นหาการติดตาม — ใช้ FormRow / InputNew แบบหน้ารับสินค้า
 */
import React from 'react';
import { TbSearch, TbFolder } from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/features/premiums/components';
import { FormRow, InputNew } from '@/features/premiums/sales/components/sales/SalesForm';

interface TrackingSearchProps {
    searchForm: {
        orderId: string;
        email: string;
        phone: string;
        customerName: string;
        trackingNumber: string;
    };
    setSearchForm: (form: TrackingSearchProps['searchForm']) => void;
    onSearch: (e: React.FormEvent) => void;
    isSearching: boolean;
    onInquiryOrder: () => void;
    onInquiryTracking: () => void;
}

const TrackingSearch: React.FC<TrackingSearchProps> = ({
    searchForm, setSearchForm, onSearch, isSearching, onInquiryOrder, onInquiryTracking
}) => {
    return (
        <div className="p-0 relative">
            <div className="flex items-start gap-5 mb-10 pb-8 border-b border-slate-50">
                <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                    <TbSearch size={32} />
                </div>
                <div>
                    <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">ระบุข้อมูลค้นหา</SectionTitle>
                    <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Order & Shipment Tracking Search</BodyText>
                    <BodyText className="text-xs font-semibold text-slate-400 mt-2">
                        ช่องที่มี <span className="text-rose-500">*</span> จำเป็นต้องกรอกก่อนตรวจสอบ
                    </BodyText>
                </div>
            </div>

            <form onSubmit={onSearch} className="grid grid-cols-1 gap-y-6">
                <FormRow label="หมายเลขคำสั่งซื้อ" btnIcon={TbFolder} onBtnClick={onInquiryOrder} required>
                    <InputNew
                        hasBtn
                        required
                        value={searchForm.orderId}
                        placeholder="เช่น PO-2024-001"
                        onChange={e => setSearchForm({ ...searchForm, orderId: e.target.value })}
                    />
                </FormRow>

                <FormRow label="อีเมลผู้สั่งซื้อ">
                    <InputNew
                        type="email"
                        value={searchForm.email}
                        placeholder="example@email.com"
                        onChange={e => setSearchForm({ ...searchForm, email: e.target.value })}
                    />
                </FormRow>

                <FormRow label="เบอร์โทรศัพท์">
                    <InputNew
                        type="tel"
                        value={searchForm.phone}
                        placeholder="08X-XXX-XXXX"
                        onChange={e => setSearchForm({ ...searchForm, phone: e.target.value })}
                    />
                </FormRow>

                <FormRow label="ชื่อลูกค้า / บริษัท">
                    <InputNew
                        value={searchForm.customerName}
                        placeholder="ระบุชื่อผู้สั่งซื้อ..."
                        onChange={e => setSearchForm({ ...searchForm, customerName: e.target.value })}
                    />
                </FormRow>

                <FormRow label="รหัสติดตามพัสดุ" btnIcon={TbFolder} onBtnClick={onInquiryTracking}>
                    <InputNew
                        hasBtn
                        value={searchForm.trackingNumber}
                        placeholder="เช่น TH1234..."
                        onChange={e => setSearchForm({ ...searchForm, trackingNumber: e.target.value })}
                    />
                </FormRow>

                <div className="pt-4">
                    <button
                        type="submit"
                        disabled={isSearching}
                        className="w-full py-4 bg-primary-500 text-white rounded-2xl text-sm font-bold hover:bg-black shadow-sm flex items-center justify-center gap-3 disabled:opacity-60"
                    >
                        {isSearching ? (
                            <>
                                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                กำลังตรวจสอบ...
                            </>
                        ) : (
                            <>
                                <TbSearch size={20} />
                                ตรวจสอบสถานะ
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default TrackingSearch;

import { TbCamera, TbPhotoPlus } from 'react-icons/tb';
import SectionHeader from './SectionHeader';
import type { CustomerAddress, CustomerAddressOrderItem, CustomerAddressOrderKey } from '../types';

type CustomerProfileSidebarProps = {
    addresses: CustomerAddress[];
    addressOrder: CustomerAddressOrderItem[];
    onAddressOrderChange: (key: CustomerAddressOrderKey, addressId: number | null) => void;
    onOpenAddressCreate: (key?: CustomerAddressOrderKey) => void;
};


const CustomerProfileSidebar = ({}: CustomerProfileSidebarProps) => (
    <div className="space-y-6">
        <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <SectionHeader title="Profile Picture" icon={TbCamera} />
            <div className="bg-white p-5">
                <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 p-4">
                    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-gray-100 bg-white text-center">
                        <TbPhotoPlus size={38} className="text-gray-300" />
                        <p className="mt-3 text-sm font-semibold text-gray-400">No Photo Available</p>
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                        <button className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold transition-all active:scale-95 shadow-lg shadow-orange-200/50">
                            เลือกรูป
                        </button>
                        <span className="text-xs font-semibold text-gray-400">Format: Jpeg</span>
                    </div>
                </div>
            </div>
        </section>

         
    </div>
);

export default CustomerProfileSidebar;

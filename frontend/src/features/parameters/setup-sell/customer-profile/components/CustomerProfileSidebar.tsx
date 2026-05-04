import { TbCamera, TbMapPin, TbPhotoPlus } from 'react-icons/tb';
import SectionHeader from './SectionHeader';
import type { CustomerAddress, CustomerAddressOrderItem, CustomerAddressOrderKey } from '../types';

type CustomerProfileSidebarProps = {
    addresses: CustomerAddress[];
    addressOrder: CustomerAddressOrderItem[];
    onAddressOrderChange: (key: CustomerAddressOrderKey, addressId: number | null) => void;
    onOpenAddressCreate: (key?: CustomerAddressOrderKey) => void;
};

const getAddressHeadline = (address: CustomerAddress) => {
    const headline = [address.houseNo, address.village].filter(Boolean).join(' ');

    return headline || 'ยังไม่ระบุบ้านเลขที่';
};

const getAddressLocation = (address: CustomerAddress) => {
    const location = [
        address.tambonName && `ต.${address.tambonName}`,
        address.amphurName && `อ.${address.amphurName}`,
        address.provinceName && `จ.${address.provinceName}`,
    ].filter(Boolean);

    return location.length > 0 ? location.join(' ') : 'ยังไม่ระบุตำบล / อำเภอ / จังหวัด';
};

const getAddressMeta = (address: CustomerAddress) => [
    address.road && `ถ.${address.road}`,
    address.soi && `ซ.${address.soi}`,
    address.zipCode && `รหัสไปรษณีย์ ${address.zipCode}`,
    address.phone && `โทร ${address.phone}`,
].filter(Boolean);

const formatAddressOption = (address: CustomerAddress, index: number) => {
    const optionParts = [
        `ลำดับที่อยู่ ${index + 1}`,
        address.houseNo ? `บ้านเลขที่ ${address.houseNo}` : 'บ้านเลขที่ -',
        address.village ? `หมู่ที่ ${address.village}` : 'หมู่ที่ -',
    ];

    return optionParts.join(' • ');
};

const CustomerProfileSidebar = ({ addresses, addressOrder, onAddressOrderChange, onOpenAddressCreate }: CustomerProfileSidebarProps) => (
    <aside className="space-y-6">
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

        <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <SectionHeader title="ลำดับที่อยู่" icon={TbMapPin} />
            <div className="bg-white p-5 space-y-3">
                {addressOrder.map((item, index) => {
                    const selectedIndex = addresses.findIndex((address) => address.id === item.addressId);
                    const selectedAddress = selectedIndex >= 0 ? addresses[selectedIndex] : null;
                    const selectedAddressMeta = selectedAddress ? getAddressMeta(selectedAddress) : [];

                    return (
                        <div key={item.key} className="rounded-xl border border-gray-100 bg-gradient-to-br from-gray-50 to-orange-50/40 px-4 py-3 shadow-sm shadow-orange-100/20">
                            <div className="mb-2 flex items-center justify-between gap-3">
                                <div>
                                    <span className="text-sm font-medium text-gray-700">{item.label}</span>
                                    <p className="mt-0.5 text-[11px] uppercase tracking-[0.16em] text-orange-500">เลือกจากข้อมูลที่อยู่ลูกค้า</p>
                                </div>
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white shadow-md shadow-orange-200">
                                    {index + 1}
                                </span>
                            </div>

                            <select
                                value={item.addressId ?? ''}
                                onChange={(event) => onAddressOrderChange(item.key, event.target.value ? Number(event.target.value) : null)}
                                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-100 disabled:bg-gray-100"
                            >
                                <option value="">{addresses.length === 0 ? 'ยังไม่มีข้อมูลที่อยู่ให้เลือก' : 'เลือกข้อมูลที่อยู่'}</option>
                                {addresses.map((address, addressIndex) => (
                                    <option key={address.id} value={address.id}>
                                        {formatAddressOption(address, addressIndex)}
                                    </option>
                                ))}
                            </select>

                            <button
                                type="button"
                                onClick={() => onOpenAddressCreate(item.key)}
                                className={`mt-3 w-full rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${addresses.length === 0
                                    ? 'border-dashed border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100'
                                    : 'border-orange-100 bg-white text-orange-600 hover:bg-orange-50'
                                    }`}
                            >
                                {addresses.length === 0 ? 'เพิ่มที่อยู่แรก' : 'เพิ่มที่อยู่ใหม่'}
                            </button>

                            {selectedAddress ? (
                                <div className="mt-3 rounded-xl border border-orange-100 bg-white/90 p-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-xs font-bold uppercase tracking-[0.14em] text-orange-600">ที่อยู่ที่เลือก</p>
                                            <p className="mt-1 text-sm font-semibold text-gray-800">{getAddressHeadline(selectedAddress)}</p>
                                        </div>
                                        <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-orange-600">
                                            รายการ {selectedIndex + 1}
                                        </span>
                                    </div>

                                    <p className="mt-2 text-xs leading-5 text-gray-600">{getAddressLocation(selectedAddress)}</p>

                                    {selectedAddressMeta.length > 0 ? (
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {selectedAddressMeta.map((meta) => (
                                                <span
                                                    key={meta}
                                                    className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-[11px] font-medium text-gray-600"
                                                >
                                                    {meta}
                                                </span>
                                            ))}
                                        </div>
                                    ) : null}

                                    {selectedAddress.remarks ? (
                                        <p className="mt-3 rounded-lg bg-orange-50 px-3 py-2 text-xs leading-5 text-gray-500">
                                            {selectedAddress.remarks}
                                        </p>
                                    ) : null}
                                </div>
                            ) : (
                                <p className="mt-2 min-h-5 text-xs text-gray-400">ยังไม่ได้กำหนดข้อมูลที่อยู่</p>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>

        <div className="sticky bottom-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <button className="w-full px-5 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-orange-200/50 transition-all active:scale-[0.98]">
                Setup ลูกค้าขาย
            </button>
        </div>
    </aside>
);

export default CustomerProfileSidebar;

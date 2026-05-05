import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from '../../../../../utils/sweetalert';
import { THAI_ADDRESS_DATA } from '../mocks/addressData';
import type { CustomerAddress, CustomerAddressOrderItem, CustomerAddressOrderKey, ThaiTambon } from '../types';

const ADDRESS_ORDER_ITEMS: Array<Pick<CustomerAddressOrderItem, 'key' | 'label'>> = [
    { key: 'mailing', label: 'ที่อยู่ส่งจดหมาย' },
    { key: 'registered', label: 'ตามทะเบียนบ้าน' },
    { key: 'current', label: 'ที่อยู่ปัจจุบัน' },
];

const createEmptyAddress = (): CustomerAddress => ({
    id: Date.now(),
    houseNo: '',
    soi: '',
    road: '',
    village: '',
    tambonCode: '',
    tambonName: '',
    amphurCode: '',
    amphurName: '',
    provinceCode: '',
    provinceName: '',
    zipCode: '',
    phone: '',
    fax: '',
    remarks: '',
    mapImageUrl: '',
});

const revokeObjectUrl = (url: string) => {
    if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
    }
};

export const useCustomerAddressForm = () => {
    const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [draftAddress, setDraftAddress] = useState<CustomerAddress>(() => createEmptyAddress());
    const [addressOrder, setAddressOrder] = useState<CustomerAddressOrderItem[]>(() =>
        ADDRESS_ORDER_ITEMS.map((item) => ({ ...item, addressId: null }))
    );
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [pendingOrderKey, setPendingOrderKey] = useState<CustomerAddressOrderKey | null>(null);
    const [zoomOpen, setZoomOpen] = useState(false);

    const fileRef = useRef<HTMLInputElement>(null);
    const objectUrlsRef = useRef<Set<string>>(new Set());

    const selectedAddress = useMemo(
        () => (selectedId !== null ? (addresses.find((address) => address.id === selectedId) ?? null) : null),
        [addresses, selectedId]
    );
    const idx = useMemo(
        () => (selectedId !== null ? addresses.findIndex((address) => address.id === selectedId) : -1),
        [addresses, selectedId]
    );
    const isCreatingNew = selectedId === null;
    const hasDraftContent = useMemo(
        () => Object.entries(draftAddress).some(([key, value]) => key !== 'id' && value !== ''),
        [draftAddress]
    );
    const hasUnsavedChanges = useMemo(
        () => (isCreatingNew ? hasDraftContent : JSON.stringify(selectedAddress) !== JSON.stringify(draftAddress)),
        [draftAddress, hasDraftContent, isCreatingNew, selectedAddress]
    );

    const tambonLookupData = useMemo(() => {
        if (draftAddress.amphurCode) {
            return THAI_ADDRESS_DATA.filter((tambon) => tambon.amphurCode === draftAddress.amphurCode);
        }

        return THAI_ADDRESS_DATA;
    }, [draftAddress.amphurCode]);

    const amphurLookupData = useMemo(() => {
        let source = THAI_ADDRESS_DATA;

        if (draftAddress.tambonCode) {
            source = THAI_ADDRESS_DATA.filter((tambon) => tambon.tambonCode === draftAddress.tambonCode);
        } else if (draftAddress.provinceCode) {
            source = THAI_ADDRESS_DATA.filter((tambon) => tambon.provinceCode === draftAddress.provinceCode);
        }

        const seen = new Set<string>();
        return source.filter((tambon) => {
            if (seen.has(tambon.amphurCode)) {
                return false;
            }

            seen.add(tambon.amphurCode);
            return true;
        });
    }, [draftAddress.provinceCode, draftAddress.tambonCode]);

    const provinceLookupData = useMemo(() => {
        const source = draftAddress.amphurCode
            ? THAI_ADDRESS_DATA.filter((tambon) => tambon.amphurCode === draftAddress.amphurCode)
            : THAI_ADDRESS_DATA;
        const seen = new Set<string>();

        return source.filter((tambon) => {
            if (seen.has(tambon.provinceCode)) {
                return false;
            }

            seen.add(tambon.provinceCode);
            return true;
        });
    }, [draftAddress.amphurCode]);

    useEffect(() => {
        if (selectedAddress) {
            setDraftAddress(selectedAddress);
        }
    }, [selectedAddress]);

    useEffect(() => {
        setAddressOrder((prev) =>
            prev.map((item) => ({
                ...item,
                addressId: item.addressId !== null && addresses.some((address) => address.id === item.addressId) ? item.addressId : null,
            }))
        );
    }, [addresses]);

    useEffect(() => {
        return () => {
            objectUrlsRef.current.forEach((url) => revokeObjectUrl(url));
            objectUrlsRef.current.clear();
        };
    }, []);

    const setField = useCallback(function setField<K extends keyof CustomerAddress>(field: K, value: CustomerAddress[K]) {
        setDraftAddress((prev) => ({ ...prev, [field]: value }));
    }, []);

    const resetDraft = useCallback(() => {
        setSelectedId(null);
        setDraftAddress(createEmptyAddress());
    }, []);

    const releaseTrackedUrl = useCallback((url: string) => {
        if (!objectUrlsRef.current.has(url)) {
            return;
        }

        revokeObjectUrl(url);
        objectUrlsRef.current.delete(url);
    }, []);

    const handleAdd = useCallback(() => {
        if (selectedId === null) {
            releaseTrackedUrl(draftAddress.mapImageUrl);
        }

        resetDraft();
    }, [draftAddress.mapImageUrl, releaseTrackedUrl, resetDraft, selectedId]);

    const openCreateModal = useCallback((orderKey?: CustomerAddressOrderKey) => {
        if (selectedId === null) {
            releaseTrackedUrl(draftAddress.mapImageUrl);
        }

        setPendingOrderKey(orderKey ?? null);
        setCreateModalOpen(true);
        resetDraft();
    }, [draftAddress.mapImageUrl, releaseTrackedUrl, resetDraft, selectedId]);

    const closeCreateModal = useCallback(() => {
        setCreateModalOpen(false);
        setPendingOrderKey(null);
        if (selectedId === null) {
            releaseTrackedUrl(draftAddress.mapImageUrl);
            resetDraft();
        }
    }, [draftAddress.mapImageUrl, releaseTrackedUrl, resetDraft, selectedId]);

    const applyAddressOrderSelection = useCallback((addressId: number, selectedKeys: CustomerAddressOrderKey[]) => {
        const selectedKeySet = new Set(selectedKeys);

        setAddressOrder((prev) => prev.map((item) => {
            if (selectedKeySet.has(item.key)) {
                return { ...item, addressId };
            }

            if (item.addressId === addressId) {
                return { ...item, addressId: null };
            }

            return item;
        }));
    }, []);

    const promptAddressOrderAssignment = useCallback(async (addressId: number) => {
        const existingKeys = addressOrder
            .filter((item) => item.addressId === addressId)
            .map((item) => item.key);
        const defaultKeys = existingKeys.length > 0
            ? existingKeys
            : pendingOrderKey
                ? [pendingOrderKey]
                : [];

        const result = await Alert.fire({
            title: 'ใช้ที่อยู่นี้กับรายการใดบ้าง',
            html: `
                <div class="space-y-3 text-left">
                    <p class="text-sm text-slate-500">เลือกได้มากกว่า 1 รายการ ระบบจะใช้ค่าที่เลือกนี้ประกอบการบันทึกข้อมูลที่อยู่</p>
                    <label class="flex items-center gap-3 rounded-xl border border-orange-100 px-3 py-2.5 text-sm text-slate-700">
                        <input id="address-order-mailing" type="checkbox" class="h-4 w-4 accent-orange-500" ${defaultKeys.includes('mailing') ? 'checked' : ''} />
                        <span>ที่อยู่ส่งจดหมาย</span>
                    </label>
                    <label class="flex items-center gap-3 rounded-xl border border-orange-100 px-3 py-2.5 text-sm text-slate-700">
                        <input id="address-order-registered" type="checkbox" class="h-4 w-4 accent-orange-500" ${defaultKeys.includes('registered') ? 'checked' : ''} />
                        <span>ตามทะเบียนบ้าน</span>
                    </label>
                    <label class="flex items-center gap-3 rounded-xl border border-orange-100 px-3 py-2.5 text-sm text-slate-700">
                        <input id="address-order-current" type="checkbox" class="h-4 w-4 accent-orange-500" ${defaultKeys.includes('current') ? 'checked' : ''} />
                        <span>ที่อยู่ปัจจุบัน</span>
                    </label>
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: 'ยืนยันและบันทึก',
            cancelButtonText: 'ยกเลิก',
            focusConfirm: false,
            preConfirm: () => {
                const getChecked = (elementId: string) => {
                    const input = document.getElementById(elementId) as HTMLInputElement | null;
                    return input?.checked ?? false;
                };

                const selectedKeys: CustomerAddressOrderKey[] = [];

                if (getChecked('address-order-mailing')) {
                    selectedKeys.push('mailing');
                }
                if (getChecked('address-order-registered')) {
                    selectedKeys.push('registered');
                }
                if (getChecked('address-order-current')) {
                    selectedKeys.push('current');
                }

                return selectedKeys;
            },
        });

        return result.isConfirmed && Array.isArray(result.value)
            ? result.value as CustomerAddressOrderKey[]
            : null;
    }, [addressOrder, applyAddressOrderSelection, pendingOrderKey]);

    const handleSave = useCallback(async () => {
        if (!hasUnsavedChanges) {
            return false;
        }

        const savedAddressId = draftAddress.id;

        if (createModalOpen && pendingOrderKey) {
            applyAddressOrderSelection(savedAddressId, [pendingOrderKey]);
        } else {
            const selectedKeys = await promptAddressOrderAssignment(savedAddressId);
            if (selectedKeys === null) {
                return false;
            }

            applyAddressOrderSelection(savedAddressId, selectedKeys);
        }

        if (isCreatingNew) {
            setAddresses((prev) => [...prev, draftAddress]);
            setSelectedId(draftAddress.id);
            await Alert.success('บันทึกข้อมูลที่อยู่เรียบร้อย');
        } else {
            const previousMapImageUrl = selectedAddress?.mapImageUrl ?? '';
            setAddresses((prev) => prev.map((address) => (address.id === selectedId ? draftAddress : address)));
            if (previousMapImageUrl && previousMapImageUrl !== draftAddress.mapImageUrl) {
                releaseTrackedUrl(previousMapImageUrl);
            }
            await Alert.success('บันทึกการแก้ไขที่อยู่เรียบร้อย');
        }

        setPendingOrderKey(null);

        if (createModalOpen) {
            closeCreateModal();
        }

        return true;
    }, [applyAddressOrderSelection, closeCreateModal, createModalOpen, draftAddress, hasUnsavedChanges, isCreatingNew, pendingOrderKey, promptAddressOrderAssignment, releaseTrackedUrl, selectedAddress, selectedId]);

    const handleDelete = useCallback(async () => {
        if (selectedId === null) {
            releaseTrackedUrl(draftAddress.mapImageUrl);
            resetDraft();
            Alert.info('ล้างข้อมูลรายการใหม่เรียบร้อย');
            return;
        }

        const result = await Alert.confirmDelete('ต้องการลบข้อมูลที่อยู่นี้จริงใช่ไหม');
        if (!result.isConfirmed) {
            return;
        }

        const addressToDelete = selectedAddress;
        const nextAddresses = addresses.filter((address) => address.id !== selectedId);
        const fallback = nextAddresses[Math.max(0, idx - 1)] ?? null;

        setAddresses(nextAddresses);
        if (fallback) {
            setSelectedId(fallback.id);
            setDraftAddress(fallback);
        } else {
            resetDraft();
        }

        if (addressToDelete?.mapImageUrl) {
            releaseTrackedUrl(addressToDelete.mapImageUrl);
        }
        Alert.success('ลบข้อมูลที่อยู่เรียบร้อย');
    }, [addresses, draftAddress.mapImageUrl, idx, releaseTrackedUrl, resetDraft, selectedAddress, selectedId]);

    const handleTambonSelect = useCallback((item: Record<string, unknown>) => {
        const tambon = item as ThaiTambon;
        setDraftAddress((prev) => ({ ...prev, tambonCode: tambon.tambonCode, tambonName: tambon.tambonName }));
    }, []);

    const handleAmphurSelect = useCallback((item: Record<string, unknown>) => {
        const amphur = item as ThaiTambon;
        const tambonBelongs = draftAddress.tambonCode
            ? THAI_ADDRESS_DATA.some((record) => record.tambonCode === draftAddress.tambonCode && record.amphurCode === amphur.amphurCode)
            : false;
        setDraftAddress((prev) => ({
            ...prev,
            tambonCode: tambonBelongs ? prev.tambonCode : '',
            tambonName: tambonBelongs ? prev.tambonName : '',
            amphurCode: amphur.amphurCode,
            amphurName: amphur.amphurName,
            provinceCode: amphur.provinceCode,
            provinceName: amphur.provinceName,
        }));
    }, [draftAddress.tambonCode]);

    const handleProvinceSelect = useCallback((item: Record<string, unknown>) => {
        const province = item as ThaiTambon;
        const amphurBelongs = draftAddress.amphurCode
            ? THAI_ADDRESS_DATA.some((record) => record.amphurCode === draftAddress.amphurCode && record.provinceCode === province.provinceCode)
            : false;
        const tambonBelongs = amphurBelongs && draftAddress.tambonCode
            ? THAI_ADDRESS_DATA.some((record) => record.tambonCode === draftAddress.tambonCode && record.amphurCode === draftAddress.amphurCode)
            : false;
        setDraftAddress((prev) => ({
            ...prev,
            tambonCode: tambonBelongs ? prev.tambonCode : '',
            tambonName: tambonBelongs ? prev.tambonName : '',
            amphurCode: amphurBelongs ? prev.amphurCode : '',
            amphurName: amphurBelongs ? prev.amphurName : '',
            provinceCode: province.provinceCode,
            provinceName: province.provinceName,
        }));
    }, [draftAddress.amphurCode, draftAddress.tambonCode]);

    const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }

        if (selectedId === null && draftAddress.mapImageUrl) {
            releaseTrackedUrl(draftAddress.mapImageUrl);
        }

        const url = URL.createObjectURL(file);
        objectUrlsRef.current.add(url);
        setField('mapImageUrl', url);
        event.target.value = '';
    }, [draftAddress.mapImageUrl, releaseTrackedUrl, selectedId, setField]);

    const handleAddressOrderChange = useCallback((key: CustomerAddressOrderKey, addressId: number | null) => {
        setAddressOrder((prev) => prev.map((item) => (item.key === key ? { ...item, addressId } : item)));
    }, []);

    return {
        addressOrder,
        addresses,
        closeCreateModal,
        current: draftAddress,
        createModalOpen,
        fileRef,
        handleAdd,
        handleAddressOrderChange,
        handleAmphurSelect,
        handleDelete,
        handleImageUpload,
        handleProvinceSelect,
        handleSave,
        handleTambonSelect,
        hasDraftContent,
        hasUnsavedChanges,
        idx,
        isCreatingNew,
        openCreateModal,
        pendingOrderKey,
        provinceLookupData,
        selectedId,
        setField,
        setSelectedId,
        tambonLookupData,
        amphurLookupData,
        zoomOpen,
        setZoomOpen,
    };
};
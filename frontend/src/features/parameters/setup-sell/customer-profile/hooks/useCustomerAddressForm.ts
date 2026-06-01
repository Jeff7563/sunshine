import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from '../../../../../utils/sweetalert';
import { requiredPhoneNumber } from '../../../../../utils/validation';
import type { CustomerAddress, CustomerAddressOrderItem, CustomerAddressOrderKey, ThaiTambon } from '../types';
import { THAI_ADDRESS_DATA } from '../mocks/addressData';

const ADDRESS_ORDER_ITEMS: Array<Pick<CustomerAddressOrderItem, 'key' | 'label'>> = [
    { key: 'mailing', label: 'ที่อยู่ตามบัตร' },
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
    lat: null,
    lng: null,
});

export const useCustomerAddressForm = () => {
    const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [draftAddress, setDraftAddress] = useState<CustomerAddress>(() => createEmptyAddress());
    const [addressOrder, setAddressOrder] = useState<CustomerAddressOrderItem[]>(() =>
        ADDRESS_ORDER_ITEMS.map((item) => ({ ...item, addressId: null }))
    );
    const [selectedOrderKey, setSelectedOrderKey] = useState<CustomerAddressOrderKey | null>(null);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [pendingOrderKey, setPendingOrderKey] = useState<CustomerAddressOrderKey | null>(null);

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
        () => Object.entries(draftAddress).some(([key, value]) => key !== 'id' && value !== '' && value !== null),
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
        if (selectedId === null) {
            setSelectedOrderKey(pendingOrderKey ?? null);
            return;
        }

        const matchedOrder = addressOrder.find((item) => item.addressId === selectedId);
        setSelectedOrderKey(matchedOrder?.key ?? null);
    }, [addressOrder, pendingOrderKey, selectedId]);

    const setField = useCallback(function setField<K extends keyof CustomerAddress>(field: K, value: CustomerAddress[K]) {
        setDraftAddress((prev) => ({ ...prev, [field]: value }));
    }, []);

    const resetDraft = useCallback(() => {
        setSelectedId(null);
        setDraftAddress(createEmptyAddress());
    }, []);

    const handleAdd = useCallback(() => {
        setPendingOrderKey(null);
        resetDraft();
    }, [resetDraft]);

    const openCreateModal = useCallback((orderKey?: CustomerAddressOrderKey) => {
        setPendingOrderKey(orderKey ?? null);
        setCreateModalOpen(true);
        resetDraft();
    }, [resetDraft]);

    const closeCreateModal = useCallback(() => {
        setCreateModalOpen(false);
        setPendingOrderKey(null);
        if (selectedId === null) {
            resetDraft();
        }
    }, [resetDraft, selectedId]);

    const applyAddressOrderSelection = useCallback((addressId: number, selectedKey: CustomerAddressOrderKey | null) => {
        setAddressOrder((prev) => prev.map((item) => {
            if (item.key === selectedKey) {
                return { ...item, addressId };
            }

            if (item.addressId === addressId) {
                return { ...item, addressId: null };
            }

            return item;
        }));
    }, []);

    const handleSave = useCallback(async () => {
        if (!hasUnsavedChanges) {
            return false;
        }

        const phoneValidation = requiredPhoneNumber.safeParse(draftAddress.phone);
        if (!phoneValidation.success) {
            await Alert.error(phoneValidation.error.issues[0]?.message ?? 'เบอร์โทรศัพท์ไม่ถูกต้อง');
            return false;
        }

        const savedAddressId = draftAddress.id;
        applyAddressOrderSelection(savedAddressId, selectedOrderKey);

        if (isCreatingNew) {
            setAddresses((prev) => [...prev, draftAddress]);
            setSelectedId(draftAddress.id);
            await Alert.success('บันทึกข้อมูลที่อยู่เรียบร้อย');
        } else {
            setAddresses((prev) => prev.map((address) => (address.id === selectedId ? draftAddress : address)));
            await Alert.success('บันทึกการแก้ไขที่อยู่เรียบร้อย');
        }

        setPendingOrderKey(null);

        if (createModalOpen) {
            closeCreateModal();
        }

        return true;
    }, [applyAddressOrderSelection, closeCreateModal, createModalOpen, draftAddress, hasUnsavedChanges, isCreatingNew, selectedId, selectedOrderKey]);

    const handleDelete = useCallback(async () => {
        if (selectedId === null) {
            resetDraft();
            Alert.info('ล้างข้อมูลรายการใหม่เรียบร้อย');
            return;
        }

        const result = await Alert.confirmDelete('ต้องการลบข้อมูลที่อยู่นี้จริงใช่ไหม');
        if (!result.isConfirmed) {
            return;
        }

        const nextAddresses = addresses.filter((address) => address.id !== selectedId);
        const fallback = nextAddresses[Math.max(0, idx - 1)] ?? null;

        setAddresses(nextAddresses);
        if (fallback) {
            setSelectedId(fallback.id);
            setDraftAddress(fallback);
        } else {
            resetDraft();
        }

        Alert.success('ลบข้อมูลที่อยู่เรียบร้อย');
    }, [addresses, idx, resetDraft, selectedId]);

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

    const handleMapPin = useCallback((lat: number, lng: number) => {
        setDraftAddress((prev) => ({ ...prev, lat, lng }));
    }, []);

    const handleSelectedOrderKeyChange = useCallback((key: CustomerAddressOrderKey | null) => {
        setSelectedOrderKey(key);
    }, []);

    const handleAddressOrderChange = useCallback((key: CustomerAddressOrderKey, addressId: number | null) => {
        setAddressOrder((prev) => prev.map((item) => (item.key === key ? { ...item, addressId } : item)));
    }, []);

    return {
        addressOrder,
        addresses,
        closeCreateModal,
        current: draftAddress,
        createModalOpen,
        handleAdd,
        handleAddressOrderChange,
        handleAmphurSelect,
        handleDelete,
        handleMapPin,
        handleProvinceSelect,
        handleSave,
        handleSelectedOrderKeyChange,
        handleTambonSelect,
        hasDraftContent,
        hasUnsavedChanges,
        idx,
        isCreatingNew,
        openCreateModal,
        orderOptions: ADDRESS_ORDER_ITEMS,
        pendingOrderKey,
        provinceLookupData,
        selectedOrderKey,
        selectedId,
        setField,
        setSelectedId,
        tambonLookupData,
        amphurLookupData,
    };
};
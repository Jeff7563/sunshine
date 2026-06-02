import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from '../../../../../utils/sweetalert';
import { requiredPhoneNumber } from '../../../../../utils/validation';
import type { CustomerAddress, CustomerAddressOrderItem, CustomerAddressOrderKey, ThaiTambon } from '../types';
import { thGeographyAPI } from '@/regionAPI/th';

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
    email: '',
    remarks: '',
    lat: null,
    lng: null,
});

const findLongestMatch = (text: string, values: string[]): string => {
    const matches = values.filter((value) => value && text.includes(value));
    return matches.sort((a, b) => b.length - a.length)[0] ?? '';
};

const parseThaiIdCardAddress = (rawAddress: string, dataset: ThaiTambon[]) => {
    const text = rawAddress.replace(/\s+/g, ' ').trim();
    if (!text) {
        return {
            houseNo: '',
            village: '',
            soi: '',
            road: '',
            zipCode: '',
            tambonName: '',
            amphurName: '',
            provinceName: '',
        };
    }

    const zipCode = text.match(/(\d{5})(?!.*\d)/)?.[1] ?? '';
    const provinceName = findLongestMatch(text, Array.from(new Set(dataset.map((item) => item.provinceName))));
    const provinceRows = provinceName
        ? dataset.filter((item) => item.provinceName === provinceName)
        : dataset;

    const amphurName = findLongestMatch(text, Array.from(new Set(provinceRows.map((item) => item.amphurName))));
    const amphurRows = amphurName
        ? provinceRows.filter((item) => item.amphurName === amphurName)
        : provinceRows;

    const tambonName = findLongestMatch(text, Array.from(new Set(amphurRows.map((item) => item.tambonName))));

    const houseNo = text.match(/(?:เลขที่|บ้านเลขที่)?\s*(\d+[\/\-]?\d*)/)?.[1] ?? '';
    const villageNo = text.match(/หมู่(?:ที่)?\s*(\d+)/)?.[1] ?? '';
    const soi = text.match(/(?:ซอย|ซ\.)\s*([^\s]+(?:\s+[^\s]+)?)/)?.[1] ?? '';
    const road = text.match(/(?:ถนน|ถ\.)\s*([^\s]+(?:\s+[^\s]+)?)/)?.[1] ?? '';

    return {
        houseNo,
        village: villageNo ? `หมู่ ${villageNo}` : '',
        soi,
        road,
        zipCode,
        tambonName,
        amphurName,
        provinceName,
    };
};

const pickZipCode = (rows: ThaiTambon[]): string => {
    const zipCodes = Array.from(new Set(rows.map((item) => item.zipCode).filter(Boolean)));
    return zipCodes.length === 1 ? (zipCodes[0] ?? '') : '';
};

export const useCustomerAddressForm = () => {
    const [thaiAddressData, setThaiAddressData] = useState<ThaiTambon[]>([]);
    const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
        useEffect(() => {
            let alive = true;
            thGeographyAPI
                .listTambons()
                .then((rows) => {
                    if (!alive) return;
                    setThaiAddressData(rows.map((row) => ({
                        tambonCode: row.tambon_code,
                        tambonName: row.tambon_name,
                        amphurCode: row.amphur_code,
                        amphurName: row.amphur_name,
                        provinceCode: row.province_code,
                        provinceName: row.province_name,
                        zipCode: row.zip_code,
                    })));
                })
                .catch(() => {
                    if (!alive) return;
                    setThaiAddressData([]);
                });

            return () => {
                alive = false;
            };
        }, []);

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
            return thaiAddressData.filter((tambon) => tambon.amphurCode === draftAddress.amphurCode);
        }

        return thaiAddressData;
    }, [draftAddress.amphurCode, thaiAddressData]);

    const amphurLookupData = useMemo(() => {
        let source = thaiAddressData;

        if (draftAddress.tambonCode) {
            source = thaiAddressData.filter((tambon) => tambon.tambonCode === draftAddress.tambonCode);
        } else if (draftAddress.provinceCode) {
            source = thaiAddressData.filter((tambon) => tambon.provinceCode === draftAddress.provinceCode);
        }

        const seen = new Set<string>();
        return source.filter((tambon) => {
            if (seen.has(tambon.amphurCode)) {
                return false;
            }

            seen.add(tambon.amphurCode);
            return true;
        });
    }, [draftAddress.provinceCode, draftAddress.tambonCode, thaiAddressData]);

    const provinceLookupData = useMemo(() => {
        const source = draftAddress.amphurCode
            ? thaiAddressData.filter((tambon) => tambon.amphurCode === draftAddress.amphurCode)
            : thaiAddressData;
        const seen = new Set<string>();

        return source.filter((tambon) => {
            if (seen.has(tambon.provinceCode)) {
                return false;
            }

            seen.add(tambon.provinceCode);
            return true;
        });
    }, [draftAddress.amphurCode, thaiAddressData]);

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
        setDraftAddress((prev) => ({
            ...prev,
            tambonCode: tambon.tambonCode,
            tambonName: tambon.tambonName,
            amphurCode: tambon.amphurCode,
            amphurName: tambon.amphurName,
            provinceCode: tambon.provinceCode,
            provinceName: tambon.provinceName,
            zipCode: tambon.zipCode || prev.zipCode,
        }));
    }, []);

    const handleAmphurSelect = useCallback((item: Record<string, unknown>) => {
        const amphur = item as ThaiTambon;
        const tambonBelongs = draftAddress.tambonCode
            ? thaiAddressData.some((record) => record.tambonCode === draftAddress.tambonCode && record.amphurCode === amphur.amphurCode)
            : false;
        const amphurRows = thaiAddressData.filter((record) => record.amphurCode === amphur.amphurCode);
        const inferredZipCode = pickZipCode(amphurRows);
        const selectedTambonZipCode = tambonBelongs
            ? (thaiAddressData.find((record) => record.tambonCode === draftAddress.tambonCode && record.amphurCode === amphur.amphurCode)?.zipCode ?? '')
            : '';
        setDraftAddress((prev) => ({
            ...prev,
            tambonCode: tambonBelongs ? prev.tambonCode : '',
            tambonName: tambonBelongs ? prev.tambonName : '',
            amphurCode: amphur.amphurCode,
            amphurName: amphur.amphurName,
            provinceCode: amphur.provinceCode,
            provinceName: amphur.provinceName,
            zipCode: selectedTambonZipCode || inferredZipCode || prev.zipCode,
        }));
    }, [draftAddress.tambonCode, thaiAddressData]);

    const handleProvinceSelect = useCallback((item: Record<string, unknown>) => {
        const province = item as ThaiTambon;
        const amphurBelongs = draftAddress.amphurCode
            ? thaiAddressData.some((record) => record.amphurCode === draftAddress.amphurCode && record.provinceCode === province.provinceCode)
            : false;
        const tambonBelongs = amphurBelongs && draftAddress.tambonCode
            ? thaiAddressData.some((record) => record.tambonCode === draftAddress.tambonCode && record.amphurCode === draftAddress.amphurCode)
            : false;
        const provinceRows = thaiAddressData.filter((record) => record.provinceCode === province.provinceCode);
        const inferredZipCode = pickZipCode(provinceRows);
        const selectedTambonZipCode = tambonBelongs
            ? (thaiAddressData.find((record) => record.tambonCode === draftAddress.tambonCode && record.amphurCode === draftAddress.amphurCode)?.zipCode ?? '')
            : '';
        setDraftAddress((prev) => ({
            ...prev,
            tambonCode: tambonBelongs ? prev.tambonCode : '',
            tambonName: tambonBelongs ? prev.tambonName : '',
            amphurCode: amphurBelongs ? prev.amphurCode : '',
            amphurName: amphurBelongs ? prev.amphurName : '',
            provinceCode: province.provinceCode,
            provinceName: province.provinceName,
            zipCode: selectedTambonZipCode || inferredZipCode || prev.zipCode,
        }));
    }, [draftAddress.amphurCode, draftAddress.tambonCode, thaiAddressData]);

    const handleMapPin = useCallback((lat: number, lng: number) => {
        setDraftAddress((prev) => ({ ...prev, lat, lng }));
    }, []);

    const handleSelectedOrderKeyChange = useCallback((key: CustomerAddressOrderKey | null) => {
        setSelectedOrderKey(key);
    }, []);

    const handleAddressOrderChange = useCallback((key: CustomerAddressOrderKey, addressId: number | null) => {
        setAddressOrder((prev) => prev.map((item) => (item.key === key ? { ...item, addressId } : item)));
    }, []);

    const applyThaiIdCardAddress = useCallback((rawAddress: string) => {
        const parsed = parseThaiIdCardAddress(rawAddress, thaiAddressData);
        const matchedRecord = thaiAddressData.find((item) =>
            (!parsed.tambonName || item.tambonName === parsed.tambonName)
            && (!parsed.amphurName || item.amphurName === parsed.amphurName)
            && (!parsed.provinceName || item.provinceName === parsed.provinceName)
        ) ?? null;

        const mailingAddressId = addressOrder.find((item) => item.key === 'mailing')?.addressId ?? null;
        const existing = mailingAddressId !== null
            ? addresses.find((address) => address.id === mailingAddressId) ?? null
            : null;

        const nextAddress: CustomerAddress = {
            ...(existing ?? createEmptyAddress()),
            id: existing?.id ?? Date.now(),
            houseNo: parsed.houseNo || existing?.houseNo || '',
            village: parsed.village || existing?.village || '',
            soi: parsed.soi || existing?.soi || '',
            road: parsed.road || existing?.road || '',
            tambonCode: matchedRecord?.tambonCode ?? existing?.tambonCode ?? '',
            tambonName: parsed.tambonName || existing?.tambonName || '',
            amphurCode: matchedRecord?.amphurCode ?? existing?.amphurCode ?? '',
            amphurName: parsed.amphurName || existing?.amphurName || '',
            provinceCode: matchedRecord?.provinceCode ?? existing?.provinceCode ?? '',
            provinceName: parsed.provinceName || existing?.provinceName || '',
            zipCode: parsed.zipCode || matchedRecord?.zipCode || existing?.zipCode || '',
            remarks: existing?.remarks || '',
        };

        setAddresses((prev) => existing
            ? prev.map((address) => (address.id === existing.id ? nextAddress : address))
            : [...prev, nextAddress]);
        setAddressOrder((prev) => prev.map((item) => (
            item.key === 'mailing'
                ? { ...item, addressId: nextAddress.id }
                : item
        )));
        setSelectedId(nextAddress.id);
        setSelectedOrderKey('mailing');
        setPendingOrderKey(null);
        setDraftAddress(nextAddress);

        return nextAddress;
    }, [addressOrder, addresses, thaiAddressData]);

    return {
        applyThaiIdCardAddress,
        addressOrder,
        addresses,
        closeCreateModal,
        current: draftAddress,
        createModalOpen,
        thaiAddressData,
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
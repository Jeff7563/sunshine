import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from '../../../../../utils/sweetalert';
import { requiredPhoneNumber } from '../../../../../utils/validation';
import type { CustomerAddress, CustomerAddressOrderItem, CustomerAddressOrderKey, ThaiTambon } from '../types';
import { thGeographyAPI } from '@/regionAPI/th';
import type { ThTambon } from '@/regionAPI/th/types';
import { useCtmAddressType } from '@/regionAPI/ctm/ctm_address_type';
import type { CtmAddressTypeRecord } from '@/regionAPI/ctm/ctm_address_type';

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
    phone2: '',
    email: '',
    remarks: '',
    lat: null,
    lng: null,
});

const normalizeZipCode = (value: unknown): string => {
    const text = String(value ?? '').trim();
    return /^\d{5}$/.test(text) ? text : '';
};

const debugAddress = (...args: unknown[]) => {
    if ((import.meta as any).env?.DEV) {
        console.log('[CustomerAddressForm]', ...args);
    }
};

const pickString = (value: unknown): string => String(value ?? '').trim();

const normalizeAreaName = (value: unknown): string => {
    return String(value ?? '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '')
        .replace(/^(จังหวัด|จ\.|อำเภอ|อ\.|ตำบล|ต\.|เขต|แขวง)/, '');
};

const createAreaKey = (tambonName: unknown, amphurName: unknown, provinceName: unknown): string => {
    return [
        normalizeAreaName(tambonName),
        normalizeAreaName(amphurName),
        normalizeAreaName(provinceName),
    ].join('|');
};

const toInternalTambon = (row: ThTambon | Record<string, unknown>): ThaiTambon => {
    const anyRow = row as Record<string, unknown>;

    return {
        tambonCode: pickString(anyRow.tambon_code ?? anyRow.tambonCode),
        tambonName: pickString(anyRow.tambon_name ?? anyRow.tambonName),
        amphurCode: pickString(anyRow.amphur_code ?? anyRow.amphurCode),
        amphurName: pickString(anyRow.amphur_name ?? anyRow.amphurName),
        provinceCode: pickString(anyRow.province_code ?? anyRow.provinceCode),
        provinceName: pickString(anyRow.province_name ?? anyRow.provinceName),
        zipCode: normalizeZipCode(anyRow.zip_code ?? anyRow.zipCode),
    };
};

const enrichZipCodesFromDistrictData = async (rows: ThaiTambon[]): Promise<ThaiTambon[]> => {
    const missingZipCount = rows.filter((row) => !row.zipCode).length;
    if (missingZipCount === 0) return rows;

    try {
        const [districts, amphures, provinces] = await Promise.all([
            thGeographyAPI.listDistricts(),
            thGeographyAPI.listAmphures(),
            thGeographyAPI.listProvinces(),
        ]);

        const amphureById = new Map<number, { name_th: string; province_id: number }>();
        for (const amphure of amphures) {
            amphureById.set(amphure.id, {
                name_th: amphure.name_th,
                province_id: amphure.province_id,
            });
        }

        const provinceById = new Map<number, string>();
        for (const province of provinces) {
            provinceById.set(province.id, province.name_th);
        }

        const zipByAreaKey = new Map<string, string>();
        for (const district of districts) {
            const zip = normalizeZipCode(district.zip_code);
            if (!zip) continue;

            const amphure = amphureById.get(district.amphure_id);
            if (!amphure) continue;

            const provinceName = provinceById.get(amphure.province_id);
            if (!provinceName) continue;

            const areaKey = createAreaKey(district.name_th, amphure.name_th, provinceName);
            if (!areaKey || areaKey === '||') continue;

            const existing = zipByAreaKey.get(areaKey);
            if (!existing) {
                zipByAreaKey.set(areaKey, zip);
            }
        }

        const enrichedRows = rows.map((row) => {
            if (row.zipCode) return row;
            const areaKey = createAreaKey(row.tambonName, row.amphurName, row.provinceName);
            const fallbackZip = zipByAreaKey.get(areaKey) ?? '';
            return {
                ...row,
                zipCode: fallbackZip,
            };
        });

        debugAddress('enrichZipCodesFromDistrictData result', {
            beforeMissingZipCount: missingZipCount,
            afterMissingZipCount: enrichedRows.filter((row) => !row.zipCode).length,
            districtsCount: districts.length,
            amphuresCount: amphures.length,
            provincesCount: provinces.length,
        });

        return enrichedRows;
    } catch (err) {
        debugAddress('enrichZipCodesFromDistrictData error', err);
        return rows;
    }
};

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
    const areaBoundary = '(?:ตำบล|ต\\.|อำเภอ|อ\\.|จังหวัด|จ\\.|หมู่(?:ที่)?|รหัสไปรษณีย์|\\d{5}|$)';
    const soi = text.match(new RegExp(`(?:ซอย|ซ\\.)\\s*(.+?)(?=\\s*${areaBoundary})`))?.[1]?.trim() ?? '';
    const road = text.match(new RegExp(`(?:ถนน|ถ\\.)\\s*(.+?)(?=\\s*${areaBoundary})`))?.[1]?.trim() ?? '';

    return {
        houseNo,
        village: villageNo,
        soi,
        road,
        zipCode,
        tambonName,
        amphurName,
        provinceName,
    };
};

const pickZipCode = (rows: ThaiTambon[]): string => {
    const zipCodes = Array.from(new Set(rows.map((item) => normalizeZipCode(item.zipCode)).filter(Boolean)));
    return zipCodes.length === 1 ? (zipCodes[0] ?? '') : '';
};

const resolveTambonRecord = (dataset: ThaiTambon[], item: Record<string, unknown>): ThaiTambon | null => {
    const tambonCode = String(item.tambonCode ?? '').trim();
    const tambonName = String(item.tambonName ?? '').trim();
    const amphurCode = String(item.amphurCode ?? '').trim();
    const provinceCode = String(item.provinceCode ?? '').trim();

    if (tambonCode) {
        const byCode = dataset.find((row) => row.tambonCode === tambonCode);
        if (byCode) return byCode;
    }

    if (tambonName) {
        const byName = dataset.find((row) => {
            if (row.tambonName !== tambonName) return false;
            if (amphurCode && row.amphurCode !== amphurCode) return false;
            if (provinceCode && row.provinceCode !== provinceCode) return false;
            return true;
        });
        if (byName) return byName;
    }

    return null;
};

export const useCustomerAddressForm = () => {
    // Fetch address types from API
    const { data: addressTypeData = [] } = useCtmAddressType();

    // Transform API data to orderOptions format: { key: code, label: name }
    const orderOptions = useMemo(
        () => addressTypeData.map((item: CtmAddressTypeRecord) => ({
            key: item.code as CustomerAddressOrderKey,
            label: item.name,
        })),
        [addressTypeData]
    );

    const [thaiAddressData, setThaiAddressData] = useState<ThaiTambon[]>([]);
    const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
        useEffect(() => {
            let alive = true;
            thGeographyAPI
                .listTambons()
                .then(async (rows) => {
                    if (!alive) return;
                    debugAddress('listTambons raw rows', {
                        count: rows.length,
                        firstRow: rows[0] ?? null,
                    });

                    const mappedRows = rows
                        .map((row) => toInternalTambon(row as unknown as Record<string, unknown>))
                        .filter((row) => Boolean(row.tambonName && row.amphurName && row.provinceName));

                    const missingZipCount = mappedRows.filter((row) => !row.zipCode).length;
                    debugAddress('listTambons mapped rows', {
                        count: mappedRows.length,
                        missingZipCount,
                        firstMapped: mappedRows[0] ?? null,
                    });

                    const finalRows = await enrichZipCodesFromDistrictData(mappedRows);
                    if (!alive) return;

                    setThaiAddressData(finalRows);
                })
                .catch((err) => {
                    if (!alive) return;
                    debugAddress('listTambons error', err);
                    setThaiAddressData([]);
                });

            return () => {
                alive = false;
            };
        }, []);

    // Initialize addressOrder from API data
    // Use addressTypeData instead of orderOptions to avoid infinite loop
    // since orderOptions is derived from addressTypeData via useMemo
    useEffect(() => {
        if (orderOptions.length > 0) {
            setAddressOrder((prev) => {
                // If prev is empty, initialize all with null addressId
                if (prev.length === 0) {
                    return orderOptions.map((item) => ({ ...item, addressId: null }));
                }
                // Otherwise, preserve existing addressId values where keys match
                const existingMap = new Map(prev.map((p) => [p.key, p.addressId]));
                return orderOptions.map((item) => ({
                    ...item,
                    addressId: existingMap.get(item.key) ?? null,
                }));
            });
        }
    }, [addressTypeData]); //eslint-disable-line react-hooks/exhaustive-deps

    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [draftAddress, setDraftAddress] = useState<CustomerAddress>(() => createEmptyAddress());
    // Initialize with empty array, will be populated from API via useEffect
    const [addressOrder, setAddressOrder] = useState<CustomerAddressOrderItem[]>([]);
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
        const selectedTambon = resolveTambonRecord(thaiAddressData, item);
        const tambon = selectedTambon ?? toInternalTambon(item);
        setDraftAddress((prev) => {
            const inferredTambonZipCode = pickZipCode(
                thaiAddressData.filter((record) => {
                    if (tambon.tambonCode) return record.tambonCode === tambon.tambonCode;
                    if (tambon.tambonName && record.tambonName !== tambon.tambonName) return false;
                    if (tambon.amphurCode && record.amphurCode !== tambon.amphurCode) return false;
                    if (tambon.provinceCode && record.provinceCode !== tambon.provinceCode) return false;
                    return true;
                }),
            );
            const nextZipCode = normalizeZipCode(tambon.zipCode) || inferredTambonZipCode || normalizeZipCode(prev.zipCode);

            debugAddress('handleTambonSelect zip decision', {
                input: item,
                selectedTambon,
                normalizedTambon: tambon,
                inferredTambonZipCode,
                prevZip: prev.zipCode,
                nextZipCode,
            });

            return {
                ...prev,
                tambonCode: tambon.tambonCode,
                tambonName: tambon.tambonName,
                amphurCode: tambon.amphurCode,
                amphurName: tambon.amphurName,
                provinceCode: tambon.provinceCode,
                provinceName: tambon.provinceName,
                zipCode: nextZipCode,
            };
        });
    }, [thaiAddressData]);

    const handleAmphurSelect = useCallback((item: Record<string, unknown>) => {
        const amphur = toInternalTambon(item);
        const tambonBelongs = draftAddress.tambonCode
            ? thaiAddressData.some((record) => record.tambonCode === draftAddress.tambonCode && record.amphurCode === amphur.amphurCode)
            : false;
        const amphurRows = thaiAddressData.filter((record) => record.amphurCode === amphur.amphurCode);
        const inferredZipCode = pickZipCode(amphurRows);
        const selectedTambonZipCode = tambonBelongs
            ? normalizeZipCode(thaiAddressData.find((record) => record.tambonCode === draftAddress.tambonCode && record.amphurCode === amphur.amphurCode)?.zipCode ?? '')
            : '';
        setDraftAddress((prev) => {
            const nextZipCode = selectedTambonZipCode || inferredZipCode || normalizeZipCode(prev.zipCode);

            debugAddress('handleAmphurSelect zip decision', {
                input: item,
                normalizedAmphur: amphur,
                tambonBelongs,
                selectedTambonZipCode,
                inferredZipCode,
                prevZip: prev.zipCode,
                nextZipCode,
            });

            return {
                ...prev,
                tambonCode: tambonBelongs ? prev.tambonCode : '',
                tambonName: tambonBelongs ? prev.tambonName : '',
                amphurCode: amphur.amphurCode,
                amphurName: amphur.amphurName,
                provinceCode: amphur.provinceCode,
                provinceName: amphur.provinceName,
                zipCode: nextZipCode,
            };
        });
    }, [draftAddress.tambonCode, thaiAddressData]);

    const handleProvinceSelect = useCallback((item: Record<string, unknown>) => {
        const province = toInternalTambon(item);
        const amphurBelongs = draftAddress.amphurCode
            ? thaiAddressData.some((record) => record.amphurCode === draftAddress.amphurCode && record.provinceCode === province.provinceCode)
            : false;
        const tambonBelongs = amphurBelongs && draftAddress.tambonCode
            ? thaiAddressData.some((record) => record.tambonCode === draftAddress.tambonCode && record.amphurCode === draftAddress.amphurCode)
            : false;
        const provinceRows = thaiAddressData.filter((record) => record.provinceCode === province.provinceCode);
        const inferredZipCode = pickZipCode(provinceRows);
        const selectedTambonZipCode = tambonBelongs
            ? normalizeZipCode(thaiAddressData.find((record) => record.tambonCode === draftAddress.tambonCode && record.amphurCode === draftAddress.amphurCode)?.zipCode ?? '')
            : '';
        setDraftAddress((prev) => {
            const nextZipCode = selectedTambonZipCode || inferredZipCode || normalizeZipCode(prev.zipCode);

            debugAddress('handleProvinceSelect zip decision', {
                input: item,
                normalizedProvince: province,
                amphurBelongs,
                tambonBelongs,
                selectedTambonZipCode,
                inferredZipCode,
                prevZip: prev.zipCode,
                nextZipCode,
            });

            return {
                ...prev,
                tambonCode: tambonBelongs ? prev.tambonCode : '',
                tambonName: tambonBelongs ? prev.tambonName : '',
                amphurCode: amphurBelongs ? prev.amphurCode : '',
                amphurName: amphurBelongs ? prev.amphurName : '',
                provinceCode: province.provinceCode,
                provinceName: province.provinceName,
                zipCode: nextZipCode,
            };
        });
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
        // Find 'mailing' key case-insensitively from dynamic orderOptions
        const mailingKey = orderOptions.find((item) => String(item.key).toLowerCase() === 'mailing')?.key ?? null;

        const parsed = parseThaiIdCardAddress(rawAddress, thaiAddressData);
        const matchedRecord = thaiAddressData.find((item) =>
            (!parsed.tambonName || item.tambonName === parsed.tambonName)
            && (!parsed.amphurName || item.amphurName === parsed.amphurName)
            && (!parsed.provinceName || item.provinceName === parsed.provinceName)
        ) ?? null;

        const mailingAddressId = mailingKey
            ? addressOrder.find((item) => item.key === mailingKey)?.addressId ?? null
            : null;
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
            zipCode:
                normalizeZipCode(parsed.zipCode)
                || normalizeZipCode(matchedRecord?.zipCode)
                || normalizeZipCode(existing?.zipCode)
                || '',
            remarks: existing?.remarks || '',
        };

        debugAddress('applyThaiIdCardAddress zip decision', {
            rawAddress,
            parsed,
            matchedRecord,
            existingZip: existing?.zipCode ?? '',
            finalZip: nextAddress.zipCode,
        });

        setAddresses((prev) => existing
            ? prev.map((address) => (address.id === existing.id ? nextAddress : address))
            : [...prev, nextAddress]);
        setAddressOrder((prev) => prev.map((item) => (
            mailingKey && item.key === mailingKey
                ? { ...item, addressId: nextAddress.id }
                : item
        )));
        setSelectedId(nextAddress.id);
        setSelectedOrderKey(mailingKey);
        setPendingOrderKey(null);
        setDraftAddress(nextAddress);

        return nextAddress;
    }, [addressOrder, addresses, thaiAddressData, orderOptions]);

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
        orderOptions,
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
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from '@/utils/sweetalert';
import { requiredPhoneNumber } from '@/utils/validation';
import { thGeographyAPI } from '@/regionAPI/th';
import type { ThTambon } from '@/regionAPI/th/types';
import { useCtmAddressType } from '@/regionAPI/ctm/ctm_address_type';
import type { CtmAddressTypeRecord } from '@/regionAPI/ctm/ctm_address_type';
import { ctmCustomersAPI } from './api';

// ── Types ──────────────────────────────────────────────────────────────────

export interface ThaiTambon {
  [key: string]: string;
  tambonCode: string;
  tambonName: string;
  amphurCode: string;
  amphurName: string;
  provinceCode: string;
  provinceName: string;
  zipCode: string;
}

export interface CustomerAddress {
  id: number;
  dbId?: number;
  addressType?: string;
  houseNo: string;
  soi: string;
  road: string;
  village: string;
  tambonCode: string;
  tambonName: string;
  amphurCode: string;
  amphurName: string;
  provinceCode: string;
  provinceName: string;
  zipCode: string;
  phone: string;
  phone2: string;
  email: string;
  remarks: string;
  lat: number | null;
  lng: number | null;
}

export type CustomerAddressOrderKey = string;

export interface CustomerAddressOrderItem {
  key: CustomerAddressOrderKey;
  label: string;
  addressId: number | null;
}

// ── Helpers ────────────────────────────────────────────────────────────────

const createEmptyAddress = (): CustomerAddress => ({
  id: Date.now(),
  houseNo: '', soi: '', road: '', village: '',
  tambonCode: '', tambonName: '',
  amphurCode: '', amphurName: '',
  provinceCode: '', provinceName: '',
  zipCode: '', phone: '', phone2: '', email: '', remarks: '',
  lat: null, lng: null,
});

const normalizeZipCode = (value: unknown): string => {
  const text = String(value ?? '').trim();
  return /^\d{5}$/.test(text) ? text : '';
};

const pickString = (value: unknown): string => String(value ?? '').trim();

export const normalizeAreaName = (value: unknown): string =>
  String(value ?? '').trim().toLowerCase().replace(/\s+/g, '')
    .replace(/^(จังหวัด|จ\.|อำเภอ|อ\.|ตำบล|ต\.|เขต|แขวง)/, '');



const toInternalTambon = (row: ThTambon | Record<string, unknown>): ThaiTambon => {
  const r = row as Record<string, unknown>;
  return {
    tambonCode: pickString(r.tambon_code ?? r.tambonCode),
    tambonName: pickString(r.tambon_name ?? r.tambonName),
    amphurCode: pickString(r.amphur_code ?? r.amphurCode),
    amphurName: pickString(r.amphur_name ?? r.amphurName),
    provinceCode: pickString(r.province_code ?? r.provinceCode),
    provinceName: pickString(r.province_name ?? r.provinceName),
    zipCode: normalizeZipCode(r.zip_code ?? r.zipCode),
  };
};


const findLongestMatch = (text: string, values: string[]): string =>
  values.filter((v) => v && text.includes(v)).sort((a, b) => b.length - a.length)[0] ?? '';

export const parseThaiIdCardAddress = (rawAddress: string, dataset: ThaiTambon[]) => {
  const text = rawAddress.replace(/\s+/g, ' ').trim();
  if (!text) return { houseNo: '', village: '', soi: '', road: '', zipCode: '', tambonName: '', amphurName: '', provinceName: '' };

  const zipCode = text.match(/(\d{5})(?!.*\d)/)?.[1] ?? '';
  const provinceName = findLongestMatch(text, [...new Set(dataset.map((i) => i.provinceName))]);
  const provinceRows = provinceName ? dataset.filter((i) => i.provinceName === provinceName) : dataset;
  const amphurName = findLongestMatch(text, [...new Set(provinceRows.map((i) => i.amphurName))]);
  const amphurRows = amphurName ? provinceRows.filter((i) => i.amphurName === amphurName) : provinceRows;
  const tambonName = findLongestMatch(text, [...new Set(amphurRows.map((i) => i.tambonName))]);
  const houseNo = text.match(/(?:เลขที่|บ้านเลขที่)?\s*(\d+[\/\-]?\d*)/)?.[1] ?? '';
  const villageNo = text.match(/หมู่(?:ที่)?\s*(\d+)/)?.[1] ?? '';
  const area = '(?:ตำบล|ต\\.|อำเภอ|อ\\.|จังหวัด|จ\\.|หมู่(?:ที่)?|รหัสไปรษณีย์|\\d{5}|$)';
  const soi = text.match(new RegExp(`(?:ซอย|ซ\\.)\\s*(.+?)(?=\\s*${area})`))?.[1]?.trim() ?? '';
  const road = text.match(new RegExp(`(?:ถนน|ถ\\.)\\s*(.+?)(?=\\s*${area})`))?.[1]?.trim() ?? '';
  return { houseNo, village: villageNo, soi, road, zipCode, tambonName, amphurName, provinceName };
};

const pickZipCode = (rows: ThaiTambon[]): string => {
  const zips = [...new Set(rows.map((i) => normalizeZipCode(i.zipCode)).filter(Boolean))];
  return zips.length === 1 ? (zips[0] ?? '') : '';
};

const resolveTambonRecord = (dataset: ThaiTambon[], item: Record<string, unknown>): ThaiTambon | null => {
  const tambonCode = String(item.tambonCode ?? '').trim();
  const tambonName = String(item.tambonName ?? '').trim();
  const amphurCode = String(item.amphurCode ?? '').trim();
  const provinceCode = String(item.provinceCode ?? '').trim();
  if (tambonCode) {
    const byCode = dataset.find((r) => r.tambonCode === tambonCode);
    if (byCode) return byCode;
  }
  if (tambonName) {
    const byName = dataset.find((r) => {
      if (r.tambonName !== tambonName) return false;
      if (amphurCode && r.amphurCode !== amphurCode) return false;
      if (provinceCode && r.provinceCode !== provinceCode) return false;
      return true;
    });
    if (byName) return byName;
  }
  return null;
};

// ── Hook ───────────────────────────────────────────────────────────────────

export const useCustomerAddressForm = () => {
  const { data: addressTypeData = [] } = useCtmAddressType();

  const orderOptions = useMemo(
    () => addressTypeData.map((item: CtmAddressTypeRecord) => ({ key: item.code as CustomerAddressOrderKey, label: item.name })),
    [addressTypeData],
  );

  const [thaiAddressData, setThaiAddressData] = useState<ThaiTambon[]>([]);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [addressOrder, setAddressOrder] = useState<CustomerAddressOrderItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draftAddress, setDraftAddress] = useState<CustomerAddress>(() => createEmptyAddress());
  const [selectedOrderKey, setSelectedOrderKey] = useState<CustomerAddressOrderKey | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [pendingOrderKey, setPendingOrderKey] = useState<CustomerAddressOrderKey | null>(null);

  useEffect(() => {
    let alive = true;
    thGeographyAPI.listTambons().then(async (rows) => {
      if (!alive) return;
      const mapped = rows
        .map((r) => toInternalTambon(r as unknown as Record<string, unknown>))
        .filter((r) => Boolean(r.tambonName && r.amphurName && r.provinceName));
      if (alive) setThaiAddressData(mapped);
    }).catch(() => { if (alive) setThaiAddressData([]); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (orderOptions.length === 0) return;
    setAddressOrder((prev) => {
      if (prev.length === 0) return orderOptions.map((i) => ({ ...i, addressId: null }));
      const existing = new Map(prev.map((p) => [p.key, p.addressId]));
      return orderOptions.map((i) => ({ ...i, addressId: existing.get(i.key) ?? null }));
    });
  }, [addressTypeData]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (addressOrder.length === 0) return;
    setAddressOrder((prev) =>
      prev.map((item) => ({
        ...item,
        addressId: item.addressId !== null && addresses.some((a) => a.id === item.addressId) ? item.addressId : null,
      })),
    );
  }, [addresses]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedAddress = useMemo(
    () => (selectedId !== null ? (addresses.find((a) => a.id === selectedId) ?? null) : null),
    [addresses, selectedId],
  );
  const idx = useMemo(
    () => (selectedId !== null ? addresses.findIndex((a) => a.id === selectedId) : -1),
    [addresses, selectedId],
  );
  const isCreatingNew = selectedId === null;
  const hasDraftContent = useMemo(
    () => Object.entries(draftAddress).some(([k, v]) => k !== 'id' && v !== '' && v !== null),
    [draftAddress],
  );
  const hasUnsavedChanges = useMemo(
    () => (isCreatingNew ? hasDraftContent : JSON.stringify(selectedAddress) !== JSON.stringify(draftAddress)),
    [draftAddress, hasDraftContent, isCreatingNew, selectedAddress],
  );

  useEffect(() => {
    if (selectedAddress) setDraftAddress(selectedAddress);
  }, [selectedAddress]);

  useEffect(() => {
    if (selectedId === null) { setSelectedOrderKey(pendingOrderKey ?? null); return; }
    const matched = addressOrder.find((i) => i.addressId === selectedId);
    setSelectedOrderKey(matched?.key ?? null);
  }, [addressOrder, pendingOrderKey, selectedId]);

  const tambonLookupData = useMemo(() =>
    draftAddress.amphurCode ? thaiAddressData.filter((t) => t.amphurCode === draftAddress.amphurCode) : thaiAddressData,
    [draftAddress.amphurCode, thaiAddressData],
  );

  const amphurLookupData = useMemo(() => {
    let source = thaiAddressData;
    if (draftAddress.tambonCode) source = thaiAddressData.filter((t) => t.tambonCode === draftAddress.tambonCode);
    else if (draftAddress.provinceCode) source = thaiAddressData.filter((t) => t.provinceCode === draftAddress.provinceCode);
    const seen = new Set<string>();
    return source.filter((t) => { if (seen.has(t.amphurCode)) return false; seen.add(t.amphurCode); return true; });
  }, [draftAddress.provinceCode, draftAddress.tambonCode, thaiAddressData]);

  const provinceLookupData = useMemo(() => {
    const source = draftAddress.amphurCode ? thaiAddressData.filter((t) => t.amphurCode === draftAddress.amphurCode) : thaiAddressData;
    const seen = new Set<string>();
    return source.filter((t) => { if (seen.has(t.provinceCode)) return false; seen.add(t.provinceCode); return true; });
  }, [draftAddress.amphurCode, thaiAddressData]);

  const setField = useCallback(<K extends keyof CustomerAddress>(field: K, value: CustomerAddress[K]) => {
    setDraftAddress((prev) => ({ ...prev, [field]: value }));
  }, []);

  const resetDraft = useCallback(() => { setSelectedId(null); setDraftAddress(createEmptyAddress()); }, []);
  const handleAdd = useCallback(() => { setPendingOrderKey(null); resetDraft(); }, [resetDraft]);

  const openCreateModal = useCallback((orderKey?: CustomerAddressOrderKey) => {
    setPendingOrderKey(orderKey ?? null);
    setCreateModalOpen(true);
    resetDraft();
  }, [resetDraft]);

  const closeCreateModal = useCallback(() => {
    setCreateModalOpen(false);
    setPendingOrderKey(null);
    if (selectedId === null) resetDraft();
  }, [resetDraft, selectedId]);

  const applyAddressOrderSelection = useCallback((addressId: number, selectedKey: CustomerAddressOrderKey | null) => {
    setAddressOrder((prev) => prev.map((item) => {
      if (item.key === selectedKey) return { ...item, addressId };
      if (item.addressId === addressId) return { ...item, addressId: null };
      return item;
    }));
  }, []);

  const handleSave = useCallback(async () => {
    if (!hasUnsavedChanges) return false;
    const phoneValidation = requiredPhoneNumber.safeParse(draftAddress.phone);
    if (!phoneValidation.success) { await Alert.error(phoneValidation.error.issues[0]?.message ?? 'เบอร์โทรศัพท์ไม่ถูกต้อง'); return false; }
    applyAddressOrderSelection(draftAddress.id, selectedOrderKey);
    if (isCreatingNew) {
      setAddresses((prev) => [...prev, draftAddress]);
      setSelectedId(draftAddress.id);
      await Alert.success('บันทึกข้อมูลที่อยู่เรียบร้อย');
    } else {
      setAddresses((prev) => prev.map((a) => (a.id === selectedId ? draftAddress : a)));
      await Alert.success('บันทึกการแก้ไขที่อยู่เรียบร้อย');
    }
    setPendingOrderKey(null);
    if (createModalOpen) closeCreateModal();
    return true;
  }, [applyAddressOrderSelection, closeCreateModal, createModalOpen, draftAddress, hasUnsavedChanges, isCreatingNew, selectedId, selectedOrderKey]);

  const handleDelete = useCallback(async () => {
    if (selectedId === null) { resetDraft(); Alert.info('ล้างข้อมูลรายการใหม่เรียบร้อย'); return; }
    const result = await Alert.confirmDelete('ต้องการลบข้อมูลที่อยู่นี้จริงใช่ไหม');
    if (!result.isConfirmed) return;
    const toDelete = addresses.find((a) => a.id === selectedId);
    if (toDelete?.dbId) setDeletedDbIds((prev) => [...prev, toDelete.dbId!]);
    const next = addresses.filter((a) => a.id !== selectedId);
    const fallback = next[Math.max(0, idx - 1)] ?? null;
    setAddresses(next);
    if (fallback) { setSelectedId(fallback.id); setDraftAddress(fallback); } else resetDraft();
    Alert.success('ลบข้อมูลที่อยู่เรียบร้อย');
  }, [addresses, idx, resetDraft, selectedId]);

  const handleTambonSelect = useCallback((item: Record<string, unknown>) => {
    const selected = resolveTambonRecord(thaiAddressData, item);
    const tambon = selected ?? toInternalTambon(item);
    setDraftAddress((prev) => {
      const inferredZip = pickZipCode(thaiAddressData.filter((r) => {
        if (tambon.tambonCode) return r.tambonCode === tambon.tambonCode;
        if (tambon.tambonName && r.tambonName !== tambon.tambonName) return false;
        if (tambon.amphurCode && r.amphurCode !== tambon.amphurCode) return false;
        if (tambon.provinceCode && r.provinceCode !== tambon.provinceCode) return false;
        return true;
      }));
      return { ...prev, tambonCode: tambon.tambonCode, tambonName: tambon.tambonName, amphurCode: tambon.amphurCode, amphurName: tambon.amphurName, provinceCode: tambon.provinceCode, provinceName: tambon.provinceName, zipCode: normalizeZipCode(tambon.zipCode) || inferredZip || normalizeZipCode(prev.zipCode) };
    });
  }, [thaiAddressData]);

  const handleAmphurSelect = useCallback((item: Record<string, unknown>) => {
    const amphur = toInternalTambon(item);
    const tambonBelongs = draftAddress.tambonCode ? thaiAddressData.some((r) => r.tambonCode === draftAddress.tambonCode && r.amphurCode === amphur.amphurCode) : false;
    const amphurRows = thaiAddressData.filter((r) => r.amphurCode === amphur.amphurCode);
    const inferredZip = pickZipCode(amphurRows);
    const tambonZip = tambonBelongs ? normalizeZipCode(thaiAddressData.find((r) => r.tambonCode === draftAddress.tambonCode && r.amphurCode === amphur.amphurCode)?.zipCode ?? '') : '';
    setDraftAddress((prev) => ({ ...prev, tambonCode: tambonBelongs ? prev.tambonCode : '', tambonName: tambonBelongs ? prev.tambonName : '', amphurCode: amphur.amphurCode, amphurName: amphur.amphurName, provinceCode: amphur.provinceCode, provinceName: amphur.provinceName, zipCode: tambonZip || inferredZip || normalizeZipCode(prev.zipCode) }));
  }, [draftAddress.tambonCode, thaiAddressData]);

  const handleProvinceSelect = useCallback((item: Record<string, unknown>) => {
    const province = toInternalTambon(item);
    const amphurBelongs = draftAddress.amphurCode ? thaiAddressData.some((r) => r.amphurCode === draftAddress.amphurCode && r.provinceCode === province.provinceCode) : false;
    const tambonBelongs = amphurBelongs && draftAddress.tambonCode ? thaiAddressData.some((r) => r.tambonCode === draftAddress.tambonCode && r.amphurCode === draftAddress.amphurCode) : false;
    const inferredZip = pickZipCode(thaiAddressData.filter((r) => r.provinceCode === province.provinceCode));
    const tambonZip = tambonBelongs ? normalizeZipCode(thaiAddressData.find((r) => r.tambonCode === draftAddress.tambonCode && r.amphurCode === draftAddress.amphurCode)?.zipCode ?? '') : '';
    setDraftAddress((prev) => ({ ...prev, tambonCode: tambonBelongs ? prev.tambonCode : '', tambonName: tambonBelongs ? prev.tambonName : '', amphurCode: amphurBelongs ? prev.amphurCode : '', amphurName: amphurBelongs ? prev.amphurName : '', provinceCode: province.provinceCode, provinceName: province.provinceName, zipCode: tambonZip || inferredZip || normalizeZipCode(prev.zipCode) }));
  }, [draftAddress.amphurCode, draftAddress.tambonCode, thaiAddressData]);

  const handleMapPin = useCallback((lat: number, lng: number) => {
    setDraftAddress((prev) => ({ ...prev, lat, lng }));
  }, []);

  const handleSelectedOrderKeyChange = useCallback((key: CustomerAddressOrderKey | null) => {
    setSelectedOrderKey(key);
  }, []);

  const handleAddressOrderChange = useCallback((key: CustomerAddressOrderKey, addressId: number | null) => {
    setAddressOrder((prev) => prev.map((i) => (i.key === key ? { ...i, addressId } : i)));
  }, []);

  const applyThaiIdCardAddress = useCallback((rawAddress: string) => {
    const mailingKey = orderOptions.find((i) =>
      ['id_card', 'mailing', 'idcard'].includes(String(i.key).toLowerCase())
    )?.key ?? null;

    const parsed = parseThaiIdCardAddress(rawAddress, thaiAddressData);
    const matchedRecord = thaiAddressData.find((i) =>
      (!parsed.tambonName || i.tambonName === parsed.tambonName)
      && (!parsed.amphurName || i.amphurName === parsed.amphurName)
      && (!parsed.provinceName || i.provinceName === parsed.provinceName)
    ) ?? null;

    const mailingAddressId = mailingKey ? addressOrder.find((i) => i.key === mailingKey)?.addressId ?? null : null;
    const existing = mailingAddressId !== null ? addresses.find((a) => a.id === mailingAddressId) ?? null : null;

    const next: CustomerAddress = {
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
      zipCode: normalizeZipCode(parsed.zipCode) || normalizeZipCode(matchedRecord?.zipCode) || normalizeZipCode(existing?.zipCode) || '',
      remarks: existing?.remarks || '',
    };

    setAddresses((prev) => existing ? prev.map((a) => (a.id === existing.id ? next : a)) : [...prev, next]);
    setAddressOrder((prev) => prev.map((i) => (mailingKey && i.key === mailingKey ? { ...i, addressId: next.id } : i)));
    setSelectedId(next.id);
    setSelectedOrderKey(mailingKey);
    setPendingOrderKey(null);
    setDraftAddress(next);
    return next;
  }, [addressOrder, addresses, thaiAddressData, orderOptions]);

  const loadFromServer = useCallback(async (customerId: number) => {
    const rows = await ctmCustomersAPI.listAddresses(customerId);
    const loaded: CustomerAddress[] = rows.map((r) => ({
      id: Number(r.id ?? r.address_id ?? Date.now()),
      dbId: Number(r.id ?? r.address_id),
      addressType: String(r.addressType ?? r.address_type ?? ''),
      houseNo: String(r.houseNo ?? r.house_no ?? ''),
      soi: String(r.soi ?? ''),
      road: String(r.road ?? ''),
      village: String(r.village ?? ''),
      tambonCode: String(r.tambonCode ?? r.tambon_code ?? ''),
      tambonName: String(r.tambonName ?? r.tambon_name ?? ''),
      amphurCode: String(r.amphurCode ?? r.amphur_code ?? ''),
      amphurName: String(r.amphurName ?? r.amphur_name ?? ''),
      provinceCode: String(r.provinceCode ?? r.province_code ?? ''),
      provinceName: String(r.provinceName ?? r.province_name ?? ''),
      zipCode: String(r.zipCode ?? r.zip_code ?? ''),
      phone: String(r.phone ?? ''),
      phone2: String(r.phone2 ?? ''),
      email: String(r.email ?? ''),
      remarks: String(r.remarks ?? ''),
      lat: r.lat != null ? Number(r.lat) : null,
      lng: r.lng != null ? Number(r.lng) : null,
    }));
    setAddresses(loaded);
    setAddressOrder((prev) =>
      prev.map((item) => {
        const match = loaded.find((a) => a.addressType === item.key);
        return match ? { ...item, addressId: match.id } : item;
      }),
    );
    return loaded;
  }, []);

  const persistToServer = useCallback(async (
    customerId: number,
    deletedDbIds: number[],
  ) => {
    for (const dbId of deletedDbIds) {
      await ctmCustomersAPI.deleteAddress(customerId, dbId);
    }
    const next: CustomerAddress[] = [];
    for (const addr of addresses) {
      const orderKey = addressOrder.find((o) => o.addressId === addr.id)?.key ?? addr.addressType ?? '';
      const payload = {
        addressType: orderKey,
        houseNo: addr.houseNo, village: addr.village, soi: addr.soi, road: addr.road,
        tambonCode: addr.tambonCode, tambonName: addr.tambonName,
        amphurCode: addr.amphurCode, amphurName: addr.amphurName,
        provinceCode: addr.provinceCode, provinceName: addr.provinceName,
        zipCode: addr.zipCode, phone: addr.phone, phone2: addr.phone2,
        email: addr.email, remarks: addr.remarks, lat: addr.lat, lng: addr.lng,
      };
      if (addr.dbId) {
        await ctmCustomersAPI.updateAddress(customerId, addr.dbId, payload);
        next.push(addr);
      } else {
        const created = await ctmCustomersAPI.createAddress(customerId, payload);
        next.push({ ...addr, dbId: Number(created.id ?? created.address_id) });
      }
    }
    setAddresses(next);
  }, [addresses, addressOrder]);

  const [deletedDbIds, setDeletedDbIds] = useState<number[]>([]);

  return {
    addresses, addressOrder, applyThaiIdCardAddress,
    amphurLookupData, closeCreateModal, createModalOpen,
    current: draftAddress, handleAdd, handleAddressOrderChange,
    handleAmphurSelect, handleDelete, handleMapPin,
    handleProvinceSelect, handleSave, handleSelectedOrderKeyChange,
    handleTambonSelect, hasDraftContent, hasUnsavedChanges,
    idx, isCreatingNew, openCreateModal, orderOptions,
    pendingOrderKey, provinceLookupData, selectedId, selectedOrderKey,
    setField, setSelectedId, tambonLookupData, thaiAddressData,
    loadFromServer, persistToServer, deletedDbIds,
  };
};

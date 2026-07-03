import { useCallback, useState } from "react";
import { Alert } from '@/utils/alerts/sweetalert';
import type { CustomerProfileForm, CustomerProfileItem } from '../types';
import { mapProfileItemToForm, mapRecordToProfileItem } from '../mapper';

export type CustomerFormErrorMap = Partial<Record<keyof CustomerProfileForm, string>>;

export type UseCustomerTabOptions<TSearch extends object> = {
  initialSearch: TSearch;
  getValidationErrors: (form: CustomerProfileForm) => CustomerFormErrorMap;
  isFormEmpty: (form: CustomerProfileForm) => boolean;
  filterCustomers: (customer: CustomerProfileItem, search: TSearch) => boolean;
  getAllProfiles: () => Promise<CustomerProfileItem[]>;
  getByCustomerCode: (code: string) => Promise<CustomerProfileItem | null>;
  saveProfile: (id: number | null, form: CustomerProfileForm) => Promise<CustomerProfileItem>;
};

export function useCustomerTab<TSearch extends object>(options: UseCustomerTabOptions<TSearch>) {
  const { initialSearch, getValidationErrors, isFormEmpty, filterCustomers, getAllProfiles, getByCustomerCode, saveProfile } = options;

  const [form, setForm] = useState<CustomerProfileForm>(() => mapProfileItemToForm({} as CustomerProfileItem));
  const [profileId, setProfileId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<CustomerFormErrorMap>({});
  const [search, setSearch] = useState<TSearch>(initialSearch);

  const loadByCustomerCode = useCallback(async (customerCode: string, fallback?: CustomerProfileForm) => {
    if (!customerCode.trim()) { setProfileId(null); if (fallback) setForm(fallback); return; }
    setLoading(true); setError(null);
    try {
      const existing = await getByCustomerCode(customerCode);
      if (!existing) { setProfileId(null); if (fallback) setForm(fallback); return; }
      setForm(mapProfileItemToForm(existing));
      setProfileId(existing.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ไม่สามารถโหลดข้อมูลลูกค้าได้");
      setProfileId(null);
      if (fallback) setForm(fallback);
    } finally { setLoading(false); }
  }, [getByCustomerCode]);

  const handleSelect = useCallback(async (item: Record<string, unknown>) => {
    const mapped = mapRecordToProfileItem(item);
    setForm(mapped);
    await loadByCustomerCode(mapped.customerCode, mapped);
  }, [loadByCustomerCode]);

  const handleSave = useCallback(async (): Promise<number | null> => {
    const errors = getValidationErrors(form);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      await Alert.warning(isFormEmpty(form) ? "กรุณากรอกข้อมูล" : (Object.values(errors)[0] ?? "ข้อมูลไม่ถูกต้อง"));
      return null;
    }
    setValidationErrors({}); setSaving(true); setError(null);
    try {
      const saved = await saveProfile(profileId, form);
      setForm(mapProfileItemToForm(saved));
      setProfileId(saved.id);
      await Alert.success(profileId === null ? "บันทึกข้อมูลลูกค้าเรียบร้อย" : "บันทึกการแก้ไขข้อมูลลูกค้าเรียบร้อย");
      return saved.id;
    } catch (err) {
      const message = err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลลูกค้าได้";
      setError(message);
      await Alert.error("ไม่สามารถบันทึกข้อมูลลูกค้าได้", message);
      return null;
    } finally { setSaving(false); }
  }, [form, profileId, getValidationErrors, isFormEmpty, saveProfile]);

  const handleSearch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const filtered = (await getAllProfiles()).filter((c) => filterCustomers(c, search));
      if (filtered.length === 0) { await Alert.warning("ไม่พบข้อมูลลูกค้าที่ค้นหา"); setProfileId(null); }
      else {
        setForm(mapProfileItemToForm(filtered[0]!));
        setProfileId(filtered[0]!.id);
        if (filtered.length > 1) await Alert.info(`พบ ${filtered.length} รายการ แสดงรายการแรก`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "ไม่สามารถค้นหาข้อมูลลูกค้าได้";
      setError(message);
      await Alert.error("ค้นหาข้อมูลล้มเหลว", message);
    } finally { setLoading(false); }
  }, [search, getAllProfiles, filterCustomers]);

  const handleSearchReset = useCallback(() => setSearch(initialSearch), [initialSearch]);

  const setSearchField = useCallback(<K extends keyof TSearch>(field: K, value: TSearch[K]) => {
    setSearch((prev) => ({ ...prev, [field as string]: value }));
  }, []);

  return {
    form, setForm, profileId, setProfileId,
    loading, saving, error,
    validationErrors, setValidationErrors,
    search,
    loadByCustomerCode, handleSelect, handleSave,
    handleSearch, handleSearchReset, setSearchField,
  };
}

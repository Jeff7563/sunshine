import { useCallback, useEffect, useState } from "react";
import { Alert } from '@/utils/alerts/sweetalert';
import thaiIdCardApi from "@/regionAPI/th/thai_id_reader/thaiIdCardApi";
import type { ThaiIdCardPayload, ThaiReaderServiceStatus } from "@/regionAPI/th/thai_id_reader/thaiIdCardApi";
import { customerProfileAddressSchema, customerProfileCompanySchema, customerProfilePersonSchema } from '../schemas';
import { validateForm } from '@/utils/schemas';
import {
  ctmCountryAPI,
  ctmGradeAPI,
  ctmGroupAPI,
  ctmNationalityAPI,
  ctmPrefixAPI,
  useCtmCardCitizenType,
  useCtmCustomers,
} from "@/regionAPI/ctm";
import { useCustomerTab } from './useCustomerTab';
import { mapRecordToProfileItem } from '../mapper';
import { calculateAgeFromBirthday } from '../utils';
import type { CustomerAddress, CustomerAddressOrderKey } from '../uiTypes';
import type { CtmNationalityRecord } from '@/regionAPI/ctm/ctm_nationality/types';
import type { CtmCountryRecord } from '@/regionAPI/ctm/ctm_country_customer/types';
import type { CtmGradeRecord } from '@/regionAPI/ctm/ctm_grade/types';
import type { CtmGroupRecord } from '@/regionAPI/ctm/ctm_group/types';
import type { CtmPrefixRecord } from '@/regionAPI/ctm/ctm_prefix/types';

type CustomerRecordInput = Record<string, unknown>;
import type {
  CompanySearchFields,
  CtmCustomerMutationInputRecord,
  CustomerProfileForm,
  CustomerProfileItem,
  CustomerProfileTab,
  PersonSearchFields,
} from '../types';
import type { CustomerEntityTab } from '../uiTypes';

// ── types ─────────────────────────────────────────────────────────────────────

type CustomerFormErrorMap = Partial<Record<keyof CustomerProfileForm, string>>;

type AddressValidationContext = {
  currentAddress: CustomerAddress;
  selectedOrderKey: CustomerAddressOrderKey | null;
};

type SelectOption = { value: string; label: string };

// ── pure helpers ──────────────────────────────────────────────────────────────

const isOptionActive = (item: { is_active?: unknown }): boolean => {
  if (item.is_active === undefined || item.is_active === null) return true;
  if (typeof item.is_active === 'boolean') return item.is_active;
  if (typeof item.is_active === 'number') return item.is_active !== 0;
  if (typeof item.is_active === 'string') {
    const t = item.is_active.trim().toLowerCase();
    return !t || (t !== '0' && t !== 'false' && t !== 'n' && t !== 'inactive');
  }
  return true;
};

const uniqueBy = <T>(items: T[], key: (item: T) => string): T[] => {
  const seen = new Set<string>();
  return items.filter((item) => {
    const k = key(item).trim();
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};
const uniqueOptions = (opts: SelectOption[]) => uniqueBy(opts, (o) => o.value);
const uniqueNationalityLookupRows = (rows: Record<string, unknown>[]) =>
  uniqueBy(rows, (r) => String(r.nationality_name ?? ""));

const toOption = (code: unknown, name: unknown): SelectOption | null => {
  const value = String(code ?? '').trim();
  if (!value) return null;
  return { value, label: String(name ?? '').trim() || value };
};
const toActiveOptions = (items: { is_active?: unknown; code?: unknown; name?: unknown }[]): SelectOption[] =>
  uniqueOptions(items.filter(isOptionActive).map((i) => toOption(i.code, i.name)).filter((o): o is SelectOption => o !== null));

const listNationalities = (): Promise<CtmNationalityRecord[]> =>
  (ctmNationalityAPI.listNationalities as () => Promise<CtmNationalityRecord[]>)();

const toDataUrl = (photoBase64?: string): string => {
  const p = String(photoBase64 ?? "").trim();
  if (!p) return "";
  return p.startsWith("data:") ? p : `data:image/jpeg;base64,${p}`;
};

const includesText = (value: unknown, query: string): boolean => {
  const q = String(query ?? "").trim().toLowerCase();
  return !q || String(value ?? "").toLowerCase().includes(q);
};

const toLookupItem = (item: CustomerProfileItem): Record<string, unknown> => ({
  customer_code: item.customerCode,
  full_name: item.fullName,
  first_name: item.firstName,
  last_name: item.lastName,
  customer_group: item.customerGroup,
  customer_grade: item.customerGrade,
  customer_type: item.customerType,
  card_number: item.cardNumber,
  tax_id: item.taxId,
  director_name: item.directorName,
});

const getPersonValidationPayload = (form: CustomerProfileForm) => ({
  customerCode: form.customerCode, namePrefix: form.namePrefix,
  cardType: form.cardType, cardNumber: form.cardNumber,
  country: form.country, nationality: form.nationality,
  firstName: form.firstName, lastName: form.lastName,
  customerGroup: form.customerGroup, customerGrade: form.customerGrade,
  birthday: form.birthday, age: form.age,
  cardIssuedDate: form.cardIssuedDate, cardExpiryDate: form.cardExpiryDate,
  idCardAddress: form.idCardAddress,
});

const getCompanyValidationPayload = (form: CustomerProfileForm) => ({
  customerCode: form.customerCode,
  taxId: form.taxId === null ? "" : String(form.taxId),
  fullName: form.fullName, directorName: form.directorName,
  customerGroup: form.customerGroup, customerGrade: form.customerGrade,
  idCardAddress: form.idCardAddress, contactPerson: form.contactPerson,
  phone: form.phone, email: form.email,
  companyType: form.companyType, organizationType: form.organizationType,
  branchCode: form.branchCode,
});

const getAddressValidationPayload = ({ currentAddress, selectedOrderKey }: AddressValidationContext) => ({
  addressType: selectedOrderKey ?? "",
  houseNo: currentAddress.houseNo, soi: currentAddress.soi,
  road: currentAddress.road, village: currentAddress.village,
  tambonName: currentAddress.tambonName, amphurName: currentAddress.amphurName,
  provinceName: currentAddress.provinceName, zipCode: currentAddress.zipCode,
  phone: currentAddress.phone, remarks: currentAddress.remarks,
  lat: currentAddress.lat, lng: currentAddress.lng,
});

const INITIAL_PERSON_SEARCH: PersonSearchFields = {
  cardNumber: "", firstName: "", lastName: "", customerGroup: "", customerGrade: "",
};
const INITIAL_COMPANY_SEARCH: CompanySearchFields = {
  taxId: "", companyName: "", directorName: "", customerGroup: "", customerGrade: "",
};

// ── hook ──────────────────────────────────────────────────────────────────────

export const useCustomerProfilePage = () => {
  const { refetch: refetchCustomers, createCustomer, updateCustomer } = useCtmCustomers();
  const { data: cardCitizenTypes } = useCtmCardCitizenType();

  const getAllProfiles = useCallback(async (): Promise<CustomerProfileItem[]> => {
    const rows = await refetchCustomers();
    return rows.map((row) => mapRecordToProfileItem(row as unknown as CustomerRecordInput));
  }, [refetchCustomers]);

  const getByCustomerCode = useCallback(async (customerCode: string): Promise<CustomerProfileItem | null> => {
    const rows = await refetchCustomers(customerCode);
    const exact = rows.find((row) =>
      String((row as unknown as Record<string, unknown>).customerCode ?? "").trim() === customerCode.trim()
    ) ?? rows[0];
    return exact ? mapRecordToProfileItem(exact as unknown as CustomerRecordInput) : null;
  }, [refetchCustomers]);

  const makeProfileSaver = useCallback((customerType: 'IND' | 'CORP') =>
    async (id: number | null, data: CustomerProfileForm): Promise<CustomerProfileItem> => {
      const payload: Record<string, unknown> = { ...(data as unknown as Record<string, unknown>), customerType };
      const lat = payload['lat'];
      const lng = payload['lng'];
      if (lat != null && lng != null) payload['gps'] = { lat, lng };
      const row = id === null ? await createCustomer(payload as unknown as CtmCustomerMutationInputRecord) : await updateCustomer(id, payload as unknown as CtmCustomerMutationInputRecord);
      return mapRecordToProfileItem(row as unknown as CustomerRecordInput);
    },
  [createCustomer, updateCustomer]);

  // ── shared options ────────────────────────────────────────────────────────

  const [activeTab, setActiveTab] = useState<CustomerProfileTab>("history");
  const [entityTab, setEntityTab] = useState<CustomerEntityTab>("IND");
  const [completedSteps, setCompletedSteps] = useState<Set<CustomerProfileTab>>(new Set());
  const [customerLookupData, setCustomerLookupData] = useState<Record<string, unknown>[]>([]);
  const [customerPrefixOptions, setCustomerPrefixOptions] = useState<SelectOption[]>([]);
  const [customerGroupOptions, setCustomerGroupOptions] = useState<SelectOption[]>([]);
  const [customerGradeOptions, setCustomerGradeOptions] = useState<SelectOption[]>([]);
  const [customerNationalityLookupData, setCustomerNationalityLookupData] = useState<Record<string, unknown>[]>([]);
  const [customerCountryLookupData, setCustomerCountryLookupData] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    let alive = true;
    Promise.allSettled([
      getAllProfiles(),
      ctmPrefixAPI.listPrefixes(),
      ctmGroupAPI.listGroups(),
      ctmGradeAPI.listGrades(),
      listNationalities(),
      ctmCountryAPI.listCountries(),
    ]).then((results) => {
      if (!alive) return;
      const rows      = results[0].status === 'fulfilled' ? results[0].value : [];
      const prefixes  = results[1].status === 'fulfilled' ? results[1].value : [] as CtmPrefixRecord[];
      const groups    = results[2].status === 'fulfilled' ? results[2].value : [] as CtmGroupRecord[];
      const grades    = results[3].status === 'fulfilled' ? results[3].value : [] as CtmGradeRecord[];
      const nats      = results[4].status === 'fulfilled' ? results[4].value : [] as CtmNationalityRecord[];
      const countries = results[5].status === 'fulfilled' ? results[5].value : [] as CtmCountryRecord[];

      setCustomerLookupData(rows.map(toLookupItem));

      const fromRows = (field: keyof CustomerProfileItem) =>
        uniqueOptions(rows.map((r) => toOption(r[field], r[field])).filter((o): o is SelectOption => o !== null));

      setCustomerPrefixOptions(uniqueOptions([...toActiveOptions(prefixes), ...fromRows('namePrefix')]));
      setCustomerGroupOptions(uniqueOptions([...toActiveOptions(groups), ...fromRows('customerGroup')]));
      setCustomerGradeOptions(uniqueOptions([...toActiveOptions(grades), ...fromRows('customerGrade')]));

      setCustomerNationalityLookupData(uniqueNationalityLookupRows([
        ...nats.filter(isOptionActive).map((i) => ({
          id: i.id,
          nationality_code: String(i.code ?? "").trim(),
          nationality_name: String(i.name ?? "").trim(),
        })).filter((i) => i.nationality_name),
        ...rows.flatMap((item, idx) => {
          const name = String(item.nationality ?? "").trim();
          return name ? [{ id: `p-${idx}`, nationality_code: name, nationality_name: name }] : [];
        }),
      ]));
      setCustomerCountryLookupData(countries.map((i) => ({ country_code: i.code, country_name: i.name })));
    }).catch(() => {
      if (!alive) return;
      setCustomerLookupData([]);
      setCustomerPrefixOptions([]);
      setCustomerGroupOptions([]);
      setCustomerGradeOptions([]);
      setCustomerNationalityLookupData([]);
    });
    return () => { alive = false; };
  }, []);

  // ── person tab ────────────────────────────────────────────────────────────

  const [personIdCardAvatarUrl, setPersonIdCardAvatarUrl] = useState("");
  const [personReadingCard, setPersonReadingCard] = useState(false);
  const [personReaderStatus, setPersonReaderStatus] = useState<ThaiReaderServiceStatus | null>(null);
  const [personCheckingReaderStatus, setPersonCheckingReaderStatus] = useState(false);

  const person = useCustomerTab<PersonSearchFields>({
    initialSearch: INITIAL_PERSON_SEARCH,
    getValidationErrors: (f) => validateForm(customerProfilePersonSchema, getPersonValidationPayload(f)) as CustomerFormErrorMap,
    isFormEmpty: (f) => [
      f.customerCode, f.namePrefix, f.cardType, f.cardNumber, f.country, f.nationality,
      f.firstName, f.lastName, f.customerGroup, f.customerGrade,
      f.birthday, f.age, f.cardIssuedDate, f.cardExpiryDate, f.idCardAddress,
    ].every((v) => String(v ?? "").trim() === ""),
    filterCustomers: (c, s) =>
      c.customerType === "IND" &&
      (!s.cardNumber || String(c.cardNumber ?? "").includes(s.cardNumber) || String(c.customerCode ?? "").includes(s.cardNumber)) &&
      includesText(c.firstName, s.firstName) &&
      includesText(c.lastName, s.lastName) &&
      (!s.customerGroup || String(c.customerGroup ?? "") === s.customerGroup) &&
      (!s.customerGrade || String(c.customerGrade ?? "") === s.customerGrade),
    getAllProfiles,
    getByCustomerCode,
    saveProfile: makeProfileSaver('IND'),
  });

  const setPersonField = useCallback(function <K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) {
    if (field === 'cardType') {
      const nextType = String(value ?? 'THAICARD');
      person.setForm((prev) => ({
        ...prev,
        cardType: nextType,
        cardNumber: '',
        country: nextType === 'THAICARD' ? 'Thailand' : '',
        nationality: nextType === 'THAICARD' ? 'ไทย' : '',
        customerCode: '',
        issuedBy: '',
        cardIssuedDate: '',
        cardExpiryDate: '',
      }));
      setPersonIdCardAvatarUrl('');
      person.setValidationErrors((prev) => ({ ...prev, cardType: undefined, cardNumber: undefined, country: undefined, nationality: undefined }));
      return;
    }
    if (field === 'cardNumber') {
      person.setForm((prev) => ({ ...prev, cardNumber: String(value ?? '') }));
      person.setValidationErrors((prev) => ({ ...prev, cardNumber: undefined }));
      return;
    }
    person.setForm((prev) => ({ ...prev, [field]: value }));
    person.setValidationErrors((prev) => ({ ...prev, [field]: undefined }));
  }, [person.setForm, person.setValidationErrors]);

  const handlePersonBirthdayChange = useCallback((birthday: string) => {
    person.setForm((prev) => ({ ...prev, birthday, age: calculateAgeFromBirthday(birthday) }));
    person.setValidationErrors((prev) => ({ ...prev, birthday: undefined }));
  }, [person.setForm, person.setValidationErrors]);

  const handlePersonNameChange = useCallback((field: "firstName" | "lastName", value: string) => {
    person.setForm((prev) => {
      const nextFirst = field === "firstName" ? value : prev.firstName;
      const nextLast  = field === "lastName"  ? value : prev.lastName;
      return { ...prev, [field]: value, fullName: `${nextFirst} ${nextLast}`.trim() };
    });
    person.setValidationErrors((prev) => ({ ...prev, [field]: undefined }));
  }, [person.setForm, person.setValidationErrors]);

  const handlePersonCheckReaderStatus = useCallback(async () => {
    setPersonCheckingReaderStatus(true);
    try {
      const status = await thaiIdCardApi.checkReaderService();
      setPersonReaderStatus(status);
      if (status.reachable) await Alert.success("เครื่องอ่านพร้อมใช้งาน", status.message);
      else await Alert.warning("เครื่องอ่านยังไม่พร้อม", status.message);
      return status;
    } catch (err) {
      const message = err instanceof Error ? err.message : "ตรวจสถานะเครื่องอ่านไม่สำเร็จ";
      const failed: ThaiReaderServiceStatus = { channel: 'http', reachable: false, message };
      setPersonReaderStatus(failed);
      await Alert.error("ตรวจสถานะเครื่องอ่านไม่สำเร็จ", message);
      return failed;
    } finally {
      setPersonCheckingReaderStatus(false);
    }
  }, []);

  const handlePersonReadThaiIdCard = useCallback(async (): Promise<ThaiIdCardPayload | null> => {
    setPersonReadingCard(true);
    Alert.loading("กำลังอ่านบัตรประชาชน", "กรุณาเสียบบัตรค้างไว้จนกว่าระบบจะอ่านเสร็จ");
    try {
      const card = await thaiIdCardApi.readCard();

      if (card.expiryDate) {
        const expiry = new Date(card.expiryDate);
        const today = new Date();
        expiry.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);
        if (expiry < today) {
          Alert.close();
          await Alert.error("บัตรประชาชนหมดอายุ ไม่สามารถเพิ่มข้อมูลได้", "กรุณาตรวจสอบวันหมดอายุบัตรประชาชน");
          setPersonReadingCard(false);
          return null;
        }
      }

      const photoDataUrl = toDataUrl(card.photoBase64);
      person.setForm((prev) => ({
        ...prev,
        cardType: "THAICARD",
        customerCode: card.idCard || prev.customerCode,
        cardNumber: String(card.idCard ?? ""),
        namePrefix: (() => {
          if (!card.prefix) return prev.namePrefix;
          const found = customerPrefixOptions.find((o) => o.value === card.prefix || o.label === card.prefix);
          return found ? found.value : (card.prefix || prev.namePrefix);
        })(),
        firstName: card.firstName || prev.firstName,
        lastName: card.lastName || prev.lastName,
        fullName: [card.prefix, card.firstName, card.lastName].filter(Boolean).join(" ").trim() || prev.fullName,
        birthday: card.birthDate || prev.birthday,
        age: card.birthDate ? calculateAgeFromBirthday(card.birthDate) : prev.age,
        issuedBy: card.issuer || prev.issuedBy,
        cardIssuedDate: card.issuedDate || prev.cardIssuedDate,
        cardExpiryDate: card.expiryDate || prev.cardExpiryDate,
        idCardAddress: card.address || prev.idCardAddress,
        country: prev.country || "Thailand",
        nationality: prev.nationality || "ไทย",
        id_card_picture: photoDataUrl || prev.id_card_picture,
      }));
      person.setValidationErrors((prev) => ({
        ...prev,
        cardNumber: undefined, namePrefix: undefined, firstName: undefined,
        lastName: undefined, birthday: undefined, cardIssuedDate: undefined,
        cardExpiryDate: undefined, idCardAddress: undefined,
      }));
      setPersonIdCardAvatarUrl(photoDataUrl);
      setPersonReaderStatus({ channel: card.source, reachable: true, message: `อ่านบัตรสำเร็จผ่าน ${card.source}` });
      Alert.close();
      await Alert.success("อ่านบัตรประชาชนสำเร็จ", "ระบบดึงข้อมูลจากบัตรมาใส่ในฟอร์มแล้ว");
      return card;
    } catch (err) {
      Alert.close();
      const message = err instanceof Error ? err.message : "ไม่สามารถอ่านข้อมูลบัตรประชาชนได้";
      setPersonReaderStatus({ channel: 'http', reachable: false, message });
      await Alert.error("อ่านบัตรประชาชนไม่สำเร็จ", message);
      return null;
    } finally {
      setPersonReadingCard(false);
    }
  }, [customerPrefixOptions, person.setForm, person.setValidationErrors]);

  const personValidationPreview = validateForm(
    customerProfilePersonSchema, getPersonValidationPayload(person.form),
  ) as CustomerFormErrorMap;
  const isPersonFormValid = Object.keys(personValidationPreview).length === 0;

  useEffect(() => {
    person.setValidationErrors((prev) => ({
      ...prev,
      cardNumber: personValidationPreview.cardNumber,
      country: personValidationPreview.country,
      nationality: personValidationPreview.nationality,
      cardType: personValidationPreview.cardType,
    }));
  }, [person.form.cardType, person.form.cardNumber, person.form.country, person.form.nationality]);

  useEffect(() => {
    const pic = person.form.id_card_picture;
    if (pic && !pic.startsWith('data:')) setPersonIdCardAvatarUrl(pic);
  }, [person.form.id_card_picture]);

  // ── company tab ───────────────────────────────────────────────────────────

  const company = useCustomerTab<CompanySearchFields>({
    initialSearch: INITIAL_COMPANY_SEARCH,
    getValidationErrors: (f) => validateForm(customerProfileCompanySchema, getCompanyValidationPayload(f)) as CustomerFormErrorMap,
    isFormEmpty: (f) => [
      f.customerCode, f.taxId === null ? "" : String(f.taxId),
      f.fullName, f.directorName, f.customerGroup, f.customerGrade,
      f.idCardAddress, f.contactPerson, f.phone, f.companyType,
    ].every((v) => String(v ?? "").trim() === ""),
    filterCustomers: (c, s) =>
      c.customerType === "CORP" &&
      (!s.taxId || String(c.taxId ?? "").includes(s.taxId) || String(c.customerCode ?? "").includes(s.taxId)) &&
      includesText(c.fullName || c.firstName, s.companyName) &&
      includesText(c.directorName, s.directorName) &&
      (!s.customerGroup || String(c.customerGroup ?? "") === s.customerGroup) &&
      (!s.customerGrade || String(c.customerGrade ?? "") === s.customerGrade),
    getAllProfiles,
    getByCustomerCode,
    saveProfile: makeProfileSaver('CORP'),
  });

  const setCompanyField = useCallback(function <K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) {
    company.setForm((prev) => ({ ...prev, [field]: value }));
    company.setValidationErrors((prev) => ({ ...prev, [field]: undefined }));
  }, [company.setForm, company.setValidationErrors]);

  const handleCompanyNameChange = useCallback((fullName: string) => {
    const parts = fullName.trim().split(' ');
    const firstName = parts.length === 1 ? parts[0]! : parts.slice(0, -1).join(' ');
    const lastName  = parts.length > 1 ? parts[parts.length - 1]! : '';
    company.setForm((prev) => ({ ...prev, fullName, firstName, lastName }));
    company.setValidationErrors((prev) => ({ ...prev, fullName: undefined }));
  }, [company.setForm, company.setValidationErrors]);

  // ── validation ────────────────────────────────────────────────────────────

  const validateCustomerProfileTab = useCallback((): boolean => {
    const form = entityTab === "IND" ? person.form : company.form;
    const errors = entityTab === "IND"
      ? validateForm(customerProfilePersonSchema, getPersonValidationPayload(form))
      : validateForm(customerProfileCompanySchema, getCompanyValidationPayload(form));
    if (Object.keys(errors).length > 0) {
      if (entityTab === "IND") person.setValidationErrors(errors as CustomerFormErrorMap);
      else company.setValidationErrors(errors as CustomerFormErrorMap);
      Alert.warning(Object.values(errors)[0] ?? "ข้อมูลไม่ถูกต้อง");
      return false;
    }
    return true;
  }, [entityTab, person.form, company.form, person.setValidationErrors, company.setValidationErrors]);

  const validateAddressTab = useCallback((context?: AddressValidationContext): boolean => {
    if (!context) { Alert.warning("ไม่พบข้อมูลที่อยู่สำหรับตรวจสอบ"); return false; }
    const errors = validateForm(customerProfileAddressSchema, getAddressValidationPayload(context));
    if (Object.keys(errors).length > 0) {
      Alert.warning(Object.values(errors)[0] ?? "ข้อมูลที่อยู่ไม่ถูกต้อง");
      return false;
    }
    return true;
  }, []);

  const validateAllTabs = useCallback((addressContext?: AddressValidationContext): boolean => {
    if (!validateCustomerProfileTab()) { setActiveTab("history"); return false; }
    if (!validateAddressTab(addressContext)) { setActiveTab("address"); return false; }
    return true;
  }, [validateCustomerProfileTab, validateAddressTab]);

  const handleTabChange = useCallback(
    (tab: CustomerProfileTab, addressContext?: AddressValidationContext) => {
      const tabOrder: CustomerProfileTab[] = ["history", "address", "salesInfo"];
      const currentIndex = tabOrder.indexOf(activeTab);
      const newIndex = tabOrder.indexOf(tab);
      if (newIndex > currentIndex) {
        if (activeTab === "history" && !validateCustomerProfileTab()) return;
        if (activeTab === "address" && !validateAddressTab(addressContext)) return;
        setCompletedSteps((prev) => new Set(prev).add(activeTab));
      }
      setActiveTab(tab);
    },
    [activeTab, validateCustomerProfileTab, validateAddressTab],
  );

  // ── return ─────────────────────────────────────────────────────────────────

  return {
    activeTab, entityTab, handleTabChange, setEntityTab, completedSteps,

    personForm: person.form,
    personLoading: person.loading,
    personSaving: person.saving,
    personError: person.error,
    personValidationErrors: person.validationErrors,
    personProfileId: person.profileId,
    personIdCardAvatarUrl,
    personReadingCard,
    personReaderStatus,
    personCheckingReaderStatus,
    personSearch: person.search,
    setPersonField,
    handlePersonBirthdayChange,
    handlePersonNameChange,
    handlePersonCheckReaderStatus,
    handlePersonReadThaiIdCard,
    handlePersonCustomerSelect: person.handleSelect,
    handlePersonSearch: person.handleSearch,
    handlePersonSearchReset: person.handleSearchReset,
    setPersonSearchField: person.setSearchField,
    handlePersonSave: person.handleSave,
    isPersonFormValid,
    customerLookupData,
    customerPrefixOptions,
    customerGroupOptions,
    customerGradeOptions,
    customerNationalityLookupData,
    customerCountryLookupData,
    customerCardTypeOptions: cardCitizenTypes
      .map((i) => ({ value: i.citizen_type_code, label: i.citizen_type_name }))
      .sort((a, b) => {
        const order = { THAICARD: 1, PassportCARD: 2, AlienCARD: 3 };
        return (order[a.value as keyof typeof order] ?? 999) - (order[b.value as keyof typeof order] ?? 999);
      }),

    companyForm: company.form,
    companyLoading: company.loading,
    companySaving: company.saving,
    companyError: company.error,
    companyValidationErrors: company.validationErrors,
    companyProfileId: company.profileId,
    companySearch: company.search,
    setCompanyField,
    handleCompanyNameChange,
    handleCompanyCustomerSelect: company.handleSelect,
    handleCompanySearch: company.handleSearch,
    handleCompanySearchReset: company.handleSearchReset,
    setCompanySearchField: company.setSearchField,
    handleCompanySave: company.handleSave,

    validateCustomerProfileTab,
    validateAddressTab,
    validateAllTabs,
  };
};

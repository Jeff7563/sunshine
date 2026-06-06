import { useCallback, useEffect, useState } from "react";
import { Alert } from "../../../../../utils/sweetalert";
import thaiIdCardApi from "@/features/sales/customer/services/thaiIdCardApi";
import type { ThaiIdCardPayload, ThaiReaderServiceStatus } from "@/features/sales/customer/services/thaiIdCardApi";
import {
  customerProfileAddressSchema,
  customerProfileCrmSchema,
  customerProfileCompanySchema,
  customerProfilePersonSchema,
  validateForm,
} from "../../../../../utils/validation";
import { customerProfileApi } from "../services/customerProfileApi";
import {
  ctmGradeAPI,
  ctmGroupAPI,
  ctmNationalityAPI,
  ctmPrefixAPI,
  useCtmCardCitizenType,
  useCtmCustomers,
} from "@/regionAPI/ctm";
import type {
  CustomerAddress,
  CustomerAddressOrderKey,
  CompanySearchFields,
  CustomerEntityTab,
  CustomerProfileForm,
  CustomerProfileItem,
  CustomerProfileTab,
  PersonSearchFields,
} from "../types";
import { mapCustomerLookupToForm } from "../utils/customerLookupMapper";
import { calculateAgeFromBirthday } from "../utils/customerProfileUtils";

type CustomerFormErrorMap = Partial<Record<keyof CustomerProfileForm, string>>;

type AddressValidationContext = {
  currentAddress: CustomerAddress;
  selectedOrderKey: CustomerAddressOrderKey | null;
};

type SelectOption = {
  value: string;
  label: string;
};

type CustomerRecordInput = {
  id: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
  [key: string]: unknown;
};

const isOptionActive = (item: { is_active?: unknown }): boolean => {
  if (item.is_active === undefined || item.is_active === null) return true;
  if (typeof item.is_active === 'boolean') return item.is_active;
  if (typeof item.is_active === 'number') return item.is_active !== 0;
  if (typeof item.is_active === 'string') {
    const text = item.is_active.trim().toLowerCase();
    if (!text) return true;
    return text !== '0' && text !== 'false' && text !== 'n' && text !== 'inactive';
  }
  return true;
};

const uniqueNationalityLookupRows = (
  rows: Record<string, unknown>[],
): Record<string, unknown>[] => {
  const seen = new Set<string>();
  return rows.filter((row) => {
    const key = String(row.nationality_name ?? "").trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const uniqueOptions = (options: SelectOption[]): SelectOption[] => {
  const seen = new Set<string>();
  return options.filter((option) => {
    const key = option.value.trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const toOption = (code: unknown, name: unknown): SelectOption | null => {
  const value = String(code ?? '').trim();
  if (!value) return null;
  const title = String(name ?? '').trim();
  return {
    value,
    label: title ? `${value} - ${title}` : value,
  };
};

const toDataUrl = (photoBase64?: string): string => {
  const photo = String(photoBase64 ?? "").trim();
  if (!photo) return "";
  if (photo.startsWith("data:")) return photo;
  return `data:image/jpeg;base64,${photo}`;
};

const includesText = (value: unknown, query: string): boolean => {
  const q = String(query ?? "").trim().toLowerCase();
  if (!q) return true;
  return String(value ?? "").toLowerCase().includes(q);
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
  customerCode: form.customerCode,
  namePrefix: form.namePrefix,
  cardType: form.cardType,
  cardNumber: form.cardNumber,
  country: form.country,
  nationality: form.nationality,
  firstName: form.firstName,
  lastName: form.lastName,
  customerGroup: form.customerGroup,
  customerGrade: form.customerGrade,
  birthday: form.birthday,
  age: form.age,
  cardIssuedDate: form.cardIssuedDate,
  cardExpiryDate: form.cardExpiryDate,
  idCardAddress: form.idCardAddress,
});

const getCompanyValidationPayload = (form: CustomerProfileForm) => ({
  customerCode: form.customerCode,
  taxId: form.taxId === null ? "" : String(form.taxId),
  fullName: form.fullName,
  directorName: form.directorName,
  customerGroup: form.customerGroup,
  customerGrade: form.customerGrade,
  idCardAddress: form.idCardAddress,
  contactPerson: form.contactPerson,
  mobilePhone: form.mobilePhone,
  email: form.email,
  companyType: form.companyType,
  organizationType: form.organizationType,
  branchCode: form.branchCode,
});

const getCrmValidationPayload = (form: CustomerProfileForm) => ({
  educationLevel: form.educationLevel,
  email1: form.email1,
  residenceType: form.residenceType,
  workplaceName: form.workplaceName,
  jobTitle: form.jobTitle,
  maritalStatus: form.maritalStatus,
  childrenCount: form.childrenCount,
  driverLicenseNo: form.driverLicenseNo,
  familyIncome: form.familyIncome,
  spouseFirstName: form.spouseFirstName,
  spouseLastName: form.spouseLastName,
  spouseIdCard: form.spouseIdCard,
  intendedBrand: form.intendedBrand,
  intendedModel: form.intendedModel,
  intendedVariant: form.intendedVariant,
  intendedExteriorColor: form.intendedExteriorColor,
  intendedInteriorColor: form.intendedInteriorColor,
  intendedRoofColor: form.intendedRoofColor,
  bookingDate: form.bookingDate,
  purchaseDate: form.purchaseDate,
  accessories: form.accessories,
  crmRemark: form.crmRemark,
});

const getAddressValidationPayload = ({
  currentAddress,
  selectedOrderKey,
}: AddressValidationContext) => ({
  addressType: selectedOrderKey ?? "",
  houseNo: currentAddress.houseNo,
  soi: currentAddress.soi,
  road: currentAddress.road,
  village: currentAddress.village,
  tambonName: currentAddress.tambonName,
  amphurName: currentAddress.amphurName,
  provinceName: currentAddress.provinceName,
  zipCode: currentAddress.zipCode,
  phone: currentAddress.phone,
  remarks: currentAddress.remarks,
  lat: currentAddress.lat,
  lng: currentAddress.lng,
});

const INITIAL_PERSON_SEARCH: PersonSearchFields = {
  cardNumber: "",
  firstName: "",
  lastName: "",
  customerGroup: "",
  customerGrade: "",
};

const INITIAL_COMPANY_SEARCH: CompanySearchFields = {
  taxId: "",
  companyName: "",
  directorName: "",
  customerGroup: "",
  customerGrade: "",
};

const mapProfileItemToForm = (
  item: CustomerProfileItem,
): CustomerProfileForm => {
  const {
    id: _id,
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    ...formValues
  } = item;
  return {
    ...customerProfileApi.getInitialForm(),
    ...formValues,
    cardNumber: String(formValues.cardNumber ?? ""),
    cardType: String(formValues.cardType ?? "THAICARD"),
    country: String(formValues.country ?? "Thailand"),
    nationality: String(formValues.nationality ?? "ไทย"),
  };
};

const mapRecordToProfileItem = (record: CustomerRecordInput): CustomerProfileItem => {
  const initial = customerProfileApi.getInitialForm();
  return {
    ...initial,
    ...(record as unknown as Partial<CustomerProfileItem>),
    cardNumber: String((record as Record<string, unknown>).cardNumber ?? ""),
    cardType: String((record as Record<string, unknown>).cardType ?? "THAICARD"),
    country: String((record as Record<string, unknown>).country ?? "Thailand"),
    nationality: String((record as Record<string, unknown>).nationality ?? "ไทย"),
    id: Number(record.id ?? 0),
    createdAt: String(record.createdAt ?? ""),
    updatedAt: String(record.updatedAt ?? ""),
  };
};

const createLoadByCustomerCodeHandler = (
  setLoading: (loading: boolean) => void,
  setError: (error: string | null) => void,
  setProfileId: (id: number | null) => void,
  setForm: (form: CustomerProfileForm) => void,
  getByCustomerCode: (code: string) => Promise<CustomerProfileItem | null>,
) =>
  useCallback(
    async (customerCode: string, fallback?: CustomerProfileForm) => {
      if (!customerCode.trim()) {
        setProfileId(null);
        if (fallback) setForm(fallback);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const existing = await getByCustomerCode(customerCode);
        if (!existing) {
          setProfileId(null);
          if (fallback) setForm(fallback);
          return;
        }
        setForm(mapProfileItemToForm(existing));
        setProfileId(existing.id);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "ไม่สามารถโหลดข้อมูลลูกค้าได้";
        setError(message);
        setProfileId(null);
        if (fallback) setForm(fallback);
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setError, setProfileId, setForm, getByCustomerCode],
  );

const createCustomerSelectHandler = (
  setForm: (form: CustomerProfileForm) => void,
  loadByCustomerCode: (code: string, fallback?: CustomerProfileForm) => Promise<void>,
) =>
  useCallback(
    async (item: Record<string, unknown>) => {
      const mapped = mapCustomerLookupToForm(
        customerProfileApi.getInitialForm(),
        item,
      );
      setForm(mapped);
      await loadByCustomerCode(mapped.customerCode, mapped);
    },
    [setForm, loadByCustomerCode],
  );

const createSaveHandler = (
  form: CustomerProfileForm,
  profileId: number | null,
  setSaving: (saving: boolean) => void,
  setError: (error: string | null) => void,
  setValidationErrors: (errors: CustomerFormErrorMap) => void,
  getValidationErrors: (form: CustomerProfileForm) => CustomerFormErrorMap,
  isFormEmpty: (form: CustomerProfileForm) => boolean,
  setForm: (form: CustomerProfileForm) => void,
  setProfileId: (id: number | null) => void,
  saveProfile: (id: number | null, form: CustomerProfileForm) => Promise<CustomerProfileItem>,
) =>
  useCallback(async () => {
    const validationErrors = getValidationErrors(form);
    if (Object.keys(validationErrors).length > 0) {
      setValidationErrors(validationErrors);
      if (isFormEmpty(form)) {
        await Alert.warning("กรุณากรอกข้อมูล");
      } else {
        const firstError = Object.values(validationErrors)[0] ?? "ข้อมูลไม่ถูกต้อง";
        await Alert.warning(firstError);
      }
      return false;
    }

    setValidationErrors({});
    setSaving(true);
    setError(null);
    try {
      const saved = await saveProfile(profileId, form);
      setForm(mapProfileItemToForm(saved));
      setProfileId(saved.id);
      await Alert.success(
        profileId === null
          ? "บันทึกข้อมูลลูกค้าเรียบร้อย"
          : "บันทึกการแก้ไขข้อมูลลูกค้าเรียบร้อย",
      );
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลลูกค้าได้";
      setError(message);
      await Alert.error("ไม่สามารถบันทึกข้อมูลลูกค้าได้", message);
      return false;
    } finally {
      setSaving(false);
    }
  }, [
    form,
    profileId,
    setSaving,
    setError,
    setValidationErrors,
    getValidationErrors,
    isFormEmpty,
    setForm,
    setProfileId,
    saveProfile,
  ]);

export const useCustomerProfilePage = () => {
  const {
    refetch: refetchCustomers,
    createCustomer,
    updateCustomer,
  } = useCtmCustomers();

  const { data: cardCitizenTypes } = useCtmCardCitizenType();

  const getAllProfiles = useCallback(async (): Promise<CustomerProfileItem[]> => {
    const rows = await refetchCustomers();
    return rows.map((row) => mapRecordToProfileItem(row as unknown as CustomerRecordInput));
  }, [refetchCustomers]);

  const getByCustomerCode = useCallback(async (customerCode: string): Promise<CustomerProfileItem | null> => {
    const rows = await refetchCustomers(customerCode);
    const exact = rows.find(
      (row) => String((row as Record<string, unknown>).customerCode ?? "").trim() === customerCode.trim(),
    ) ?? rows[0];

    return exact ? mapRecordToProfileItem(exact as unknown as CustomerRecordInput) : null;
  }, [refetchCustomers]);

  const saveProfile = useCallback(async (
    id: number | null,
    data: CustomerProfileForm,
  ): Promise<CustomerProfileItem> => {
    const payload = data as unknown as Record<string, unknown>;
    const row = id === null
      ? await createCustomer(payload)
      : await updateCustomer(id, payload);
    return mapRecordToProfileItem(row as unknown as CustomerRecordInput);
  }, [createCustomer, updateCustomer]);

  const [activeTab, setActiveTab] = useState<CustomerProfileTab>("history");
  const [entityTab, setEntityTab] = useState<CustomerEntityTab>("IND");

  // Track completed steps for stepper
  const [completedSteps, setCompletedSteps] = useState<Set<CustomerProfileTab>>(new Set());

  // CRM tab: independent state
  const [form, setForm] = useState<CustomerProfileForm>(() =>
    customerProfileApi.getInitialForm(),
  );
  const [profileId, setProfileId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [, setError] = useState<string | null>(null);

  // Person tab: independent state
  const [personSearch, setPersonSearch] = useState<PersonSearchFields>(
    INITIAL_PERSON_SEARCH,
  );
  const [personForm, setPersonForm] = useState<CustomerProfileForm>(() =>
    customerProfileApi.getInitialForm(),
  );
  const [personProfileId, setPersonProfileId] = useState<number | null>(null);
  const [personLoading, setPersonLoading] = useState(false);
  const [personSaving, setPersonSaving] = useState(false);
  const [personError, setPersonError] = useState<string | null>(null);
  const [personValidationErrors, setPersonValidationErrors] =
    useState<CustomerFormErrorMap>({});
  const [personIdCardAvatarUrl, setPersonIdCardAvatarUrl] = useState("");
  const [personReadingCard, setPersonReadingCard] = useState(false);
  const [personReaderStatus, setPersonReaderStatus] = useState<ThaiReaderServiceStatus | null>(null);
  const [personCheckingReaderStatus, setPersonCheckingReaderStatus] = useState(false);
  const [customerLookupData, setCustomerLookupData] = useState<Record<string, unknown>[]>([]);
  const [customerPrefixOptions, setCustomerPrefixOptions] = useState<SelectOption[]>([]);
  const [customerGroupOptions, setCustomerGroupOptions] = useState<SelectOption[]>([]);
  const [customerGradeOptions, setCustomerGradeOptions] = useState<SelectOption[]>([]);
  const [customerNationalityLookupData, setCustomerNationalityLookupData] = useState<
    Record<string, unknown>[]
  >([]);

  // Company tab: independent state
  const [companySearch, setCompanySearch] = useState<CompanySearchFields>(
    INITIAL_COMPANY_SEARCH,
  );
  const [companyForm, setCompanyForm] = useState<CustomerProfileForm>(() =>
    customerProfileApi.getInitialForm(),
  );
  const [companyProfileId, setCompanyProfileId] = useState<number | null>(null);
  const [companyLoading, setCompanyLoading] = useState(false);
  const [companySaving, setCompanySaving] = useState(false);
  const [companyError, setCompanyError] = useState<string | null>(null);
  const [companyValidationErrors, setCompanyValidationErrors] =
    useState<CustomerFormErrorMap>({});

  useEffect(() => {
    let alive = true;

    Promise.allSettled([
      getAllProfiles(),
      ctmPrefixAPI.listPrefixes(),
      ctmGroupAPI.listGroups(),
      ctmGradeAPI.listGrades(),
      ctmNationalityAPI.listNationalities(),
    ])
      .then((results) => {
        if (!alive) return;

        const rows = results[0].status === 'fulfilled' ? results[0].value : [];
        const prefixes = results[1].status === 'fulfilled' ? results[1].value : [];
        const groups = results[2].status === 'fulfilled' ? results[2].value : [];
        const grades = results[3].status === 'fulfilled' ? results[3].value : [];
        const nationalities = results[4].status === 'fulfilled' ? results[4].value : [];

        setCustomerLookupData(rows.map(toLookupItem));

        const prefixOptionsFromApi = uniqueOptions(
          prefixes
            .filter(isOptionActive)
            .map((item) => toOption(item.code, item.name))
            .filter((item): item is SelectOption => item !== null),
        );
        const prefixOptionsFromProfiles = uniqueOptions(
          rows
            .map((item) => toOption(item.namePrefix, item.namePrefix))
            .filter((item): item is SelectOption => item !== null),
        );
        setCustomerPrefixOptions(uniqueOptions([...prefixOptionsFromApi, ...prefixOptionsFromProfiles]));

        const groupOptionsFromApi = uniqueOptions(
          groups
            .filter(isOptionActive)
            .map((item) => toOption(item.code, item.name))
            .filter((item): item is SelectOption => item !== null),
        );
        const gradeOptionsFromApi = uniqueOptions(
          grades
            .filter(isOptionActive)
            .map((item) => toOption(item.code, item.name))
            .filter((item): item is SelectOption => item !== null),
        );

        const groupOptionsFromProfiles = uniqueOptions(
          rows
            .map((item) => toOption(item.customerGroup, item.customerGroup))
            .filter((item): item is SelectOption => item !== null),
        );
        const gradeOptionsFromProfiles = uniqueOptions(
          rows
            .map((item) => toOption(item.customerGrade, item.customerGrade))
            .filter((item): item is SelectOption => item !== null),
        );

        setCustomerGroupOptions(uniqueOptions([...groupOptionsFromApi, ...groupOptionsFromProfiles]));
        setCustomerGradeOptions(uniqueOptions([...gradeOptionsFromApi, ...gradeOptionsFromProfiles]));

        const nationalityLookupFromApi = nationalities
          .filter(isOptionActive)
          .map((item) => ({
            id: item.id,
            nationality_code: String(item.code ?? "").trim(),
            nationality_name: String(item.name ?? "").trim(),
          }))
          .filter((item) => item.nationality_name);
        const nationalityLookupFromProfiles = rows.flatMap((item, index) => {
          const name = String(item.nationality ?? "").trim();
          if (!name) return [];
          return [{
            id: `profile-${index}-${name}`,
            nationality_code: name,
            nationality_name: name,
          }];
        });
        setCustomerNationalityLookupData(
          uniqueNationalityLookupRows([
            ...nationalityLookupFromApi,
            ...nationalityLookupFromProfiles,
          ]),
        );
      })
      .catch(() => {
        if (!alive) return;
        setCustomerLookupData([]);
        setCustomerPrefixOptions([]);
        setCustomerGroupOptions([]);
        setCustomerGradeOptions([]);
        setCustomerNationalityLookupData([]);
      });

    return () => {
      alive = false;
    };
  }, []);

  // Person tab handlers
  const setPersonField = useCallback(function setPersonField<
    K extends keyof CustomerProfileForm,
  >(field: K, value: CustomerProfileForm[K]) {
    if (field === 'cardType') {
      const nextType = String(value ?? 'THAICARD');
      setPersonForm((prev) => ({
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
      setPersonValidationErrors((prev) => ({
        ...prev,
        cardType: undefined,
        cardNumber: undefined,
        country: undefined,
        nationality: undefined,
      }));
      return;
    }

    if (field === 'cardNumber') {
      const cardNumber = String(value ?? '');
      setPersonForm((prev) => ({
        ...prev,
        cardNumber,
      }));
      setPersonValidationErrors((prev) => ({ ...prev, cardNumber: undefined }));
      return;
    }

    setPersonForm((prev) => ({ ...prev, [field]: value }));
    setPersonValidationErrors((prev) => ({ ...prev, [field]: undefined }));
  }, []);

  const handlePersonBirthdayChange = useCallback((birthday: string) => {
    setPersonForm((prev) => ({
      ...prev,
      birthday,
      age: calculateAgeFromBirthday(birthday),
    }));
    setPersonValidationErrors((prev) => ({ ...prev, birthday: undefined }));
  }, []);

  const handlePersonNameChange = useCallback(
    (field: "firstName" | "lastName", value: string) => {
      setPersonForm((prev) => {
        const nextFirst = field === "firstName" ? value : prev.firstName;
        const nextLast = field === "lastName" ? value : prev.lastName;
        return {
          ...prev,
          [field]: value,
          fullName: `${nextFirst} ${nextLast}`.trim(),
        };
      });
      setPersonValidationErrors((prev) => ({ ...prev, [field]: undefined }));
    },
    [],
  );

  const handlePersonCheckReaderStatus = useCallback(async () => {
    setPersonCheckingReaderStatus(true);
    try {
      const status = await thaiIdCardApi.checkReaderService();
      setPersonReaderStatus(status);
      if (status.reachable) {
        await Alert.success("เครื่องอ่านพร้อมใช้งาน", status.message);
      } else {
        await Alert.warning("เครื่องอ่านยังไม่พร้อม", status.message);
      }
      return status;
    } catch (err) {
      const message = err instanceof Error ? err.message : "ตรวจสถานะเครื่องอ่านไม่สำเร็จ";
      const failedStatus: ThaiReaderServiceStatus = {
        channel: 'http',
        reachable: false,
        message,
      };
      setPersonReaderStatus(failedStatus);
      await Alert.error("ตรวจสถานะเครื่องอ่านไม่สำเร็จ", message);
      return failedStatus;
    } finally {
      setPersonCheckingReaderStatus(false);
    }
  }, []);

  const handlePersonReadThaiIdCard = useCallback(async (): Promise<ThaiIdCardPayload | null> => {
    setPersonReadingCard(true);
    Alert.loading("กำลังอ่านบัตรประชาชน", "กรุณาเสียบบัตรค้างไว้จนกว่าระบบจะอ่านเสร็จ");

    try {
      const card = await thaiIdCardApi.readCard();

      // Validate ID card expiration date
      if (card.expiryDate) {
        const enteredDate = new Date(card.expiryDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        enteredDate.setHours(0, 0, 0, 0);

        // Check if the card is expired (date is strictly in the past, before today)
        if (enteredDate < today) {
          Alert.close();
          await Alert.error(
            "บัตรประชาชนหมดอายุ ไม่สามารถเพิ่มข้อมูลได้",
            "กรุณาตรวจสอบวันหมดอายุบัตรประชาชน"
          );
          setPersonReadingCard(false);
          return null;
        }
      }

      setPersonForm((prev) => ({
        ...prev,
        cardType: "THAICARD",
        customerCode: card.idCard || prev.customerCode,
        cardNumber: String(card.idCard ?? ""),
        namePrefix: card.prefix || prev.namePrefix,
        firstName: card.firstName || prev.firstName,
        lastName: card.lastName || prev.lastName,
        fullName:
          [card.prefix, card.firstName, card.lastName].filter(Boolean).join(" ").trim()
          || prev.fullName,
        birthday: card.birthDate || prev.birthday,
        age: card.birthDate ? calculateAgeFromBirthday(card.birthDate) : prev.age,
        issuedBy: card.issuer || prev.issuedBy,
        cardIssuedDate: card.issuedDate || prev.cardIssuedDate,
        cardExpiryDate: card.expiryDate || prev.cardExpiryDate,
        idCardAddress: card.address || prev.idCardAddress,
        country: prev.country || "Thailand",
        nationality: prev.nationality || "ไทย",
      }));
      setPersonValidationErrors((prev) => ({
        ...prev,
        cardNumber: undefined,
        namePrefix: undefined,
        firstName: undefined,
        lastName: undefined,
        birthday: undefined,
        cardIssuedDate: undefined,
        cardExpiryDate: undefined,
        idCardAddress: undefined,
      }));
      setPersonIdCardAvatarUrl(toDataUrl(card.photoBase64));
      setPersonReaderStatus({
        channel: card.source,
        reachable: true,
        message: `อ่านบัตรสำเร็จผ่าน ${card.source}`,
      });

      Alert.close();
      await Alert.success("อ่านบัตรประชาชนสำเร็จ", "ระบบดึงข้อมูลจากบัตรมาใส่ในฟอร์มแล้ว");
      return card;
    } catch (err) {
      Alert.close();
      const message = err instanceof Error ? err.message : "ไม่สามารถอ่านข้อมูลบัตรประชาชนได้";
      setPersonReaderStatus({
        channel: 'http',
        reachable: false,
        message,
      });
      await Alert.error("อ่านบัตรประชาชนไม่สำเร็จ", message);
      return null;
    } finally {
      setPersonReadingCard(false);
    }
  }, []);

  const loadPersonByCustomerCode = createLoadByCustomerCodeHandler(
    setPersonLoading,
    setPersonError,
    setPersonProfileId,
    setPersonForm,
    getByCustomerCode,
  );

  const handlePersonCustomerSelect = createCustomerSelectHandler(
    setPersonForm,
    loadPersonByCustomerCode,
  );

  const handlePersonSave = createSaveHandler(
    personForm,
    personProfileId,
    setPersonSaving,
    setPersonError,
    setPersonValidationErrors,
    (nextForm) =>
      validateForm(
        customerProfilePersonSchema,
        getPersonValidationPayload(nextForm),
      ) as CustomerFormErrorMap,
    (nextForm) =>
      [
        nextForm.customerCode,
        nextForm.namePrefix,
        nextForm.cardType,
        nextForm.cardNumber,
        nextForm.country,
        nextForm.nationality,
        nextForm.firstName,
        nextForm.lastName,
        nextForm.customerGroup,
        nextForm.customerGrade,
        nextForm.birthday,
        nextForm.age,
        nextForm.cardIssuedDate,
        nextForm.cardExpiryDate,
        nextForm.idCardAddress,
      ].every((value) => String(value ?? "").trim() === ""),
    setPersonForm,
    setPersonProfileId,
    saveProfile,
  );

  const personValidationPreview = validateForm(
    customerProfilePersonSchema,
    getPersonValidationPayload(personForm),
  ) as CustomerFormErrorMap;
  const isPersonFormValid = Object.keys(personValidationPreview).length === 0;

  useEffect(() => {
    setPersonValidationErrors((prev) => ({
      ...prev,
      cardNumber: personValidationPreview.cardNumber,
      country: personValidationPreview.country,
      nationality: personValidationPreview.nationality,
      cardType: personValidationPreview.cardType,
    }));
  }, [
    personForm.cardType,
    personForm.cardNumber,
    personForm.country,
    personForm.nationality,
  ]);

  const handlePersonSearch = useCallback(async () => {
    setPersonLoading(true);
    setPersonError(null);

    try {
      const records = await getAllProfiles();
      const filtered = records.filter((customer) => {
        if (customer.customerType !== "person") return false;

        const matchCardNumber =
          !personSearch.cardNumber ||
          String(customer.cardNumber ?? "").includes(personSearch.cardNumber) ||
          String(customer.customerCode ?? "").includes(personSearch.cardNumber);

        const matchFirstName = includesText(customer.firstName, personSearch.firstName);
        const matchLastName = includesText(customer.lastName, personSearch.lastName);

        const matchGroup =
          !personSearch.customerGroup ||
          String(customer.customerGroup ?? "") === personSearch.customerGroup;

        const matchGrade =
          !personSearch.customerGrade ||
          String(customer.customerGrade ?? "") === personSearch.customerGrade;

        return matchCardNumber && matchFirstName && matchLastName && matchGroup && matchGrade;
      });

      if (filtered.length === 0) {
        await Alert.warning("ไม่พบข้อมูลลูกค้าที่ค้นหา");
        setPersonProfileId(null);
      } else {
        const first = filtered[0]!;
        setPersonForm(mapProfileItemToForm(first));
        setPersonProfileId(first.id);
        if (filtered.length > 1) {
          await Alert.info(`พบ ${filtered.length} รายการ แสดงรายการแรก`);
        }
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "ไม่สามารถค้นหาข้อมูลลูกค้าได้";
      setPersonError(message);
      await Alert.error("ค้นหาข้อมูลล้มเหลว", message);
    } finally {
      setPersonLoading(false);
    }
  }, [personSearch, getAllProfiles]);

  const handlePersonSearchReset = useCallback(() => {
    setPersonSearch(INITIAL_PERSON_SEARCH);
  }, []);

  const setPersonSearchField = useCallback(
    <K extends keyof PersonSearchFields>(
      field: K,
      value: PersonSearchFields[K],
    ) => {
      setPersonSearch((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  // Company tab handlers
  const setCompanyField = useCallback(function setCompanyField<
    K extends keyof CustomerProfileForm,
  >(field: K, value: CustomerProfileForm[K]) {
    setCompanyForm((prev) => ({ ...prev, [field]: value }));
    setCompanyValidationErrors((prev) => ({ ...prev, [field]: undefined }));
  }, []);

  const handleCompanyNameChange = useCallback((fullName: string) => {
    // Split fullName into firstName/lastName for ThaiID card display
    const parts = fullName.trim().split(' ');
    let firstName = '';
    let lastName = '';
    if (parts.length > 0) {
      if (parts.length === 1) {
        firstName = parts[0]!;
      } else {
        firstName = parts.slice(0, -1).join(' ');
        lastName = parts[parts.length - 1]!;
      }
    }
    setCompanyForm((prev) => ({
      ...prev,
      fullName,
      firstName,
      lastName,
    }));
    setCompanyValidationErrors((prev) => ({ ...prev, fullName: undefined }));
  }, []);

  const loadCompanyByCustomerCode = createLoadByCustomerCodeHandler(
    setCompanyLoading,
    setCompanyError,
    setCompanyProfileId,
    setCompanyForm,
    getByCustomerCode,
  );

  const handleCompanyCustomerSelect = createCustomerSelectHandler(
    setCompanyForm,
    loadCompanyByCustomerCode,
  );

  const handleCompanySave = createSaveHandler(
    companyForm,
    companyProfileId,
    setCompanySaving,
    setCompanyError,
    setCompanyValidationErrors,
    (nextForm) =>
      validateForm(
        customerProfileCompanySchema,
        getCompanyValidationPayload(nextForm),
      ) as CustomerFormErrorMap,
    (nextForm) =>
      [
        nextForm.customerCode,
        nextForm.taxId === null ? "" : String(nextForm.taxId),
        nextForm.fullName,
        nextForm.directorName,
        nextForm.customerGroup,
        nextForm.customerGrade,
        nextForm.idCardAddress,
        nextForm.contactPerson,
        nextForm.mobilePhone,
        nextForm.companyType,
      ].every((value) => String(value ?? "").trim() === ""),
    setCompanyForm,
    setCompanyProfileId,
    saveProfile,
  );

  const handleCompanySearch = useCallback(async () => {
    setCompanyLoading(true);
    setCompanyError(null);

    try {
      const records = await getAllProfiles();
      const filtered = records.filter((customer) => {
        if (customer.customerType !== "company") return false;

        const matchTaxId =
          !companySearch.taxId ||
          String(customer.taxId ?? "").includes(companySearch.taxId) ||
          String(customer.customerCode ?? "").includes(companySearch.taxId);

        const matchCompanyName = includesText(customer.fullName || customer.firstName, companySearch.companyName);
        const matchDirectorName = includesText(customer.directorName, companySearch.directorName);

        const matchGroup =
          !companySearch.customerGroup ||
          String(customer.customerGroup ?? "") === companySearch.customerGroup;

        const matchGrade =
          !companySearch.customerGrade ||
          String(customer.customerGrade ?? "") === companySearch.customerGrade;

        return matchTaxId && matchCompanyName && matchDirectorName && matchGroup && matchGrade;
      });

      if (filtered.length === 0) {
        await Alert.warning("ไม่พบข้อมูลลูกค้าที่ค้นหา");
        setCompanyProfileId(null);
      } else {
        const first = filtered[0]!;
        setCompanyForm(mapProfileItemToForm(first));
        setCompanyProfileId(first.id);
        if (filtered.length > 1) {
          await Alert.info(`พบ ${filtered.length} รายการ แสดงรายการแรก`);
        }
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "ไม่สามารถค้นหาข้อมูลลูกค้าได้";
      setCompanyError(message);
      await Alert.error("ค้นหาข้อมูลล้มเหลว", message);
    } finally {
      setCompanyLoading(false);
    }
  }, [companySearch, getAllProfiles]);

  const handleCompanySearchReset = useCallback(() => {
    setCompanySearch(INITIAL_COMPANY_SEARCH);
  }, []);

  const setCompanySearchField = useCallback(
    <K extends keyof CompanySearchFields>(
      field: K,
      value: CompanySearchFields[K],
    ) => {
      setCompanySearch((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  // CRM tab handlers
  const setField = useCallback(function setField<
    K extends keyof CustomerProfileForm,
  >(field: K, value: CustomerProfileForm[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }, []);

  // Validation functions for each tab
  const validateCustomerProfileTab = useCallback((): boolean => {
    const currentForm = entityTab === "IND" ? personForm : companyForm;
    const validationErrors =
      entityTab === "IND"
        ? validateForm(
            customerProfilePersonSchema,
            getPersonValidationPayload(currentForm),
          )
        : validateForm(
            customerProfileCompanySchema,
            getCompanyValidationPayload(currentForm),
          );

    if (Object.keys(validationErrors).length > 0) {
      if (entityTab === "IND") {
        setPersonValidationErrors(validationErrors as CustomerFormErrorMap);
      } else {
        setCompanyValidationErrors(validationErrors as CustomerFormErrorMap);
      }
      const firstError = Object.values(validationErrors)[0] ?? "ข้อมูลไม่ถูกต้อง";
      Alert.warning(firstError);
      return false;
    }
    return true;
  }, [
    entityTab,
    personForm,
    companyForm,
    setPersonValidationErrors,
    setCompanyValidationErrors,
  ]);

  const validateAddressTab = useCallback(
    (context?: AddressValidationContext): boolean => {
      if (!context) {
        Alert.warning("ไม่พบข้อมูลที่อยู่สำหรับตรวจสอบ");
        return false;
      }

      const validationErrors = validateForm(
        customerProfileAddressSchema,
        getAddressValidationPayload(context),
      );

      if (Object.keys(validationErrors).length > 0) {
        const firstError =
          Object.values(validationErrors)[0] ?? "ข้อมูลที่อยู่ไม่ถูกต้อง";
        Alert.warning(firstError);
        return false;
      }

      return true;
    },
    [],
  );

  const validateCrmTab = useCallback((): boolean => {
    const validationErrors = validateForm(
      customerProfileCrmSchema,
      getCrmValidationPayload(form),
    );

    if (Object.keys(validationErrors).length > 0) {
      const firstError = Object.values(validationErrors)[0] ?? "ข้อมูล CRM ไม่ถูกต้อง";
      Alert.warning(firstError);
      return false;
    }

    return true;
  }, [form]);

  const validateAllTabs = useCallback((addressContext?: AddressValidationContext): boolean => {
    // Validate Customer Profile tab
    if (!validateCustomerProfileTab()) {
      setActiveTab("history");
      return false;
    }

    // Validate Address tab
    if (!validateAddressTab(addressContext)) {
      setActiveTab("address");
      return false;
    }

    // Validate CRM tab
    if (!validateCrmTab()) {
      setActiveTab("crm");
      return false;
    }

    return true;
  }, [validateCustomerProfileTab, validateAddressTab, validateCrmTab]);

  const handleSave = useCallback(async (addressContext?: AddressValidationContext) => {
    // Validate all tabs before saving
    if (!validateAllTabs(addressContext)) {
      return false;
    }

    setSaving(true);
    setError(null);
    try {
      // Merge all form data
      const mergedForm: CustomerProfileForm = {
        ...form,
        ...(entityTab === "IND" ? personForm : companyForm),
      };

      const saved = await saveProfile(profileId, mergedForm);

      // Update all forms with saved data
      setForm(mapProfileItemToForm(saved));
      setPersonForm(mapProfileItemToForm(saved));
      setCompanyForm(mapProfileItemToForm(saved));
      setProfileId(saved.id);

      // Mark all steps as completed
      setCompletedSteps(new Set(["history", "address", "crm"]));

      await Alert.success(
        profileId === null
          ? "บันทึกข้อมูลลูกค้าเรียบร้อย"
          : "บันทึกการแก้ไขข้อมูลลูกค้าเรียบร้อย",
      );
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลลูกค้าได้";
      setError(message);
      await Alert.error("ไม่สามารถบันทึกข้อมูลลูกค้าได้", message);
      return false;
    } finally {
      setSaving(false);
    }
  }, [
    form,
    personForm,
    companyForm,
    entityTab,
    profileId,
    validateAllTabs,
    saveProfile,
  ]);

  // Mark step as completed when tab changes
  const handleTabChange = useCallback(
    (tab: CustomerProfileTab, addressContext?: AddressValidationContext) => {
      // Mark current tab as completed if moving to a later tab
      const tabOrder: CustomerProfileTab[] = ["history", "address", "crm"];
      const currentIndex = tabOrder.indexOf(activeTab);
      const newIndex = tabOrder.indexOf(tab);

      if (newIndex > currentIndex) {
        // Validate before allowing navigation to next tab
        if (activeTab === "history") {
          if (!validateCustomerProfileTab()) {
            // Validation failed, don't navigate
            return;
          }
          setCompletedSteps((prev) => new Set(prev).add(activeTab));
        } else if (activeTab === "address") {
          if (!validateAddressTab(addressContext)) {
            // Validation failed, don't navigate
            return;
          }
          setCompletedSteps((prev) => new Set(prev).add(activeTab));
        }
      }

      setActiveTab(tab);
    },
    [activeTab, validateCustomerProfileTab, validateAddressTab],
  );

  return {
    activeTab,
    entityTab,
    handleTabChange,
    setEntityTab,
    completedSteps,

    // CRM tab
    form,
    saving,
    setField,
    handleSave,

    personForm,
    personLoading,
    personSaving,
    personError,
    personValidationErrors,
    personProfileId,
    personIdCardAvatarUrl,
    personReadingCard,
    personReaderStatus,
    personCheckingReaderStatus,
    personSearch,
    setPersonField,
    handlePersonBirthdayChange,
    handlePersonNameChange,
    handlePersonCheckReaderStatus,
    handlePersonReadThaiIdCard,
    handlePersonCustomerSelect,
    handlePersonSearch,
    handlePersonSearchReset,
    setPersonSearchField,
    isPersonFormValid,
    customerLookupData,
    customerPrefixOptions,
    customerGroupOptions,
    customerGradeOptions,
    customerNationalityLookupData,
    customerCardTypeOptions: cardCitizenTypes
      .map((item) => ({
        value: item.code,
        label: item.name,
      }))
      .sort((a, b) => {
        const order = { THAICARD: 1, PassportCARD: 2, AlienCARD: 3 };
        const orderA = order[a.value as keyof typeof order] ?? 999;
        const orderB = order[b.value as keyof typeof order] ?? 999;
        return orderA - orderB;
      }),

    companyForm,
    companyLoading,
    companySaving,
    companyError,
    companyValidationErrors,
    companyProfileId,
    companySearch,
    setCompanyField,
    handleCompanyNameChange,
    handleCompanyCustomerSelect,
    handleCompanySearch,
    handleCompanySearchReset,
    setCompanySearchField,

    // Validation functions
    validateCustomerProfileTab,
    validateAddressTab,
    validateCrmTab,
    validateAllTabs,
  };
};
import { useCallback, useState } from "react";
import { Alert } from "../../../../../utils/sweetalert";
import { customerProfileApi } from "../services/customerProfileApi";
import type {
  CompanySearchFields,
  CustomerEntityTab,
  CustomerProfileForm,
  CustomerProfileItem,
  CustomerProfileTab,
  PersonSearchFields,
} from "../types";
import { CUSTOMER_LOOKUP_DATA } from "../mocks/lookupData";
import { mapCustomerLookupToForm } from "../utils/customerLookupMapper";
import { calculateAgeFromBirthday } from "../utils/customerProfileUtils";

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
  };
};

const createLoadByCustomerCodeHandler = (
  setLoading: (loading: boolean) => void,
  setError: (error: string | null) => void,
  setProfileId: (id: number | null) => void,
  setForm: (form: CustomerProfileForm) => void,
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
        const existing =
          await customerProfileApi.getByCustomerCode(customerCode);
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
    [setLoading, setError, setProfileId, setForm],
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
  setForm: (form: CustomerProfileForm) => void,
  setProfileId: (id: number | null) => void,
) =>
  useCallback(async () => {
    if (!form.customerCode.trim()) {
      await Alert.warning("กรุณาเลือกรหัสลูกค้าก่อนบันทึกข้อมูล");
      return false;
    }
    setSaving(true);
    setError(null);
    try {
      const saved =
        profileId === null
          ? await customerProfileApi.create(form)
          : await customerProfileApi.update(profileId, form);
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
  }, [form, profileId, setSaving, setError, setForm, setProfileId]);

export const useCustomerProfilePage = () => {
  const [activeTab, setActiveTab] = useState<CustomerProfileTab>("history");
  const [entityTab, setEntityTab] = useState<CustomerEntityTab>("person");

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

  // Person tab handlers
  const setPersonField = useCallback(function setPersonField<
    K extends keyof CustomerProfileForm,
  >(field: K, value: CustomerProfileForm[K]) {
    setPersonForm((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handlePersonBirthdayChange = useCallback((birthday: string) => {
    setPersonForm((prev) => ({
      ...prev,
      birthday,
      age: calculateAgeFromBirthday(birthday),
    }));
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
    },
    [],
  );

  const loadPersonByCustomerCode = createLoadByCustomerCodeHandler(
    setPersonLoading,
    setPersonError,
    setPersonProfileId,
    setPersonForm,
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
    setPersonForm,
    setPersonProfileId,
  );

  const handlePersonSearch = useCallback(async () => {
    setPersonLoading(true);
    setPersonError(null);

    try {
      const filtered = CUSTOMER_LOOKUP_DATA.filter((customer) => {
        if (customer.customer_type !== "person") return false;

        const matchCardNumber =
          !personSearch.cardNumber ||
          String(customer.card_number).includes(personSearch.cardNumber) ||
          String(customer.customer_code).includes(personSearch.cardNumber);

        const matchFirstName =
          !personSearch.firstName ||
          String(customer.first_name)
            .toLowerCase()
            .includes(personSearch.firstName.toLowerCase());

        const matchLastName =
          !personSearch.lastName ||
          String(customer.last_name)
            .toLowerCase()
            .includes(personSearch.lastName.toLowerCase());

        const matchGroup =
          !personSearch.customerGroup ||
          customer.customer_group === personSearch.customerGroup;

        const matchGrade =
          !personSearch.customerGrade ||
          customer.customer_grade === personSearch.customerGrade;

        return (
          matchCardNumber &&
          matchFirstName &&
          matchLastName &&
          matchGroup &&
          matchGrade
        );
      });

      if (filtered.length === 0) {
        await Alert.warning("ไม่พบข้อมูลลูกค้าที่ค้นหา");
        setPersonProfileId(null);
      } else {
        await handlePersonCustomerSelect(filtered[0]!);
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
  }, [personSearch, handlePersonCustomerSelect]);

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
  }, []);

  const loadCompanyByCustomerCode = createLoadByCustomerCodeHandler(
    setCompanyLoading,
    setCompanyError,
    setCompanyProfileId,
    setCompanyForm,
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
    setCompanyForm,
    setCompanyProfileId,
  );

  const handleCompanySearch = useCallback(async () => {
    setCompanyLoading(true);
    setCompanyError(null);

    try {
      const filtered = CUSTOMER_LOOKUP_DATA.filter((customer) => {
        if (customer.customer_type !== "company") return false;

        const matchTaxId =
          !companySearch.taxId ||
          String(customer.tax_id).includes(companySearch.taxId) ||
          String(customer.customer_code).includes(companySearch.taxId);

        const matchCompanyName =
          !companySearch.companyName ||
          String(customer.first_name)
            .toLowerCase()
            .includes(companySearch.companyName.toLowerCase());

        const matchDirectorName =
          !companySearch.directorName ||
          String(customer.director_name)
            .toLowerCase()
            .includes(companySearch.directorName.toLowerCase());

        const matchGroup =
          !companySearch.customerGroup ||
          customer.customer_group === companySearch.customerGroup;

        const matchGrade =
          !companySearch.customerGrade ||
          customer.customer_grade === companySearch.customerGrade;

        return (
          matchTaxId &&
          matchCompanyName &&
          matchDirectorName &&
          matchGroup &&
          matchGrade
        );
      });

      if (filtered.length === 0) {
        await Alert.warning("ไม่พบข้อมูลลูกค้าที่ค้นหา");
        setCompanyProfileId(null);
      } else {
        await handleCompanyCustomerSelect(filtered[0]!);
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
  }, [companySearch, handleCompanyCustomerSelect]);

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

  const handleSave = useCallback(async () => {
    if (!form.customerCode.trim()) {
      await Alert.warning("กรุณาเลือกรหัสลูกค้าก่อนบันทึกข้อมูล");
      return false;
    }
    setSaving(true);
    setError(null);
    try {
      const saved =
        profileId === null
          ? await customerProfileApi.create(form)
          : await customerProfileApi.update(profileId, form);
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
  }, [form, profileId]);

  return {
    activeTab,
    entityTab,
    setActiveTab,
    setEntityTab,

    // CRM tab
    form,
    saving,
    setField,
    handleSave,

    personForm,
    personLoading,
    personSaving,
    personError,
    personProfileId,
    personSearch,
    setPersonField,
    handlePersonBirthdayChange,
    handlePersonNameChange,
    handlePersonCustomerSelect,
    handlePersonSave,
    handlePersonSearch,
    handlePersonSearchReset,
    setPersonSearchField,

    companyForm,
    companyLoading,
    companySaving,
    companyError,
    companyProfileId,
    companySearch,
    setCompanyField,
    handleCompanyNameChange,
    handleCompanyCustomerSelect,
    handleCompanySave,
    handleCompanySearch,
    handleCompanySearchReset,
    setCompanySearchField,
  };
};
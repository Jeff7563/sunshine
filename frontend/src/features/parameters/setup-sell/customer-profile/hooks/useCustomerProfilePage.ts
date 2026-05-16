import { useCallback, useState } from 'react';
import { Alert } from '../../../../../utils/sweetalert';
import { customerProfileApi } from '../services/customerProfileApi';
import type {
    CompanySearchFields,
    CustomerEntityTab,
    CustomerProfileForm,
    CustomerProfileItem,
    CustomerProfileTab,
    PersonSearchFields,
} from '../types';
import { mapCustomerLookupToForm } from '../utils/customerLookupMapper';
import { calculateAgeFromBirthday } from '../utils/customerProfileUtils';

const INITIAL_PERSON_SEARCH: PersonSearchFields = {
    cardNumber: '',
    firstName: '',
    lastName: '',
    customerGroup: '',
    customerGrade: '',
};

const INITIAL_COMPANY_SEARCH: CompanySearchFields = {
    taxId: '',
    companyName: '',
    directorName: '',
    customerGroup: '',
    customerGrade: '',
};

const mapProfileItemToForm = (item: CustomerProfileItem): CustomerProfileForm => {
    const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...formValues } = item;
    return {
        ...customerProfileApi.getInitialForm(),
        ...formValues,
    };
};

export const useCustomerProfilePage = () => {
    const [activeTab, setActiveTab] = useState<CustomerProfileTab>('history');
    const [entityTab, setEntityTab] = useState<CustomerEntityTab>('person');

    // ── Person tab: independent state ─────────────────────────────────────────
    const [personSearch, setPersonSearch] = useState<PersonSearchFields>(INITIAL_PERSON_SEARCH);
    const [personForm, setPersonForm] = useState<CustomerProfileForm>(() => customerProfileApi.getInitialForm());
    const [personProfileId, setPersonProfileId] = useState<number | null>(null);
    const [personLoading, setPersonLoading] = useState(false);
    const [personSaving, setPersonSaving] = useState(false);
    const [personError, setPersonError] = useState<string | null>(null);

    // ── Company tab: independent state ────────────────────────────────────────
    const [companySearch, setCompanySearch] = useState<CompanySearchFields>(INITIAL_COMPANY_SEARCH);
    const [companyForm, setCompanyForm] = useState<CustomerProfileForm>(() => customerProfileApi.getInitialForm());
    const [companyProfileId, setCompanyProfileId] = useState<number | null>(null);
    const [companyLoading, setCompanyLoading] = useState(false);
    const [companySaving, setCompanySaving] = useState(false);
    const [companyError, setCompanyError] = useState<string | null>(null);

    // ── Shared CRM form (address/crm tabs still use single form) ─────────────
    const [form, setForm] = useState<CustomerProfileForm>(() => customerProfileApi.getInitialForm());
    const [profileId, setProfileId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // ── Generic helpers ───────────────────────────────────────────────────────

    const resetForm = useCallback(() => {
        setForm(customerProfileApi.getInitialForm());
        setProfileId(null);
        setError(null);
    }, []);

    const setField = useCallback(function setField<K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) {
        setForm((prev) => ({ ...prev, [field]: value }));
    }, []);

    // ── Person tab helpers ────────────────────────────────────────────────────

    const setPersonField = useCallback(function setPersonField<K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) {
        setPersonForm((prev) => ({ ...prev, [field]: value }));
    }, []);

    const resetPersonForm = useCallback(() => {
        setPersonForm(customerProfileApi.getInitialForm());
        setPersonProfileId(null);
        setPersonError(null);
    }, []);

    const handlePersonBirthdayChange = useCallback((birthday: string) => {
        setPersonForm((prev) => ({
            ...prev,
            birthday,
            age: calculateAgeFromBirthday(birthday),
        }));
    }, []);

    const handlePersonNameChange = useCallback((field: 'firstName' | 'lastName', value: string) => {
        setPersonForm((prev) => {
            const nextFirst = field === 'firstName' ? value : prev.firstName;
            const nextLast = field === 'lastName' ? value : prev.lastName;
            return { ...prev, [field]: value, fullName: `${nextFirst} ${nextLast}`.trim() };
        });
    }, []);

    const loadPersonByCustomerCode = useCallback(async (customerCode: string, fallback?: CustomerProfileForm) => {
        if (!customerCode.trim()) {
            setPersonProfileId(null);
            if (fallback) setPersonForm(fallback);
            return;
        }
        setPersonLoading(true);
        setPersonError(null);
        try {
            const existing = await customerProfileApi.getByCustomerCode(customerCode);
            if (!existing) {
                setPersonProfileId(null);
                if (fallback) setPersonForm(fallback);
                return;
            }
            setPersonForm(mapProfileItemToForm(existing));
            setPersonProfileId(existing.id);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลลูกค้าได้';
            setPersonError(message);
            setPersonProfileId(null);
            if (fallback) setPersonForm(fallback);
        } finally {
            setPersonLoading(false);
        }
    }, []);

    const handlePersonCustomerSelect = useCallback(async (item: Record<string, unknown>) => {
        const mapped = mapCustomerLookupToForm(customerProfileApi.getInitialForm(), item);
        setPersonForm(mapped);
        await loadPersonByCustomerCode(mapped.customerCode, mapped);
    }, [loadPersonByCustomerCode]);

    const handlePersonSave = useCallback(async () => {
        if (!personForm.customerCode.trim()) {
            await Alert.warning('กรุณาเลือกรหัสลูกค้าก่อนบันทึกข้อมูล');
            return false;
        }
        setPersonSaving(true);
        setPersonError(null);
        try {
            const saved = personProfileId === null
                ? await customerProfileApi.create(personForm)
                : await customerProfileApi.update(personProfileId, personForm);
            setPersonForm(mapProfileItemToForm(saved));
            setPersonProfileId(saved.id);
            await Alert.success(personProfileId === null ? 'บันทึกข้อมูลลูกค้าเรียบร้อย' : 'บันทึกการแก้ไขข้อมูลลูกค้าเรียบร้อย');
            return true;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลลูกค้าได้';
            setPersonError(message);
            await Alert.error('ไม่สามารถบันทึกข้อมูลลูกค้าได้', message);
            return false;
        } finally {
            setPersonSaving(false);
        }
    }, [personForm, personProfileId]);

    const setPersonSearchField = useCallback(
        <K extends keyof PersonSearchFields>(field: K, value: PersonSearchFields[K]) => {
            setPersonSearch((prev) => ({ ...prev, [field]: value }));
        },
        [],
    );

    const handlePersonSearch = useCallback(() => {
        // TODO: call API with personSearch fields
    }, [personSearch]);

    const handlePersonSearchReset = useCallback(() => {
        setPersonSearch(INITIAL_PERSON_SEARCH);
    }, []);

    // ── Company tab helpers ───────────────────────────────────────────────────

    const setCompanyField = useCallback(function setCompanyField<K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) {
        setCompanyForm((prev) => ({ ...prev, [field]: value }));
    }, []);

    const resetCompanyForm = useCallback(() => {
        setCompanyForm(customerProfileApi.getInitialForm());
        setCompanyProfileId(null);
        setCompanyError(null);
    }, []);

    const loadCompanyByCustomerCode = useCallback(async (customerCode: string, fallback?: CustomerProfileForm) => {
        if (!customerCode.trim()) {
            setCompanyProfileId(null);
            if (fallback) setCompanyForm(fallback);
            return;
        }
        setCompanyLoading(true);
        setCompanyError(null);
        try {
            const existing = await customerProfileApi.getByCustomerCode(customerCode);
            if (!existing) {
                setCompanyProfileId(null);
                if (fallback) setCompanyForm(fallback);
                return;
            }
            setCompanyForm(mapProfileItemToForm(existing));
            setCompanyProfileId(existing.id);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลลูกค้าได้';
            setCompanyError(message);
            setCompanyProfileId(null);
            if (fallback) setCompanyForm(fallback);
        } finally {
            setCompanyLoading(false);
        }
    }, []);

    const handleCompanyCustomerSelect = useCallback(async (item: Record<string, unknown>) => {
        const mapped = mapCustomerLookupToForm(customerProfileApi.getInitialForm(), item);
        setCompanyForm(mapped);
        await loadCompanyByCustomerCode(mapped.customerCode, mapped);
    }, [loadCompanyByCustomerCode]);

    const handleCompanySave = useCallback(async () => {
        if (!companyForm.customerCode.trim()) {
            await Alert.warning('กรุณาเลือกรหัสลูกค้าก่อนบันทึกข้อมูล');
            return false;
        }
        setCompanySaving(true);
        setCompanyError(null);
        try {
            const saved = companyProfileId === null
                ? await customerProfileApi.create(companyForm)
                : await customerProfileApi.update(companyProfileId, companyForm);
            setCompanyForm(mapProfileItemToForm(saved));
            setCompanyProfileId(saved.id);
            await Alert.success(companyProfileId === null ? 'บันทึกข้อมูลลูกค้าเรียบร้อย' : 'บันทึกการแก้ไขข้อมูลลูกค้าเรียบร้อย');
            return true;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลลูกค้าได้';
            setCompanyError(message);
            await Alert.error('ไม่สามารถบันทึกข้อมูลลูกค้าได้', message);
            return false;
        } finally {
            setCompanySaving(false);
        }
    }, [companyForm, companyProfileId]);

    const setCompanySearchField = useCallback(
        <K extends keyof CompanySearchFields>(field: K, value: CompanySearchFields[K]) => {
            setCompanySearch((prev) => ({ ...prev, [field]: value }));
        },
        [],
    );

    const handleCompanySearch = useCallback(() => {
        // TODO: call API with companySearch fields
    }, [companySearch]);

    const handleCompanySearchReset = useCallback(() => {
        setCompanySearch(INITIAL_COMPANY_SEARCH);
    }, []);

    // ── Legacy shared handlers (for CRM tab) ─────────────────────────────────

    const handleBirthdayChange = useCallback((birthday: string) => {
        setForm((prev) => ({ ...prev, birthday, age: calculateAgeFromBirthday(birthday) }));
    }, []);

    const handleNameChange = useCallback((field: 'firstName' | 'lastName', value: string) => {
        setForm((prev) => {
            const nextFirst = field === 'firstName' ? value : prev.firstName;
            const nextLast = field === 'lastName' ? value : prev.lastName;
            return { ...prev, [field]: value, fullName: `${nextFirst} ${nextLast}`.trim() };
        });
    }, []);

    const handleCustomerSelect = useCallback(async (item: Record<string, unknown>) => {
        const mapped = mapCustomerLookupToForm(customerProfileApi.getInitialForm(), item);
        setForm(mapped);
    }, []);

    const handleSave = useCallback(async () => {
        if (!form.customerCode.trim()) {
            await Alert.warning('กรุณาเลือกรหัสลูกค้าก่อนบันทึกข้อมูล');
            return false;
        }
        setSaving(true);
        setError(null);
        try {
            const saved = profileId === null
                ? await customerProfileApi.create(form)
                : await customerProfileApi.update(profileId, form);
            setForm(mapProfileItemToForm(saved));
            setProfileId(saved.id);
            await Alert.success(profileId === null ? 'บันทึกข้อมูลลูกค้าเรียบร้อย' : 'บันทึกการแก้ไขข้อมูลลูกค้าเรียบร้อย');
            return true;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลลูกค้าได้';
            setError(message);
            await Alert.error('ไม่สามารถบันทึกข้อมูลลูกค้าได้', message);
            return false;
        } finally {
            setSaving(false);
        }
    }, [form, profileId]);

    const handleDelete = useCallback(async () => {
        if (profileId === null) {
            const hasChanges = JSON.stringify(form) !== JSON.stringify(customerProfileApi.getInitialForm());
            if (!hasChanges) return false;
            resetForm();
            await Alert.info('ล้างข้อมูลฟอร์มเรียบร้อย');
            return true;
        }
        const result = await Alert.confirmDelete('ต้องการลบข้อมูลลูกค้านี้จริงใช่ไหม');
        if (!result.isConfirmed) return false;
        setSaving(true);
        setError(null);
        try {
            await customerProfileApi.delete(profileId);
            resetForm();
            await Alert.success('ลบข้อมูลลูกค้าเรียบร้อย');
            return true;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'ไม่สามารถลบข้อมูลลูกค้าได้';
            setError(message);
            await Alert.error('ไม่สามารถลบข้อมูลลูกค้าได้', message);
            return false;
        } finally {
            setSaving(false);
        }
    }, [form, profileId, resetForm]);

    return {
        // top-level tabs
        activeTab,
        entityTab,
        setActiveTab,
        setEntityTab,

        // CRM tab (shared)
        form,
        loading,
        saving,
        error,
        setField,
        handleBirthdayChange,
        handleNameChange,
        handleCustomerSelect,
        handleSave,
        handleDelete,
        resetForm,
        profileId,

        // person tab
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
        resetPersonForm,
        setPersonSearchField,

        // company tab
        companyForm,
        companyLoading,
        companySaving,
        companyError,
        companyProfileId,
        companySearch,
        setCompanyField,
        handleCompanyCustomerSelect,
        handleCompanySave,
        handleCompanySearch,
        handleCompanySearchReset,
        resetCompanyForm,
        setCompanySearchField,
    };
};
import { useCallback, useMemo, useState } from 'react';
import { Alert } from '../../../../../utils/sweetalert';
import { customerProfileApi } from '../services/customerProfileApi';
import type { CustomerProfileForm, CustomerProfileItem, CustomerProfileTab } from '../types';
import { mapCustomerLookupToForm } from '../utils/customerLookupMapper';
import { calculateAgeFromBirthday } from '../utils/customerProfileUtils';

const mapProfileItemToForm = (item: CustomerProfileItem): CustomerProfileForm => {
    const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...formValues } = item;
    return {
        ...customerProfileApi.getInitialForm(),
        ...formValues,
    };
};

export const useCustomerProfilePage = () => {
    const [activeTab, setActiveTab] = useState<CustomerProfileTab>('history');
    const [form, setForm] = useState<CustomerProfileForm>(() => customerProfileApi.getInitialForm());
    const [profileId, setProfileId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const resetForm = useCallback(() => {
        setForm(customerProfileApi.getInitialForm());
        setProfileId(null);
        setError(null);
    }, []);

    const setField = useCallback(function setField<K extends keyof CustomerProfileForm>(field: K, value: CustomerProfileForm[K]) {
        setForm((prev) => ({ ...prev, [field]: value }));
    }, []);

    const handleBirthdayChange = useCallback((birthday: string) => {
        setForm((prev) => ({
            ...prev,
            birthday,
            age: calculateAgeFromBirthday(birthday),
        }));
    }, []);

    const handleNameChange = useCallback((field: 'firstName' | 'lastName', value: string) => {
        setForm((prev) => {
            const nextFirstName = field === 'firstName' ? value : prev.firstName;
            const nextLastName = field === 'lastName' ? value : prev.lastName;

            return {
                ...prev,
                [field]: value,
                fullName: `${nextFirstName} ${nextLastName}`.trim(),
            };
        });
    }, []);

    const loadProfileByCustomerCode = useCallback(async (customerCode: string, fallbackForm?: CustomerProfileForm) => {
        if (!customerCode.trim()) {
            setProfileId(null);
            if (fallbackForm) {
                setForm(fallbackForm);
            }
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const existingProfile = await customerProfileApi.getByCustomerCode(customerCode);
            if (!existingProfile) {
                setProfileId(null);
                if (fallbackForm) {
                    setForm(fallbackForm);
                }
                return;
            }

            setForm(mapProfileItemToForm(existingProfile));
            setProfileId(existingProfile.id);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลลูกค้าได้';
            setError(message);
            setProfileId(null);
            if (fallbackForm) {
                setForm(fallbackForm);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    const handleCustomerSelect = useCallback(async (item: Record<string, unknown>) => {
        const mappedForm = mapCustomerLookupToForm(customerProfileApi.getInitialForm(), item);
        setForm(mappedForm);
        await loadProfileByCustomerCode(mappedForm.customerCode, mappedForm);
    }, [loadProfileByCustomerCode]);

    const handleSave = useCallback(async () => {
        if (!form.customerCode.trim()) {
            const message = 'กรุณาเลือกรหัสลูกค้าก่อนบันทึกข้อมูล';
            setError(message);
            await Alert.warning(message);
            return false;
        }

        setSaving(true);
        setError(null);
        try {
            const savedProfile = profileId === null
                ? await customerProfileApi.create(form)
                : await customerProfileApi.update(profileId, form);

            setForm(mapProfileItemToForm(savedProfile));
            setProfileId(savedProfile.id);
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
            const initialForm = customerProfileApi.getInitialForm();
            const hasChanges = JSON.stringify(form) !== JSON.stringify(initialForm);
            if (!hasChanges) {
                return false;
            }

            resetForm();
            await Alert.info('ล้างข้อมูลฟอร์มเรียบร้อย');
            return true;
        }

        const result = await Alert.confirmDelete('ต้องการลบข้อมูลลูกค้านี้จริงใช่ไหม');
        if (!result.isConfirmed) {
            return false;
        }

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

    const isExistingProfile = profileId !== null;
    const isPristine = useMemo(
        () => JSON.stringify(form) === JSON.stringify(customerProfileApi.getInitialForm()),
        [form]
    );

    return {
        activeTab,
        error,
        form,
        handleBirthdayChange,
        handleCustomerSelect,
        handleDelete,
        handleNameChange,
        handleSave,
        isExistingProfile,
        isPristine,
        loading,
        profileId,
        resetForm,
        saving,
        setActiveTab,
        setField,
    };
};
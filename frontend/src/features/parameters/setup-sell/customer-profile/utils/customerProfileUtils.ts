export const splitFullName = (fullName: string) => {
    const trimmed = fullName.trim();
    if (!trimmed) {
        return { firstName: '', lastName: '' };
    }

    const nameParts = trimmed.split(/\s+/);
    if (nameParts.length === 1) {
        return { firstName: nameParts[0] ?? '', lastName: '' };
    }

    return {
        firstName: nameParts[0] ?? '',
        lastName: nameParts.slice(1).join(' '),
    };
};

export const calculateAgeFromBirthday = (birthday: string): string => {
    if (!birthday) {
        return '';
    }

    const [yearText, monthText, dayText] = birthday.split('-');
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);

    if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
        return '';
    }

    const today = new Date();
    let years = today.getFullYear() - year;

    if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) {
        years -= 1;
    }

    return years >= 0 ? String(years) : '';
};

export const getLookupDisplay = (
    value: string,
    data: Record<string, unknown>[],
    valueKey: string,
    labelKey: string
) => {
    const selected = data.find((item) => String(item[valueKey] ?? '') === value);
    if (!selected) {
        return '';
    }

    return `${String(selected[valueKey] ?? '')} - ${String(selected[labelKey] ?? '')}`;
};

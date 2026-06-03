import type { CustomerProfileForm } from '../types';
import { calculateAgeFromBirthday, splitFullName } from './customerProfileUtils';

export const mapCustomerLookupToForm = (
    prev: CustomerProfileForm,
    item: Record<string, unknown>
): CustomerProfileForm => {
    const fullName = String(item.full_name ?? '');
    const splitName = splitFullName(fullName);
    const firstName = String(item.first_name ?? splitName.firstName);
    const lastName = String(item.last_name ?? splitName.lastName);
    const birthday = String(item.birthday ?? '');

    return {
        ...prev,
        customerCode: String(item.customer_code ?? ''),
        fullName,
        firstName,
        lastName,
        customerGroup: String(item.customer_group ?? prev.customerGroup),
        customerGrade: String(item.customer_grade ?? prev.customerGrade),
        creditApprovalNo: String(item.credit_approval_no ?? ''),
        customerType: item.customer_type === 'company' ? 'company' : 'person',
        isWholesale: Boolean(item.is_wholesale ?? false),
        taxId: String(item.tax_id ?? ''),
        receivableAccountCode: String(item.receivable_account_code ?? ''),
        organizationType: item.organization_type === 'branch' ? 'branch' : 'head-office',
        branchCode: String(item.branch_code ?? ''),
        nickname: String(item.nickname ?? ''),
        birthday,
        age: calculateAgeFromBirthday(birthday),
        cardType: String(item.card_type ?? 'บัตรประชาชน'),
        cardNumber: String(item.card_number ?? ''),
        issuedBy: String(item.issued_by ?? ''),
        cardIssuedDate: String(item.card_issued_date ?? ''),
        cardExpiryDate: String(item.card_expiry_date ?? ''),
        country: String(item.country ?? 'Thailand'),
        nationality: String(item.nationality ?? 'ไทย'),
        occupationCode: String(item.occupation_code ?? ''),
        workplace: String(item.workplace ?? ''),
        creditLimit: String(item.credit_limit ?? ''),
        memberNo: String(item.member_no ?? ''),
        monthlyIncome: String(item.monthly_income ?? ''),
        extraIncome: String(item.extra_income ?? ''),
        mobilePhone: String(item.mobile_phone ?? ''),
        email: String(item.email ?? ''),
        customerStatus: String(item.customer_status ?? 'N'),
        creditDays: String(item.credit_days ?? ''),
        creditBranch: String(item.credit_branch ?? ''),
        contactPerson: String(item.contact_person ?? ''),
        maxScore: String(item.max_score ?? ''),
        redeemableScore: String(item.redeemable_score ?? ''),
        earnedScore: String(item.earned_score ?? ''),
        remarks: String(item.remarks ?? ''),
    };
};

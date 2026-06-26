export interface EquipmentGiftWithdrawalItem {
    id: number;
    equipmentCode: string;
    equipmentName: string;
    isGiveaway: 'Y' | 'N';
    orderQty: number;
    withdrawQty: number;
    sellPrice: number;
    remainingBalance?: number;
}

export interface EquipmentGiftWithdrawalForm {
    chassisNo: string;
    contractNo: string;
    branchCode: string;
    branchName: string;
    docDate: string;
    docNo: string;
    recordedBy: string;
    recordedAt: string;
}

export interface EquipmentGiftWithdrawalRecord extends EquipmentGiftWithdrawalForm {
    id: number;
    items: EquipmentGiftWithdrawalItem[];
    status: string;
}

export const toIsoDate = (date: Date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

export const INITIAL_FORM: EquipmentGiftWithdrawalForm = {
    chassisNo: '',
    contractNo: '',
    branchCode: '',
    branchName: '',
    docDate: toIsoDate(),
    docNo: '',
    recordedBy: '',
    recordedAt: '',
};

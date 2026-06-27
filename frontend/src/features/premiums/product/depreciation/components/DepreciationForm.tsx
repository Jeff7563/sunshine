import React from 'react';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';

export interface DepreciationProduct {
    code: string;
    name: string;
    category: string;
    stock: number;
    unitPrice: number;
}

interface DepreciationFormProps {
    form: {
        branch: string;
        employee: string;
        depDate: string;
        docNo: string;
        warehouse: string;
        remark: string;
        refDoc: string;
        depType: string;
    };
    setForm: (val: DepreciationFormProps['form']) => void;
    selectedItemCode: string;
    selectedProduct?: DepreciationProduct;
    onItemSearch: () => void;
    onLookupBranch: () => void;
    onLookupEmployee: () => void;
    onLookupWarehouse: () => void;
}

const DepreciationForm: React.FC<DepreciationFormProps> = ({
    form,
    setForm,
    selectedItemCode,
    selectedProduct,
    onItemSearch,
    onLookupBranch,
    onLookupEmployee,
    onLookupWarehouse,
}) => {
    const patch = (partial: Partial<DepreciationFormProps['form']>) =>
        setForm({ ...form, ...partial });

    return (
        <div className="relative z-10 pt-4">
            <FormSection title="ข้อมูลการตัดค่าเสื่อม" cols={3}>
                <FormField label="สาขาที่ดำเนินการ" required>
                    <LookupField
                        value={form.branch}
                        placeholder="เลือกสาขา..."
                        onClick={onLookupBranch}
                    />
                </FormField>

                <FormField label="พนักงานผู้ทำรายการ" required>
                    <LookupField
                        value={form.employee}
                        placeholder="เลือกพนักงาน..."
                        onClick={onLookupEmployee}
                    />
                </FormField>

                <FormField label="วันที่บันทึก" required>
                    <DatePicker
                        value={form.depDate}
                        onChange={(val) => patch({ depDate: val ?? form.depDate })}
                    />
                </FormField>

                <FormField label="เลขที่เอกสาร">
                    <InputField
                        value={form.docNo}
                        onChange={(e) => patch({ docNo: e.target.value })}
                        placeholder="ระบุเลขที่เอกสาร..."
                    />
                </FormField>

                <FormField label="คลังสินค้า" required>
                    <LookupField
                        value={form.warehouse}
                        placeholder="เลือกคลัง..."
                        onClick={onLookupWarehouse}
                    />
                </FormField>

                <FormField label="เอกสารอ้างอิง">
                    <InputField
                        value={form.refDoc}
                        onChange={(e) => patch({ refDoc: e.target.value })}
                        placeholder="ระบุเลขที่เอกสารอ้างอิง..."
                    />
                </FormField>
            </FormSection>

            <FormSection title="รายละเอียดสินค้าและอัตราลด" cols={3}>
                <FormField label="รหัสสินค้าพรีเมียม / อะไหล่" required>
                    <LookupField
                        value={selectedItemCode}
                        placeholder="คลิกเพื่อเลือกสินค้า..."
                        onClick={onItemSearch}
                    />
                </FormField>

                <FormField label="ชื่อสินค้า">
                    <InputField
                        readOnly
                        value={selectedProduct?.name ?? ''}
                        placeholder="ชื่อสินค้าจะปรากฏที่นี่..."
                    />
                </FormField>

                <FormField label="ประเภท">
                    <InputField
                        readOnly
                        value={selectedProduct?.category ?? ''}
                        placeholder="-"
                    />
                </FormField>

                <FormField label="จำนวนที่บันทึก">
                    <InputField type="number" defaultValue="1" placeholder="1" />
                </FormField>

                <FormField label="อัตราลดสภาพ (%)">
                    <InputField type="number" defaultValue="10" placeholder="10" />
                </FormField>

                <FormField label="ราคาทุน/หน่วย">
                    <InputField
                        readOnly
                        value={
                            selectedProduct
                                ? selectedProduct.unitPrice.toLocaleString('th-TH', {
                                      minimumFractionDigits: 2,
                                  })
                                : ''
                        }
                        placeholder="-"
                    />
                </FormField>

                <div className="md:col-span-3">
                    <FormField label="หมายเหตุ / เหตุผล">
                        <textarea
                            value={form.remark || ''}
                            onChange={(e) => patch({ remark: e.target.value })}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none resize-none"
                            rows={3}
                            placeholder="ระบุเหตุผล เช่น สินค้าชำรุด, ตกรุ่น..."
                        />
                    </FormField>
                </div>
            </FormSection>
        </div>
    );
};

export default DepreciationForm;

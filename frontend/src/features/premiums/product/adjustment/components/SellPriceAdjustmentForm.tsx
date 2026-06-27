import React from 'react';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import { BodyText } from '@/components/data-display/Typography';
import type { SellPriceAdjustmentConfig } from '../sellPriceConstants';

interface SellPriceAdjustmentFormProps {
    config: SellPriceAdjustmentConfig;
    setConfig: React.Dispatch<React.SetStateAction<SellPriceAdjustmentConfig>>;
    onLookupProductGroup: () => void;
}

const toggleBtnClass = (active: boolean, disabled = false) =>
    `flex-1 py-2 rounded-xl text-xs font-bold transition-all ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${active ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`;

const SellPriceAdjustmentForm: React.FC<SellPriceAdjustmentFormProps> = ({
    config,
    setConfig,
    onLookupProductGroup,
}) => {
    const patch = (partial: Partial<SellPriceAdjustmentConfig>) =>
        setConfig(prev => ({ ...prev, ...partial }));

    const level1Disabled = config.adjustType === 'amount';

    return (
        <div className="space-y-6">
            <FormSection title="เงื่อนไขการปรับราคา" cols={3}>
                <FormField label="กลุ่มสินค้า">
                    <div className="flex gap-2 w-full">
                        <InputField
                            value={config.productGroupCode}
                            onChange={e => patch({ productGroupCode: e.target.value })}
                            placeholder="รหัสกลุ่ม..."
                            className="w-28 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                            <LookupField
                                value={config.productGroupName}
                                placeholder="เลือกกลุ่มสินค้า..."
                                onClick={onLookupProductGroup}
                            />
                        </div>
                    </div>
                </FormField>

                <FormField label="ประเภทการปรับ">
                    <div className="flex gap-2 w-full">
                        <button
                            type="button"
                            onClick={() => patch({ adjustType: 'amount' })}
                            className={toggleBtnClass(config.adjustType === 'amount')}
                        >
                            ปรับเป็นรายการ
                        </button>
                        <button
                            type="button"
                            onClick={() => patch({ adjustType: 'percent' })}
                            className={toggleBtnClass(config.adjustType === 'percent')}
                        >
                            ปรับเป็น %
                        </button>
                    </div>
                </FormField>

                <FormField label="ปรับระดับ 1">
                    <div className="flex gap-2 w-full">
                        <button
                            type="button"
                            onClick={() => patch({ level1Direction: 'increase' })}
                            disabled={level1Disabled}
                            className={toggleBtnClass(config.level1Direction === 'increase', level1Disabled)}
                        >
                            ปรับเพิ่ม
                        </button>
                        <button
                            type="button"
                            onClick={() => patch({ level1Direction: 'decrease' })}
                            disabled={level1Disabled}
                            className={toggleBtnClass(config.level1Direction === 'decrease', level1Disabled)}
                        >
                            ปรับลด
                        </button>
                    </div>
                </FormField>

                <FormField label="เปอร์เซ็นต์ที่ปรับ">
                    <div className="flex flex-wrap items-center gap-4 w-full">
                        <InputField
                            type="number"
                            min={0}
                            step={0.01}
                            value={config.adjustPercent}
                            onChange={e => patch({ adjustPercent: Number(e.target.value) || 0 })}
                            disabled={config.adjustType === 'amount'}
                            className="text-right w-32"
                        />
                        <label
                            htmlFor="roundDecimals"
                            className={`flex items-center gap-2 cursor-pointer ${config.adjustType === 'amount' ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            <input
                                type="checkbox"
                                id="roundDecimals"
                                checked={config.roundDecimals}
                                disabled={config.adjustType === 'amount'}
                                onChange={e => patch({ roundDecimals: e.target.checked })}
                                className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                            />
                            <span className="text-sm font-medium text-slate-600">ปัดทศนิยม</span>
                        </label>
                    </div>
                </FormField>

                <FormField label="อัตราส่วนระดับราคา">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                        <div>
                            <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1 block">ระดับ 2 / ระดับ 1</label>
                            <InputField
                                type="number"
                                min={0}
                                step={0.01}
                                value={config.ratioLevel2}
                                onChange={e => patch({ ratioLevel2: Number(e.target.value) || 0 })}
                                className="text-right"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1 block">ระดับ 3 / ระดับ 1</label>
                            <InputField
                                type="number"
                                min={0}
                                step={0.01}
                                value={config.ratioLevel3}
                                onChange={e => patch({ ratioLevel3: Number(e.target.value) || 0 })}
                                className="text-right"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1 block">ระดับ 4 / ระดับ 1</label>
                            <InputField
                                type="number"
                                min={0}
                                step={0.01}
                                value={config.ratioLevel4}
                                onChange={e => patch({ ratioLevel4: Number(e.target.value) || 0 })}
                                className="text-right"
                            />
                        </div>
                    </div>
                </FormField>
            </FormSection>

            <div className="flex flex-col md:flex-row md:items-end gap-4 justify-between">
                <FormField label="ชื่อสินค้า" className="flex-1 max-w-xl">
                    <InputField
                        value={config.productSearch}
                        onChange={e => patch({ productSearch: e.target.value })}
                        placeholder="ค้นหาชื่อสินค้า..."
                    />
                </FormField>
                <BodyText as="p" className="text-xs text-slate-500 italic md:text-right md:max-w-xs">
                    การปรับราคาหน้านี้ต้องมีแฟ้มหลัก
                </BodyText>
            </div>

            <BodyText as="p" className="text-xs text-slate-500 leading-relaxed">
                เลือกกลุ่มสินค้าและกำหนดเงื่อนไขการปรับ จากนั้นแก้ไขราคาในตารางด้านล่าง หรือกด Update เพื่อคำนวณราคาตามเปอร์เซ็นต์และอัตราส่วนระดับราคา
            </BodyText>
        </div>
    );
};

export default SellPriceAdjustmentForm;

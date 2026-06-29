/**
 * หน้า "บันทึกการปรับปรุงราคาสินค้า" (Sell Price Adjustment)
 * อิง UI ตาม premiums/receive — StepFormLayout + ฟอร์มเงื่อนไข + ตารางราคา 4 ระดับ
 */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { TbCurrencyDollar } from 'react-icons/tb';
import { StepFormLayout, ScrollToTop, LookupModal } from '@/components';
import { StickyFormHeader } from '@/features/premiums/components';
import SellPriceAdjustmentForm from '../components/SellPriceAdjustmentForm';
import SellPriceAdjustmentTable from '../components/SellPriceAdjustmentTable';
import {
    INITIAL_SELL_PRICE_CONFIG,
    type SellPriceAdjustmentConfig,
    type SellPriceProductRow,
} from '../sellPriceConstants';

const roundPrice = (value: number, shouldRound: boolean) => {
    if (!shouldRound) return value;
    return Math.round(value);
};

const applyPercentToRow = (
    row: SellPriceProductRow,
    config: SellPriceAdjustmentConfig,
): SellPriceProductRow => {
    const factor = config.level1Direction === 'increase' ? 1 : -1;
    const multiplier = 1 + (config.adjustPercent / 100) * factor;
    const newL1 = roundPrice(row.priceL1 * multiplier, config.roundDecimals);
    return {
        ...row,
        priceL1: newL1,
        priceL2: roundPrice(newL1 * config.ratioLevel2, config.roundDecimals),
        priceL3: roundPrice(newL1 * config.ratioLevel3, config.roundDecimals),
        priceL4: roundPrice(newL1 * config.ratioLevel4, config.roundDecimals),
    };
};

export default function PremiumsSellPriceAdjustmentPage() {
    const navigate = useNavigate();
    const [config, setConfig] = useState<SellPriceAdjustmentConfig>(INITIAL_SELL_PRICE_CONFIG);
    const [items, setItems] = useState<SellPriceProductRow[]>([]);
    const [showGroupModal, setShowGroupModal] = useState(false);

    const filteredItems = useMemo(() => {
        const q = config.productSearch.trim().toLowerCase();
        if (!q) return items;
        return items.filter(
            item =>
                item.name.toLowerCase().includes(q) ||
                item.code.toLowerCase().includes(q),
        );
    }, [items, config.productSearch]);

    const handleLookupProductGroup = () => setShowGroupModal(true);

    const handleSelectProductGroup = (group: { code: string; name: string }) => {
        setConfig(prev => ({
            ...prev,
            productGroupCode: group.code,
            productGroupName: group.name,
        }));
        setShowGroupModal(false);
    };

    const handleChangeItem = (id: string, patch: Partial<SellPriceProductRow>) => {
        setItems(prev => prev.map(item => (item.id === id ? { ...item, ...patch } : item)));
    };

    const handleToggleAll = (selected: boolean) => {
        const visibleIds = new Set(filteredItems.map(item => item.id));
        setItems(prev =>
            prev.map(item => (visibleIds.has(item.id) ? { ...item, selected } : item)),
        );
    };

    const handlePreviewUpdate = () => {
        if (config.adjustType !== 'percent') {
            void Swal.fire('ข้อมูลไม่ครบ', 'โหมดปรับเป็น % เท่านั้นที่ใช้ปุ่ม Update คำนวณอัตโนมัติได้', 'info');
            return;
        }
        if (config.adjustPercent <= 0) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณาระบุเปอร์เซ็นต์ที่ปรับ', 'warning');
            return;
        }

        setItems(prev =>
            prev.map(item => {
                if (!item.selected) return item;
                return applyPercentToRow(item, config);
            }),
        );
    };

    const handleSave = () => {
        const selected = items.filter(item => item.selected);
        if (selected.length === 0) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณาเลือกรายการสินค้าอย่างน้อย 1 รายการ', 'warning');
            return;
        }

        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: `บันทึกการปรับปรุงราคา ${selected.length} รายการใช่หรือไม่?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'Update',
            cancelButtonText: 'ยกเลิก',
        }).then(result => {
            if (result.isConfirmed) {
                void Swal.fire({
                    title: 'สำเร็จ',
                    text: 'บันทึกการปรับปรุงราคาสินค้าเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
                });
            }
        });
    };

    const steps = [
        {
            id: 'adjust',
            title: 'ปรับปรุงราคาขายสินค้า',
            subtitle: `${filteredItems.length} รายการ`,
            isActive: true,
            onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
        },
    ];

    const tools = (
        <button
            type="button"
            onClick={handlePreviewUpdate}
            className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
        >
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                    <TbCurrencyDollar size={18} />
                </div>
                <div>
                    <p className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700 leading-none">คำนวณราคา (Update)</p>
                    <p className="text-[11px] text-zinc-500 mt-1.5 leading-none">ปรับราคาตาม % และอัตราส่วนระดับ</p>
                </div>
            </div>
        </button>
    );

    return (
        <>
            <StepFormLayout
                header={
                    <StickyFormHeader
                        title="บันทึกการปรับปรุงราคาสินค้า"
                        icon={TbCurrencyDollar}
                        onBack={() => navigate(-1)}
                        onSave={handleSave}
                        saveLabel="Update"
                        docNo={config.productGroupCode || '--'}
                        docLabel="กลุ่มสินค้า"
                        leftActions={null}
                    />
                }
                steps={steps}
                tools={tools}
            >
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                    <div className="p-6 space-y-8">
                        <SellPriceAdjustmentForm
                            config={config}
                            setConfig={setConfig}
                            onLookupProductGroup={handleLookupProductGroup}
                        />
                        <SellPriceAdjustmentTable
                            items={filteredItems}
                            onChangeItem={handleChangeItem}
                            onToggleAll={handleToggleAll}
                        />
                    </div>
                </div>
            </StepFormLayout>

            <LookupModal
                open={showGroupModal}
                title="เลือกกลุ่มสินค้า"
                columns={[
                    { key: 'code', label: 'รหัสกลุ่ม', width: '30%' },
                    { key: 'name', label: 'ชื่อกลุ่มสินค้า', width: '70%' },
                ]}
                data={[]}
                onSelect={row => handleSelectProductGroup(row._original as { code: string; name: string })}
                onClose={() => setShowGroupModal(false)}
            />

            <ScrollToTop />
        </>
    );
}

import { useEffect, useRef, useState } from 'react';
import { TbDeviceFloppy, TbEraser, TbFocusCentered, TbMap2, TbPhoto, TbPlus } from 'react-icons/tb';
import LookupInput from '../../../../../components/LookupInput';
import FormInput from '../../../shared/components/FormInput';
import { Alert } from '../../../../../utils/sweetalert';
import { THAI_ADDRESS_DATA } from '../mocks/addressData';
import type { ThaiTambon } from '../types';
import type { CustomerAddress } from '../types';
import { numCls } from './uiClasses';

/* ─── helpers ─── */
const emptyAddress = (): CustomerAddress => ({
    id: Date.now(),
    houseNo: '',
    soi: '',
    road: '',
    village: '',
    tambonCode: '',
    tambonName: '',
    amphurCode: '',
    amphurName: '',
    provinceCode: '',
    provinceName: '',
    zipCode: '',
    phone: '',
    fax: '',
    remarks: '',
    mapImageUrl: '',
});

const TAMBON_COLUMNS = [
    { key: 'tambonCode', label: 'รหัสตำบล', width: '130px' },
    { key: 'tambonName', label: 'ชื่อตำบล' },
];

const AMPHUR_COLUMNS = [
    { key: 'amphurCode', label: 'รหัสอำเภอ', width: '130px' },
    { key: 'amphurName', label: 'ชื่ออำเภอ' },
];

const PROVINCE_COLUMNS = [
    { key: 'provinceCode', label: 'รหัสจังหวัด', width: '130px' },
    { key: 'provinceName', label: 'ชื่อจังหวัด' },
];

/* ─── component ─── */
const CustomerAddressTab = () => {
    const initialAddress = emptyAddress();
    const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [draftAddress, setDraftAddress] = useState<CustomerAddress>(initialAddress);
    const [zoomOpen, setZoomOpen] = useState(false);

    const fileRef = useRef<HTMLInputElement>(null);

    const selectedAddress = selectedId !== null ? (addresses.find((a) => a.id === selectedId) ?? null) : null;
    const current = draftAddress;
    const idx = selectedId !== null ? addresses.findIndex((a) => a.id === selectedId) : -1;
    const isCreatingNew = selectedId === null;
    const hasDraftContent = Object.entries(draftAddress).some(([key, value]) => key !== 'id' && value !== '');
    const hasUnsavedChanges = isCreatingNew
        ? hasDraftContent
        : JSON.stringify(selectedAddress) !== JSON.stringify(draftAddress);

    useEffect(() => {
        if (!selectedAddress) return;
        setDraftAddress(selectedAddress);
    }, [selectedAddress]);

    /* ─── update current address field ─── */
    const setField = <K extends keyof CustomerAddress>(field: K, value: CustomerAddress[K]) => {
        setDraftAddress((prev) => ({ ...prev, [field]: value }));
    };

    /* ─── add / delete ─── */
    const handleAdd = () => {
        setSelectedId(null);
        setDraftAddress(emptyAddress());
    };

    const handleSave = () => {
        if (!hasUnsavedChanges) return;

        if (isCreatingNew) {
            setAddresses((prev) => [...prev, draftAddress]);
            setSelectedId(draftAddress.id);
            Alert.success('บันทึกข้อมูลที่อยู่เรียบร้อย');
            return;
        }

        setAddresses((prev) => prev.map((a) => (a.id === selectedId ? draftAddress : a)));
        Alert.success('บันทึกการแก้ไขที่อยู่เรียบร้อย');
    };

    const handleDelete = async () => {
        if (selectedId === null) {
            setDraftAddress(emptyAddress());
            Alert.info('ล้างข้อมูลรายการใหม่เรียบร้อย');
            return;
        }

        const result = await Alert.confirmDelete('ต้องการลบข้อมูลที่อยู่นี้จริงใช่ไหม');
        if (!result.isConfirmed) return;

        setAddresses((prev) => {
            const next = prev.filter((a) => a.id !== selectedId);
            const fallback = next[Math.max(0, idx - 1)] ?? null;
            if (fallback) {
                setSelectedId(fallback.id);
                setDraftAddress(fallback);
            } else {
                setSelectedId(null);
                setDraftAddress(emptyAddress());
            }
            return next;
        });
        Alert.success('ลบข้อมูลที่อยู่เรียบร้อย');
    };

    /* ─── tambon lookup data: filter by amphurCode if amphur selected ─── */
    const tambonLookupData = (): ThaiTambon[] => {
        if (current.amphurCode)
            return THAI_ADDRESS_DATA.filter((t) => t.amphurCode === current.amphurCode);
        return THAI_ADDRESS_DATA;
    };

    /* ─── tambon select: set tambon only, amphur will auto-filter ─── */
    const handleTambonSelect = (item: Record<string, unknown>) => {
        const t = item as unknown as ThaiTambon;
        setDraftAddress((prev) => ({ ...prev, tambonCode: t.tambonCode, tambonName: t.tambonName }));
    };

    /* ─── amphur lookup data:
         - ถ้ามีตำบล → กรองเฉพาะอำเภอที่ตำบลนั้นสังกัด (join by tambonCode)
         - ถ้ามีจังหวัด → กรองอำเภอทั้งหมดในจังหวัดนั้น
         - ไม่มีทั้งคู่ → แสดงทั้งหมด ─── */
    const amphurLookupData = (): ThaiTambon[] => {
        let source = THAI_ADDRESS_DATA;
        if (current.tambonCode)
            source = THAI_ADDRESS_DATA.filter((t) => t.tambonCode === current.tambonCode);
        else if (current.provinceCode)
            source = THAI_ADDRESS_DATA.filter((t) => t.provinceCode === current.provinceCode);
        const seen = new Set<string>();
        return source.filter((t) => {
            if (seen.has(t.amphurCode)) return false;
            seen.add(t.amphurCode);
            return true;
        });
    };

    /* ─── amphur select: set amphur + auto-fill province, reset tambon if it doesn't belong ─── */
    const handleAmphurSelect = (item: Record<string, unknown>) => {
        const t = item as unknown as ThaiTambon;
        const tambonBelongs = current.tambonCode
            ? THAI_ADDRESS_DATA.some((r) => r.tambonCode === current.tambonCode && r.amphurCode === t.amphurCode)
            : false;
        setDraftAddress((prev) => ({
            ...prev,
            tambonCode: tambonBelongs ? prev.tambonCode : '',
            tambonName: tambonBelongs ? prev.tambonName : '',
            amphurCode: t.amphurCode,
            amphurName: t.amphurName,
            provinceCode: t.provinceCode,
            provinceName: t.provinceName,
        }));
    };

    /* ─── province lookup data:
         - ถ้ามีอำเภอ → กรองเฉพาะจังหวัดที่อำเภอนั้นสังกัด (join by amphurCode)
         - ไม่มี → แสดงทั้งหมด ─── */
    const provinceLookupData = (): ThaiTambon[] => {
        const source = current.amphurCode
            ? THAI_ADDRESS_DATA.filter((t) => t.amphurCode === current.amphurCode)
            : THAI_ADDRESS_DATA;
        const seen = new Set<string>();
        return source.filter((t) => {
            if (seen.has(t.provinceCode)) return false;
            seen.add(t.provinceCode);
            return true;
        });
    };

    /* ─── province select: set province only, reset amphur+tambon if they don't belong ─── */
    const handleProvinceSelect = (item: Record<string, unknown>) => {
        const t = item as unknown as ThaiTambon;
        const amphurBelongs = current.amphurCode
            ? THAI_ADDRESS_DATA.some((r) => r.amphurCode === current.amphurCode && r.provinceCode === t.provinceCode)
            : false;
        const tambonBelongs = amphurBelongs && current.tambonCode
            ? THAI_ADDRESS_DATA.some((r) => r.tambonCode === current.tambonCode && r.amphurCode === current.amphurCode)
            : false;
        setDraftAddress((prev) => ({
            ...prev,
            tambonCode: tambonBelongs ? prev.tambonCode : '',
            tambonName: tambonBelongs ? prev.tambonName : '',
            amphurCode: amphurBelongs ? prev.amphurCode : '',
            amphurName: amphurBelongs ? prev.amphurName : '',
            provinceCode: t.provinceCode,
            provinceName: t.provinceName,
        }));
    };

    /* ─── map image upload ─── */
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        setField('mapImageUrl', url);
        e.target.value = '';
    };

    return (
        <div className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden bg-white">
            {/* header bar */}
            <div className="border-b border-orange-100 bg-white px-6 py-4 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 text-orange-500">
                    <TbMap2 size={20} />
                </div>
                <div>
                    <h2 className="text-lg font-semibold tracking-tight text-gray-900">ที่อยู่ลูกค้า</h2>
                    <p className="text-xs text-gray-400">Customer Address</p>
                </div>
            </div>

            <div className="bg-gradient-to-b from-orange-50/40 via-white to-white p-4 sm:p-5 lg:p-6">
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
                    {/* ── LEFT: address list ── */}
                    <div className="space-y-4 xl:sticky xl:top-5 xl:self-start">
                        <div className="rounded-2xl border border-orange-100 bg-white p-4 shadow-sm">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">รายการที่อยู่</p>
                                    <p className="mt-1 text-xs text-gray-400">ทั้งหมด {addresses.length} รายการ</p>
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        type="button"
                                        onClick={handleAdd}
                                        title="เพิ่มที่อยู่"
                                        className="p-1.5 rounded-lg bg-orange-50 text-orange-500 hover:bg-orange-100 transition-colors"
                                    >
                                        <TbPlus size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleDelete}
                                        title="ลบที่อยู่"
                                        disabled={selectedId === null && !hasDraftContent}
                                        className="p-1.5 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 transition-colors disabled:opacity-40"
                                    >
                                        <TbEraser size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="mt-4 overflow-hidden rounded-2xl border border-gray-100">
                                <table className="min-w-full text-sm">
                                    <thead>
                                        <tr className="bg-orange-50 text-[11px] font-bold uppercase tracking-wide text-orange-700">
                                            <th className="w-12 px-3 py-2 text-center">ลำดับ</th>
                                            <th className="px-3 py-2 text-left">บ้านเลขที่</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {addresses.map((addr, i) => (
                                            <tr
                                                key={addr.id}
                                                onClick={() => {
                                                    setSelectedId(addr.id);
                                                    setDraftAddress(addr);
                                                }}
                                                className={`cursor-pointer border-t border-gray-100 transition-colors ${addr.id === selectedId
                                                    ? 'bg-orange-50 font-semibold text-orange-700'
                                                    : 'bg-white text-gray-700 hover:bg-gray-50'
                                                    }`}
                                            >
                                                <td className="px-3 py-3 text-center text-xs text-gray-500">{i + 1}</td>
                                                <td className="max-w-[180px] px-3 py-3 truncate">
                                                    {addr.houseNo || <span className="italic text-gray-300">ยังไม่ระบุ</span>}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(0,1fr)_320px]">
                        {/* ── CENTER: address detail ── */}
                        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                            <div className="mb-5 flex flex-col gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">รายละเอียดที่อยู่</p>
                                    <h3 className="mt-1 text-lg font-semibold text-gray-900">Address Detail Form</h3>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <div className="rounded-xl border border-orange-100 bg-orange-50 px-3 py-2 text-xs text-orange-700">
                                        {isCreatingNew ? 'รายการใหม่ยังไม่ถูกบันทึก' : `กำลังแก้ไขรายการที่ ${idx + 1}`}
                                    </div>

                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 content-start">
                                {/* ลำดับที่อยู่ */}
                                <div className="space-y-1.5 sm:col-span-2 xl:col-span-3">
                                    <label className="block text-sm font-semibold text-gray-700">ลำดับที่อยู่</label>
                                    <input
                                        type="text"
                                        value={String(isCreatingNew ? addresses.length + 1 : idx + 1)}
                                        readOnly
                                        className={`${numCls} w-auto bg-gray-50`}
                                    />
                                </div>

                                <FormInput
                                    label="บ้านเลขที่"
                                    value={current.houseNo}
                                    onChange={(v) => setField('houseNo', String(v))}
                                    placeholder="เช่น 123/45"
                                />
                                <FormInput
                                    label="ซอย"
                                    value={current.soi}
                                    onChange={(v) => setField('soi', String(v))}
                                    placeholder="ระบุซอย"
                                />
                                <FormInput
                                    label="ถนน"
                                    value={current.road}
                                    onChange={(v) => setField('road', String(v))}
                                    placeholder="ระบุถนน"
                                />
                                <FormInput
                                    label="หมู่บ้าน / หมู่ที่"
                                    value={current.village}
                                    onChange={(v) => setField('village', String(v))}
                                    placeholder="ระบุหมู่บ้าน"
                                />

                                {/* ตำบล — กรองตามอำเภอที่เลือก */}
                                <div className="space-y-1.5 sm:col-span-2 xl:col-span-3">
                                    <LookupInput
                                        label={
                                            current.amphurCode
                                                ? `ตำบล `
                                                : 'ตำบล'
                                        }
                                        placeholder="ค้นหาชื่อตำบล"
                                        value={current.tambonName}
                                        displayValue={current.tambonName}
                                        onChange={(v) => setField('tambonName', String(v))}
                                        onSelect={handleTambonSelect}
                                        lookupColumns={TAMBON_COLUMNS}
                                        lookupData={tambonLookupData()}
                                        lookupTitle="ค้นหาตำบล"
                                    />
                                </div>

                                {/* อำเภอ — กรองตามตำบล (forward) หรือจังหวัด (reverse) */}
                                <div className="space-y-1.5 sm:col-span-2 xl:col-span-3">
                                    <LookupInput
                                        label={
                                            current.tambonCode
                                                ? `อำเภอ `
                                                : current.provinceCode
                                                    ? `อำเภอ `
                                                    : 'อำเภอ'
                                        }
                                        placeholder="ค้นหาชื่ออำเภอ"
                                        value={current.amphurName}
                                        displayValue={current.amphurName}
                                        onChange={(v) => setField('amphurName', String(v))}
                                        onSelect={handleAmphurSelect}
                                        lookupColumns={AMPHUR_COLUMNS}
                                        lookupData={amphurLookupData()}
                                        lookupTitle="ค้นหาอำเภอ"
                                    />
                                </div>

                                {/* จังหวัด — กรองตามอำเภอที่เลือก */}
                                <div className="space-y-1.5 sm:col-span-2 xl:col-span-3">
                                    <LookupInput
                                        label={
                                            current.amphurCode
                                                ? `จังหวัด `
                                                : 'จังหวัด'
                                        }
                                        placeholder="ค้นหาชื่อจังหวัด"
                                        value={current.provinceName}
                                        displayValue={current.provinceName}
                                        onChange={(v) => setField('provinceName', String(v))}
                                        onSelect={handleProvinceSelect}
                                        lookupColumns={PROVINCE_COLUMNS}
                                        lookupData={provinceLookupData()}
                                        lookupTitle="ค้นหาจังหวัด"
                                    />
                                </div>

                                <FormInput
                                    label="รหัสไปรษณีย์"
                                    value={current.zipCode}
                                    onChange={(v) => setField('zipCode', String(v))}
                                    placeholder="XXXXX"
                                    type="text"
                                />
                                <FormInput
                                    label="โทรศัพท์"
                                    value={current.phone}
                                    onChange={(v) => setField('phone', String(v))}
                                    placeholder="0X-XXX-XXXX"
                                    type="text"
                                />


                                {/* หมายเหตุ */}
                                <div className="sm:col-span-2 xl:col-span-3">
                                    <FormInput
                                        label="หมายเหตุ"
                                        value={current.remarks}
                                        onChange={(v) => setField('remarks', String(v))}
                                        placeholder="รายละเอียดเพิ่มเติมเกี่ยวกับสถานที่..."
                                        type="textarea"
                                        rows={4}
                                    />
                                </div>
                                <div className="flex justify-center pt-2 sm:col-span-2 xl:col-span-3">
                                    <button
                                        type="button"
                                        onClick={handleSave}
                                        disabled={!hasUnsavedChanges}
                                        className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-orange-200 active:scale-95"
                                    >
                                        <TbDeviceFloppy size={18} />
                                        <span>{isCreatingNew ? 'บันทึกข้อมูล' : 'บันทึกการแก้ไข'}</span>
                                    </button>
                                </div>

                            </div>
                        </div>

                        {/* ── RIGHT: map ── */}
                        <div className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm 2xl:sticky 2xl:top-5 2xl:self-start">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
                                        <TbPhoto size={14} /> แผนที่
                                    </span>
                                    <p className="mt-1 text-xs text-gray-400">แนบภาพแผนที่เพื่อใช้อ้างอิงตำแหน่งลูกค้า</p>
                                </div>
                                <div className="flex gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => fileRef.current?.click()}
                                        className="flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600 transition-colors hover:bg-orange-100"
                                        title="อัปโหลดรูปภาพแผนที่ (Jpeg, Bmp)"
                                    >
                                        <TbPhoto size={13} /> แก้ไข
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => current.mapImageUrl && setZoomOpen(true)}
                                        disabled={!current.mapImageUrl}
                                        className="flex items-center gap-1 rounded-lg bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-40"
                                        title="ดูแผนที่ขนาดใหญ่"
                                    >
                                        <TbFocusCentered size={13} /> ขยาย
                                    </button>
                                </div>
                            </div>

                            <input
                                ref={fileRef}
                                type="file"
                                accept=".jpg,.jpeg,.bmp,image/jpeg,image/bmp"
                                className="hidden"
                                onChange={handleImageUpload}
                            />

                            <div className="mt-4 flex min-h-[240px] flex-1 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-gray-200 bg-gradient-to-br from-gray-50 to-orange-50/30">
                                {current.mapImageUrl ? (
                                    <img src={current.mapImageUrl} alt="แผนที่" className="h-full w-full object-contain" />
                                ) : (
                                    <div className="space-y-2 p-6 text-center">
                                        <TbMap2 size={36} className="mx-auto text-gray-300" />
                                        <p className="text-xs text-gray-400">ยังไม่มีรูปแผนที่</p>
                                        <p className="text-[10px] text-gray-300">รองรับ Jpeg, Bmp</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* zoom map modal */}
            {zoomOpen && current.mapImageUrl && (
                <div
                    className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-6"
                    onClick={() => setZoomOpen(false)}
                >
                    <img
                        src={current.mapImageUrl}
                        alt="แผนที่ขยาย"
                        className="max-w-full max-h-full rounded-2xl shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    />
                    <button
                        type="button"
                        onClick={() => setZoomOpen(false)}
                        className="absolute top-4 right-4 text-white bg-black/40 hover:bg-black/60 rounded-full p-2 transition-colors"
                    >
                        ✕
                    </button>
                </div>
            )}
        </div>
    );
};

export default CustomerAddressTab;

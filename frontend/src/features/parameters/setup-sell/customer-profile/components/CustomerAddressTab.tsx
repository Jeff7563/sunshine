import { useEffect, useMemo, useRef, useState } from 'react';
import { TbDeviceFloppy, TbEraser, TbMap2, TbPlus, TbSearch } from 'react-icons/tb';
import CustomerProfileFormInput from './CustomerProfileFormInput';
import CustomerProfileLookupField from './CustomerProfileLookupField';
import CustomerMapPicker from './CustomerMapPicker';
import FormInput from '../../../shared/components/FormInput';
import { useCustomerAddressForm } from '../hooks/useCustomerAddressForm';
import { THAI_ADDRESS_DATA } from '../mocks/addressData';
const inputCls =
    'w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all duration-200';

const numCls = `${inputCls} text-right`;

type CustomerAddressTabProps = {
    addressForm: ReturnType<typeof useCustomerAddressForm>;
    variant?: 'page' | 'modal';
};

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
const CustomerAddressTab = ({ addressForm, variant = 'page' }: CustomerAddressTabProps) => {
    const {
        addresses,
        current,
        handleAdd,
        handleSelectedOrderKeyChange,
        handleAmphurSelect,
        handleDelete,
        handleMapPin,
        handleProvinceSelect,
        handleSave,
        handleTambonSelect,
        hasDraftContent,
        hasUnsavedChanges,
        idx,
        isCreatingNew,
        orderOptions,
        pendingOrderKey,
        provinceLookupData,
        selectedOrderKey,
        selectedId,
        setField,
        setSelectedId,
        tambonLookupData,
        amphurLookupData,
    } = addressForm;

    const isModal = variant === 'modal';
    const canShowMap = selectedOrderKey === 'mailing';

    // ── map filter state ──
    const flyToRef = useRef<((lat: number, lng: number, zoom?: number) => void) | null>(null);
    const [mapFilterProvince, setMapFilterProvince] = useState('');
    const [mapFilterAmphur, setMapFilterAmphur] = useState('');
    const [mapFilterTambon, setMapFilterTambon] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    // ── editable lat/lng text ──
    const [latText, setLatText] = useState('');
    const [lngText, setLngText] = useState('');

    useEffect(() => {
        setLatText(current.lat !== null ? String(current.lat) : '');
        setLngText(current.lng !== null ? String(current.lng) : '');
    }, [current.lat, current.lng]);

    const allProvinces = useMemo(() => {
        const seen = new Set<string>();
        const result: string[] = [];
        for (const row of THAI_ADDRESS_DATA) {
            if (!seen.has(row.provinceName)) { seen.add(row.provinceName); result.push(row.provinceName); }
        }
        return result.sort();
    }, []);

    const amphurOptions = useMemo(() => {
        if (!mapFilterProvince) return [];
        const seen = new Set<string>();
        const result: string[] = [];
        for (const row of THAI_ADDRESS_DATA) {
            if (row.provinceName === mapFilterProvince && !seen.has(row.amphurName)) {
                seen.add(row.amphurName); result.push(row.amphurName);
            }
        }
        return result.sort();
    }, [mapFilterProvince]);

    const tambonOptions = useMemo(() =>
        !mapFilterAmphur ? [] :
            [...new Set(THAI_ADDRESS_DATA.filter(r => r.amphurName === mapFilterAmphur).map(r => r.tambonName))].sort()
        , [mapFilterAmphur]);

    const handleMapSearch = async () => {
        const parts = [mapFilterTambon, mapFilterAmphur, mapFilterProvince].filter(Boolean);
        if (!parts.length) return;
        setIsSearching(true);
        try {
            const q = encodeURIComponent(parts.join(' ') + ' ประเทศไทย');
            const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`, {
                headers: { 'Accept-Language': 'th' },
            });
            const data = (await res.json()) as Array<{ lat: string; lon: string }>;
            if (data[0]) flyToRef.current?.(parseFloat(data[0].lat), parseFloat(data[0].lon), 13);
        } catch { /* silent */ } finally {
            setIsSearching(false);
        }
    };

    return (
        <div className={`rounded-2xl ${isModal ? '' : 'border border-gray-200 shadow-sm overflow-hidden bg-white'}`}>
            {/* header bar */}
            <div className={`${isModal ? 'mb-5 rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50 via-white to-orange-50/30 px-5 py-4' : 'border-b border-orange-100 bg-white px-6 py-4'} flex items-center gap-3`}>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 text-orange-500">
                    <TbMap2 size={20} />
                </div>
                <div>
                    <h2 className="text-lg font-semibold tracking-tight text-gray-900">ที่อยู่ลูกค้า</h2>
                    <p className="text-xs text-gray-400">
                        {isModal ? 'บันทึกแล้วระบบจะผูกเข้ากับหมวดที่คุณเลือกจากหน้าเดิมทันที' : 'จัดการข้อมูลที่อยู่ของลูกค้า สามารถเพิ่มได้หลายรายการ'}
                    </p>
                </div>
            </div>

            <div className={`${isModal ? 'bg-transparent p-0' : 'bg-gradient-to-b from-orange-50/40 via-white to-white p-4 sm:p-5 lg:p-6'}`}>
                {pendingOrderKey ? (
                    <div className={`mb-4 rounded-2xl border border-orange-100 bg-orange-50/80 px-4 py-3 text-sm text-orange-700 ${isModal ? 'mx-auto max-w-5xl' : ''}`}>
                        กำลังเพิ่มที่อยู่เพื่อใช้งานกับรายการที่เลือกไว้ ระบบจะเสนอให้ผูกกับลำดับนี้หลังบันทึกโดยอัตโนมัติ
                    </div>
                ) : null}

                <div className={isModal ? 'mx-auto max-w-5xl' : 'grid grid-cols-1 gap-5 xl:grid-cols-[280px_minmax(0,1fr)]'}>
                    {/* ── LEFT: address list ── */}
                    {!isModal ? (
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
                                                    onClick={() => setSelectedId(addr.id)}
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
                    ) : null}

                    <div className="grid grid-cols-1 gap-5">
                        {/* ── single card: address detail + map ── */}
                        <div className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-sm ${isModal ? 'min-w-0' : ''}`}>
                            <div className="mb-5 border-b border-gray-100 pb-4">
                                <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">รายละเอียดที่อยู่</p>
                            </div>

                            {/* inner split: form top, map bottom */}
                            <div className="flex flex-col gap-6">
                                {/* form fields */}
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

                                    <div className="space-y-2 sm:col-span-2 xl:col-span-3">
                                        <label className="block text-sm font-semibold text-gray-700">ใช้ที่อยู่นี้เป็น</label>
                                        <div className="grid grid-cols-1 gap-2 lg:grid-cols-3">
                                            {orderOptions.map((option) => {
                                                const checked = selectedOrderKey === option.key;

                                                return (
                                                    <label
                                                        key={option.key}
                                                        className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 transition-colors ${checked
                                                            ? 'border-orange-300 bg-orange-50 text-orange-700'
                                                            : 'border-gray-200 bg-white text-gray-700 hover:border-orange-200 hover:bg-orange-50/40'
                                                            }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="customer-address-order"
                                                            value={option.key}
                                                            checked={checked}
                                                            onChange={() => handleSelectedOrderKeyChange(option.key)}
                                                            className="mt-1 h-4 w-4 accent-orange-500"
                                                        />
                                                        <span className="text-sm font-medium">{option.label}</span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <CustomerProfileFormInput
                                        label="บ้านเลขที่"
                                        value={current.houseNo}
                                        onChange={(v) => setField('houseNo', String(v))}
                                        placeholder="เช่น 123/45"
                                    />
                                    <CustomerProfileFormInput
                                        label="ซอย"
                                        value={current.soi}
                                        onChange={(v) => setField('soi', String(v))}
                                        placeholder="ระบุซอย"
                                    />
                                    <CustomerProfileFormInput
                                        label="ถนน"
                                        value={current.road}
                                        onChange={(v) => setField('road', String(v))}
                                        placeholder="ระบุถนน"
                                    />
                                    <CustomerProfileFormInput
                                        label="หมู่บ้าน / หมู่ที่"
                                        value={current.village}
                                        onChange={(v) => setField('village', String(v))}
                                        placeholder="ระบุหมู่บ้าน"
                                    />

                                    {/* ตำบล — กรองตามอำเภอที่เลือก */}
                                    <div className="sm:col-span-2 xl:col-span-3">
                                        <CustomerProfileLookupField
                                            label="ตำบล"
                                            placeholder="ค้นหาชื่อตำบล"
                                            value={current.tambonName}
                                            displayValue={current.tambonName}
                                            valueKey="tambonName"
                                            labelKey="tambonName"
                                            onChange={(value) => setField('tambonName', value)}
                                            onSelect={handleTambonSelect}
                                            columns={TAMBON_COLUMNS}
                                            data={tambonLookupData}
                                            title="ค้นหาตำบล"
                                        />
                                    </div>

                                    {/* อำเภอ — กรองตามตำบล (forward) หรือจังหวัด (reverse) */}
                                    <div className="sm:col-span-2 xl:col-span-3">
                                        <CustomerProfileLookupField
                                            label="อำเภอ"
                                            placeholder="ค้นหาชื่ออำเภอ"
                                            value={current.amphurName}
                                            displayValue={current.amphurName}
                                            valueKey="amphurName"
                                            labelKey="amphurName"
                                            onChange={(value) => setField('amphurName', value)}
                                            onSelect={handleAmphurSelect}
                                            columns={AMPHUR_COLUMNS}
                                            data={amphurLookupData}
                                            title="ค้นหาอำเภอ"
                                        />
                                    </div>

                                    {/* จังหวัด — กรองตามอำเภอที่เลือก */}
                                    <div className="sm:col-span-2 xl:col-span-3">
                                        <CustomerProfileLookupField
                                            label="จังหวัด"
                                            placeholder="ค้นหาชื่อจังหวัด"
                                            value={current.provinceName}
                                            displayValue={current.provinceName}
                                            valueKey="provinceName"
                                            labelKey="provinceName"
                                            onChange={(value) => setField('provinceName', value)}
                                            onSelect={handleProvinceSelect}
                                            columns={PROVINCE_COLUMNS}
                                            data={provinceLookupData}
                                            title="ค้นหาจังหวัด"
                                        />
                                    </div>

                                    <CustomerProfileFormInput
                                        label="รหัสไปรษณีย์"
                                        value={current.zipCode}
                                        onChange={(v) => setField('zipCode', String(v))}
                                        placeholder="XXXXX"
                                        type="text"
                                    />
                                    <CustomerProfileFormInput
                                        label="โทรศัพท์"
                                        value={current.phone}
                                        onChange={(v) => setField('phone', String(v))}
                                        placeholder="0X-XXX-XXXX"
                                        type="text"
                                    />


                                    {/* หมายเหตุ */}
                                    <div className="sm:col-span-2 xl:col-span-3">
                                        <CustomerProfileFormInput
                                            label="หมายเหตุ"
                                            value={current.remarks}
                                            onChange={(v) => setField('remarks', String(v))}
                                            placeholder="รายละเอียดเพิ่มเติมเกี่ยวกับสถานที่..."
                                            type="textarea"
                                            rows={4}
                                        />
                                    </div>

                                </div>


                                {canShowMap ? (
                                    <div className="flex flex-col gap-4">


                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-semibold text-gray-800">ตำแหน่งบนแผนที่</p>
                                                <p className="text-xs text-gray-400">ระบุตำแหน่งลูกค้าบนแผนที่</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => { setField('lat', null); setField('lng', null); }}
                                                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-600 active:scale-95"
                                            >
                                                ล้างตำแหน่ง
                                            </button>
                                        </div>

                                        {/* ── เส้นคั่น ── */}
                                        <div className="border-t border-gray-100" />
                                        {/* ── Latitude / Longitude inputs ── */}
                                        <div className="grid grid-cols-2 gap-4">
                                            <FormInput
                                                label="Latitude"
                                                type="number"
                                                required
                                                placeholder="0.000000"
                                                value={latText}
                                                onChange={(v: string | number) => {
                                                    setLatText(String(v));
                                                    const n = parseFloat(String(v));
                                                    if (!isNaN(n)) setField('lat', n);
                                                }}
                                            />
                                            <FormInput
                                                label="Longitude"
                                                type="number"
                                                required
                                                placeholder="0.000000"
                                                value={lngText}
                                                onChange={(v: string | number) => {
                                                    setLngText(String(v));
                                                    const n = parseFloat(String(v));
                                                    if (!isNaN(n)) setField('lng', n);
                                                }}
                                            />
                                        </div>


                                        {/* ── filter: จังหวัด / อำเภอ / ตำบล ── */}
                                        <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end">
                                            <div className="space-y-1">
                                                <label className="block text-[11px] font-semibold text-gray-500">จังหวัด</label>
                                                <select
                                                    value={mapFilterProvince}
                                                    onChange={(e) => { setMapFilterProvince(e.target.value); setMapFilterAmphur(''); setMapFilterTambon(''); }}
                                                    className="w-full rounded-xl border border-gray-200 bg-white px-2.5 py-2 text-sm text-gray-700 focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-200"
                                                >
                                                    <option value="">-- จังหวัด --</option>
                                                    {allProvinces.map(p => <option key={p} value={p}>{p}</option>)}
                                                </select>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="block text-[11px] font-semibold text-gray-500">อำเภอ</label>
                                                <select
                                                    value={mapFilterAmphur}
                                                    onChange={(e) => { setMapFilterAmphur(e.target.value); setMapFilterTambon(''); }}
                                                    disabled={!mapFilterProvince}
                                                    className="w-full rounded-xl border border-gray-200 bg-white px-2.5 py-2 text-sm text-gray-700 focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-200 disabled:opacity-50"
                                                >
                                                    <option value="">-- อำเภอ --</option>
                                                    {amphurOptions.map(a => <option key={a} value={a}>{a}</option>)}
                                                </select>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="block text-[11px] font-semibold text-gray-500">ตำบล</label>
                                                <select
                                                    value={mapFilterTambon}
                                                    onChange={(e) => setMapFilterTambon(e.target.value)}
                                                    disabled={!mapFilterAmphur}
                                                    className="w-full rounded-xl border border-gray-200 bg-white px-2.5 py-2 text-sm text-gray-700 focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-200 disabled:opacity-50"
                                                >
                                                    <option value="">-- ตำบล --</option>
                                                    {tambonOptions.map(t => <option key={t} value={t}>{t}</option>)}
                                                </select>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleMapSearch}
                                                disabled={!mapFilterProvince || isSearching}
                                                className="flex items-center gap-1.5 rounded-xl bg-orange-500 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-40"
                                            >
                                                <TbSearch size={15} />
                                                {isSearching ? '...' : 'ค้นหา'}
                                            </button>
                                        </div>

                                        {/* ── map ── */}
                                        <div className="overflow-hidden rounded-2xl border border-gray-200" style={{ height: 640 }}>
                                            <CustomerMapPicker
                                                lat={current.lat}
                                                lng={current.lng}
                                                onChange={handleMapPin}
                                                onReady={(fn) => { flyToRef.current = fn; }}
                                            />
                                        </div>

                                        {/* ── hint ── */}
                                        <p className="text-xs text-gray-400">คลิกบนแผนที่เพื่อปักหมุด หรือลาก marker เพื่อปรับตำแหน่ง</p>
                                    </div>
                                ) : null}
                            </div>{/* end inner split */}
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
                </div>

            </div>

        </div>
    );
};

export default CustomerAddressTab;

import { TbDeviceFloppy, TbEraser, TbFocusCentered, TbMap2, TbPhoto, TbPlus } from 'react-icons/tb';
import CustomerProfileFormInput from './CustomerProfileFormInput';
import CustomerProfileLookupField from './CustomerProfileLookupField';
import { useCustomerAddressForm } from '../hooks/useCustomerAddressForm';
import { numCls } from './uiClasses';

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
        fileRef,
        handleAdd,
        handleAmphurSelect,
        handleDelete,
        handleImageUpload,
        handleProvinceSelect,
        handleSave,
        handleTambonSelect,
        hasDraftContent,
        hasUnsavedChanges,
        idx,
        isCreatingNew,
        pendingOrderKey,
        provinceLookupData,
        selectedId,
        setField,
        setSelectedId,
        tambonLookupData,
        amphurLookupData,
        zoomOpen,
        setZoomOpen,
    } = addressForm;

    const isModal = variant === 'modal';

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

                    <div className={`grid grid-cols-1 gap-5 ${isModal ? 'xl:grid-cols-[minmax(0,1fr)_360px] items-start' : '2xl:grid-cols-[minmax(0,1fr)_320px]'}`}>
                        {/* ── CENTER: address detail ── */}
                        <div className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-sm ${isModal ? 'min-w-0' : ''}`}>
                            <div className="mb-5 flex flex-col gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">รายละเอียดที่อยู่</p>
                                    <h3 className="mt-1 text-lg font-semibold text-gray-900">Address Detail Form</h3>
                                </div>
                                {/* <div className="flex flex-wrap items-center gap-2">
                                    <div className="rounded-xl border border-orange-100 bg-orange-50 px-3 py-2 text-xs text-orange-700">
                                        {isCreatingNew ? 'รายการใหม่ยังไม่ถูกบันทึก' : `กำลังแก้ไขรายการที่ ${idx + 1}`}
                                    </div>
                                    {isModal ? (
                                        <button
                                            type="button"
                                            onClick={closeCreateModal}
                                            className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
                                        >
                                            ปิดหน้าต่าง
                                        </button>
                                    ) : null}
                                </div> */}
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
                        <div className={`flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm ${isModal ? 'xl:sticky xl:top-5 xl:self-start' : '2xl:sticky 2xl:top-5 2xl:self-start'}`}>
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
                                        <TbPhoto size={13} /> เพิ่ม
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

import { SectionTitle } from "@/components";
import { useEffect, useMemo, useState } from "react";
import {
  TbEraser,
  TbMap2,
  TbPlus,
  TbSearch,
  TbChevronRight,
} from "react-icons/tb";
import CustomerProfileLookupField from "./CustomerProfileLookupField";
import CustomerMapPicker from "./CustomerMapPicker";
import FormInput from "../../../shared/components/FormInput";
import { useCustomerGeocoding, useCustomerAddressForm } from "@/regionAPI/ctm/ctm_customers";

type CustomerAddressTabProps = {
  addressForm: ReturnType<typeof useCustomerAddressForm>;
  variant?: "page" | "modal";
  onNext?: () => void;
};

const TAMBON_COLUMNS = [
  { key: "tambonCode", label: "รหัสตำบล", width: "130px" },
  { key: "tambonName", label: "ชื่อตำบล" },
];

const AMPHUR_COLUMNS = [
  { key: "amphurCode", label: "รหัสอำเภอ", width: "130px" },
  { key: "amphurName", label: "ชื่ออำเภอ" },
];

const PROVINCE_COLUMNS = [
  { key: "provinceCode", label: "รหัสจังหวัด", width: "130px" },
  { key: "provinceName", label: "ชื่อจังหวัด" },
];

const CustomerAddressTab = ({
  addressForm,
  variant = "page",
  onNext,
}: CustomerAddressTabProps) => {
  const {
    addresses,
    current,
    handleAdd,
    handleSelectedOrderKeyChange,
    handleAmphurSelect,
    handleDelete,
    handleMapPin,
    handleProvinceSelect,
    handleTambonSelect,
    hasDraftContent,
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
    thaiAddressData,
  } = addressForm;

  const isModal = variant === "modal";

  // "Current Address" (ที่อยู่ปัจจุบัน) key drives whether the map is shown.
  const currentAddressKey = useMemo(
    () =>
      orderOptions.find((item) => String(item.key).toLowerCase() === "current")
        ?.key ?? null,
    [orderOptions],
  );
  const canShowMap = currentAddressKey
    ? selectedOrderKey === currentAddressKey
    : false;

  const {
    flyToRef,
    mapFilterProvince,
    setMapFilterProvince,
    mapFilterAmphur,
    setMapFilterAmphur,
    mapFilterTambon,
    setMapFilterTambon,
    isSearching,
    allProvinces,
    amphurOptions,
    tambonOptions,
    handleMapSearch,
    handleAreaSelectAndPin,
  } = useCustomerGeocoding({
    current,
    thaiAddressData,
    handleMapPin,
    handleTambonSelect,
    handleAmphurSelect,
    handleProvinceSelect,
    enabled: canShowMap,
  });

  // ── editable lat/lng text ──
  const [latText, setLatText] = useState("");
  const [lngText, setLngText] = useState("");

  useEffect(() => {
    setLatText(current.lat !== null ? String(current.lat) : "");
    setLngText(current.lng !== null ? String(current.lng) : "");
  }, [current.lat, current.lng]);

  return (
    <div
      className={`rounded-2xl ${isModal ? "" : "border border-gray-200 shadow-sm overflow-hidden bg-white"}`}
    >
      {/* header bar */}
      <div
        className={`${isModal ? "mb-5 rounded-2xl border border-primary-100 bg-gradient-to-r from-primary-50 via-white to-primary-50/30 px-5 py-4" : "border-b border-primary-100 bg-white px-6 py-4"} flex items-center gap-3`}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary-100 bg-primary-50 text-primary-500">
          <TbMap2 size={20} />
        </div>
        <div>
          <SectionTitle className="text-lg font-semibold tracking-tight text-gray-900">
            ที่อยู่ลูกค้า
          </SectionTitle>
          <p className="text-xs text-gray-400">
            {isModal
              ? "บันทึกแล้วระบบจะผูกเข้ากับหมวดที่คุณเลือกจากหน้าเดิมทันที"
              : "จัดการข้อมูลที่อยู่ของลูกค้า สามารถเพิ่มได้หลายรายการ"}
          </p>
        </div>
      </div>

      <div
        className={`${isModal ? "bg-transparent p-0" : "bg-gradient-to-b from-primary-50/40 via-white to-white p-4 sm:p-5 lg:p-6"}`}
      >
        {pendingOrderKey ? (
          <div
            className={`mb-4 rounded-2xl border border-primary-100 bg-primary-50/80 px-4 py-3 text-sm text-primary-700 ${isModal ? "mx-auto max-w-5xl" : ""}`}
          >
            กำลังเพิ่มที่อยู่เพื่อใช้งานกับรายการที่เลือกไว้
            ระบบจะเสนอให้ผูกกับลำดับนี้หลังบันทึกโดยอัตโนมัติ
          </div>
        ) : null}

        <div
          className={
            isModal
              ? "mx-auto max-w-5xl"
              : "grid grid-cols-1 gap-5 xl:grid-cols-[280px_minmax(0,1fr)]"
          }
        >
          {/* ── LEFT: address list ── */}
          {!isModal ? (
            <div className="space-y-4 xl:sticky xl:top-5 xl:self-start">
              <div className="rounded-2xl border border-primary-100 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-600">
                      รายการที่อยู่
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      ทั้งหมด {addresses.length} รายการ
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={handleAdd}
                      title="เพิ่มที่อยู่"
                      className="p-1.5 rounded-lg bg-primary-50 text-primary-500 hover:bg-primary-100 transition-colors"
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
                      <tr className="bg-primary-50 text-[11px] font-bold uppercase tracking-wide text-primary-700">
                        <th className="w-12 px-3 py-2 text-center">ลำดับ</th>
                        <th className="px-3 py-2 text-left">บ้านเลขที่</th>
                      </tr>
                    </thead>
                    <tbody>
                      {addresses.map((addr, i) => (
                        <tr
                          key={addr.id}
                          onClick={() => setSelectedId(addr.id)}
                          className={`cursor-pointer border-t border-gray-100 transition-colors ${
                            addr.id === selectedId
                              ? "bg-primary-50 font-semibold text-primary-700"
                              : "bg-white text-gray-700 hover:bg-gray-50"
                          }`}
                        >
                          <td className="px-3 py-3 text-center text-xs text-gray-500">
                            {i + 1}
                          </td>
                          <td className="max-w-[180px] px-3 py-3 truncate">
                            {addr.houseNo || (
                              <span className="italic text-gray-300">
                                ยังไม่ระบุ
                              </span>
                            )}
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
            <div
              className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-sm ${isModal ? "min-w-0" : ""}`}
            >
              <div className="mb-5 border-b border-gray-100 pb-4">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-600">
                  รายละเอียดที่อยู่
                </p>
              </div>

              <div className="flex flex-col gap-6">
                {/* form fields */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 content-start">
                  <div>
                    <FormInput
                      label="ลำดับที่อยู่"
                      value={String(
                        isCreatingNew ? addresses.length + 1 : idx + 1,
                      )}
                      onChange={(v) => setField("id", Number(v))}
                      readOnly
                    />
                  </div>

                  <div className="space-y-2 sm:col-span-2 xl:col-span-3">
                    <label className="block text-sm font-medium text-gray-700">
                      ใช้ที่อยู่นี้เป็น
                    </label>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {orderOptions.map((option) => {
                        const checked = selectedOrderKey === option.key;
                        return (
                          <label
                            key={option.key}
                            className={`group flex cursor-pointer items-center justify-between rounded-xl border p-4 shadow-sm transition-all duration-200 select-none ${
                              checked
                                ? "border-primary-500 bg-primary-50 text-primary-900 ring-2 ring-primary-500/20"
                                : "border-gray-200 bg-white text-gray-700 hover:border-primary-200 hover:bg-primary-50/30 active:scale-[0.99]"
                            }`}
                          >
                            <div className="flex flex-col gap-0.5">
                              <span className="text-sm font-semibold">
                                {option.label}
                              </span>
                            </div>
                            <div className="relative flex items-center justify-center">
                              <input
                                type="radio"
                                name="customer-address-order"
                                value={option.key}
                                checked={checked}
                                onChange={() =>
                                  handleSelectedOrderKeyChange(option.key)
                                }
                                className="sr-only"
                              />
                              <div
                                className={`h-5 w-5 rounded-full border-2 transition-all duration-200 flex items-center justify-center ${
                                  checked
                                    ? "border-primary-500 bg-primary-500"
                                    : "border-gray-300 bg-white group-hover:border-gray-400"
                                }`}
                              >
                                {checked && (
                                  <div className="h-2 w-2 rounded-full bg-white animate-fade-in" />
                                )}
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <FormInput
                    label="บ้านเลขที่"
                    value={current.houseNo}
                    onChange={(v) => setField("houseNo", String(v))}
                    placeholder="เช่น 123/45"
                  />
                  <FormInput
                    label="หมู่บ้าน / หมู่ที่"
                    value={current.village}
                    onChange={(v) => setField("village", String(v))}
                    placeholder="ระบุหมู่บ้าน"
                  />
                  <FormInput
                    label="ซอย"
                    value={current.soi}
                    onChange={(v) => setField("soi", String(v))}
                    placeholder="ระบุซอย"
                  />
                  <FormInput
                    label="ถนน"
                    value={current.road}
                    onChange={(v) => setField("road", String(v))}
                    placeholder="ระบุถนน"
                  />

                  <div className="sm:col-span-2 xl:col-span-3">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div>
                        <CustomerProfileLookupField
                          label="ตำบล"
                          placeholder="ค้นหาชื่อตำบล"
                          value={current.tambonName}
                          displayValue={current.tambonName}
                          valueKey="tambonName"
                          labelKey="tambonName"
                          onChange={(value) => setField("tambonName", value)}
                          onSelect={(item) => handleAreaSelectAndPin("tambon", item)}
                          columns={TAMBON_COLUMNS}
                          data={tambonLookupData}
                          title="ค้นหาตำบล"
                        />
                      </div>
                      <div>
                        <CustomerProfileLookupField
                          label="อำเภอ"
                          placeholder="ค้นหาชื่ออำเภอ"
                          value={current.amphurName}
                          displayValue={current.amphurName}
                          valueKey="amphurName"
                          labelKey="amphurName"
                          onChange={(value) => setField("amphurName", value)}
                          onSelect={(item) => handleAreaSelectAndPin("amphur", item)}
                          columns={AMPHUR_COLUMNS}
                          data={amphurLookupData}
                          title="ค้นหาอำเภอ"
                        />
                      </div>
                      <div>
                        <CustomerProfileLookupField
                          label="จังหวัด"
                          placeholder="ค้นหาชื่อจังหวัด"
                          value={current.provinceName}
                          displayValue={current.provinceName}
                          valueKey="provinceName"
                          labelKey="provinceName"
                          onChange={(value) => setField("provinceName", value)}
                          onSelect={(item) => handleAreaSelectAndPin("province", item)}
                          columns={PROVINCE_COLUMNS}
                          data={provinceLookupData}
                          title="ค้นหาจังหวัด"
                        />
                      </div>
                    </div>
                  </div>

                  <FormInput
                    label="รหัสไปรษณีย์"
                    value={current.zipCode}
                    onChange={(v) => setField("zipCode", String(v))}
                    placeholder="XXXXX"
                    type="text"
                  />
                  <FormInput
                    label="โทรศัพท์"
                    value={current.phone}
                    onChange={(v) => setField("phone", String(v))}
                    placeholder="0X-XXX-XXXX"
                    type="tel"
                    allowDigitsOnly
                    maxLength={10}
                  />
                  <FormInput
                    label="โทรศัพท์ 2"
                    value={current.phone2}
                    onChange={(v) => setField("phone2", String(v))}
                    placeholder="0X-XXX-XXXX"
                    type="tel"
                    allowDigitsOnly
                    maxLength={10}
                  />

                  <div className="sm:col-span-2 xl:col-span-3 w-[400px]">
                    <FormInput
                      label="หมายเหตุ"
                      value={current.remarks}
                      onChange={(v) => setField("remarks", String(v))}
                      placeholder="รายละเอียดเพิ่มเติมเกี่ยวกับสถานที่..."
                    />
                  </div>
                </div>

                {canShowMap ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          ตำแหน่งบนแผนที่
                        </p>
                        <p className="text-xs text-gray-400">
                          ระบุตำแหน่งลูกค้าบนแผนที่
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setField("lat", null);
                          setField("lng", null);
                        }}
                        className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-600 active:scale-95"
                      >
                        ล้างตำแหน่ง
                      </button>
                    </div>

                    <div className="border-t border-gray-100" />

                    {/* ── GPS Latitude / Longitude inputs ── */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormInput
                        label="GPS Latitude"
                        type="number"
                        placeholder="0.000000"
                        value={latText}
                        onChange={(v: string | number) => {
                          setLatText(String(v));
                          const n = parseFloat(String(v));
                          if (!isNaN(n)) setField("lat", n);
                        }}
                      />
                      <FormInput
                        label="GPS Longitude"
                        type="number"
                        placeholder="0.000000"
                        value={lngText}
                        onChange={(v: string | number) => {
                          setLngText(String(v));
                          const n = parseFloat(String(v));
                          if (!isNaN(n)) setField("lng", n);
                        }}
                      />
                    </div>

                    {/* ── filter: จังหวัด / อำเภอ / ตำบล ── */}
                    <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end">
                      <FormInput
                        label="จังหวัด"
                        type="select"
                        value={mapFilterProvince}
                        onChange={(value) => {
                          setMapFilterProvince(String(value));
                          setMapFilterAmphur("");
                          setMapFilterTambon("");
                        }}
                        options={[
                          { value: "", label: "-- จังหวัด --" },
                          ...allProvinces.map((province) => ({
                            value: province,
                            label: province,
                          })),
                        ]}
                      />
                      <FormInput
                        label="อำเภอ"
                        type="select"
                        value={mapFilterAmphur}
                        onChange={(value) => {
                          setMapFilterAmphur(String(value));
                          setMapFilterTambon("");
                        }}
                        disabled={!mapFilterProvince}
                        options={[
                          { value: "", label: "-- อำเภอ --" },
                          ...amphurOptions.map((amphur) => ({
                            value: amphur,
                            label: amphur,
                          })),
                        ]}
                      />
                      <FormInput
                        label="ตำบล"
                        type="select"
                        value={mapFilterTambon}
                        onChange={(value) => setMapFilterTambon(String(value))}
                        disabled={!mapFilterAmphur}
                        options={[
                          { value: "", label: "-- ตำบล --" },
                          ...tambonOptions.map((tambon) => ({
                            value: tambon,
                            label: tambon,
                          })),
                        ]}
                      />
                      <button
                        type="button"
                        onClick={handleMapSearch}
                        disabled={!mapFilterProvince || isSearching}
                        className="flex items-center gap-1.5 rounded-xl bg-primary-500 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-600 disabled:opacity-40"
                      >
                        <TbSearch size={15} />
                        {isSearching ? "..." : "ค้นหา"}
                      </button>
                    </div>

                    {/* ── map ── */}
                    <div
                      className="overflow-hidden rounded-2xl border border-gray-200"
                      style={{ height: 640 }}
                    >
                      <CustomerMapPicker
                        lat={current.lat}
                        lng={current.lng}
                        onChange={handleMapPin}
                        onReady={(fn) => {
                          flyToRef.current = fn;
                        }}
                      />
                    </div>

                    <p className="text-xs text-gray-400">
                      คลิกบนแผนที่เพื่อปักหมุด หรือลาก marker เพื่อปรับตำแหน่ง
                    </p>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Next button - only in page mode */}
            {!isModal && onNext ? (
              <div className="mt-6 flex items-center justify-end border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={onNext}
                  title="ไปยังขั้นตอนถัดไป"
                  className="px-8 py-2.5 bg-primary-500 hover:bg-primary-600 text-primary-text rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-primary-200/50"
                >
                  <span>ถัดไป</span>
                  <TbChevronRight size={18} />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerAddressTab;

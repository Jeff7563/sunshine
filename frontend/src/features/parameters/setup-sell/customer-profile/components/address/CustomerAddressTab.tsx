import { SectionTitle } from "@/components";
import { useEffect, useMemo, useState } from "react";
import {
  TbMap2,
  TbChevronRight,
} from "react-icons/tb";
<<<<<<< HEAD:frontend/src/features/parameters/setup-sell/customer-profile/components/CustomerAddressTab.tsx
import CustomerProfileLookupField from "./CustomerProfileLookupField";
import CustomerMapPicker from "./CustomerMapPicker";
import FormInput from "../../../shared/components/FormInput";
import { useCustomerGeocoding, useCustomerAddressForm } from "@/regionAPI/ctm/ctm_customers";
=======
import CustomerProfileLookupField from "../fields/CustomerProfileLookupField";
import FormInput from "../../../../shared/components/FormInput";
import { useCustomerAddressForm } from "../../hooks/useCustomerAddressForm";
import CustomerAddressListPanel from "./CustomerAddressListPanel";
import CustomerAddressMapSection from "./CustomerAddressMapSection";

const GOOGLE_MAPS_API_KEY = String(
  (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY ?? "",
).trim();

type AddressQueryOverrides = {
  tambonName?: string;
  amphurName?: string;
  provinceName?: string;
  zipCode?: string;
};

const normalizeZipForQuery = (zip?: string): string => {
  const text = String(zip ?? "").trim();
  return /^\d{5}$/.test(text) ? text : "";
};

const normalizePlaceText = (value?: string): string => {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/^(จังหวัด|จ\.|อำเภอ|อ\.|ตำบล|ต\.|เขต|แขวง)/, "");
};

const isPlaceMatch = (actual?: string, expected?: string): boolean => {
  const a = normalizePlaceText(actual);
  const e = normalizePlaceText(expected);
  if (!a || !e) return false;
  return a === e || a.includes(e) || e.includes(a);
};

type ExpectedArea = {
  tambonName: string;
  amphurName: string;
  provinceName: string;
  zipCode: string;
  houseNo: string;
};

type GoogleAddressComponent = {
  long_name?: string;
  short_name?: string;
  types?: string[];
};

type GoogleGeocodeResult = {
  geometry?: {
    location?: { lat?: number; lng?: number };
    location_type?: string;
  };
  address_components?: GoogleAddressComponent[];
  partial_match?: boolean;
};

const getComponentValue = (
  components: GoogleAddressComponent[] = [],
  type: string,
): string => {
  const hit = components.find((item) => item.types?.includes(type));
  return String(hit?.long_name ?? hit?.short_name ?? "");
};

const scoreGoogleResult = (
  result: GoogleGeocodeResult,
  expected: ExpectedArea,
): number => {
  const components = result.address_components ?? [];
  const province = getComponentValue(components, "administrative_area_level_1");
  const amphur = getComponentValue(components, "administrative_area_level_2");
  const tambon =
    getComponentValue(components, "administrative_area_level_3") ||
    getComponentValue(components, "sublocality") ||
    getComponentValue(components, "sublocality_level_1");
  const postalCode = getComponentValue(components, "postal_code");
  const streetNumber = getComponentValue(components, "street_number");
  const locationType = String(
    result.geometry?.location_type ?? "",
  ).toUpperCase();

  let score = 0;

  if (!expected.provinceName || isPlaceMatch(province, expected.provinceName))
    score += 6;
  else score -= 6;

  if (!expected.amphurName || isPlaceMatch(amphur, expected.amphurName))
    score += 5;
  else score -= 5;

  if (!expected.tambonName || isPlaceMatch(tambon, expected.tambonName))
    score += 4;
  else score -= 4;

  if (!expected.zipCode || postalCode === expected.zipCode) score += 3;
  else score -= 2;

  if (expected.houseNo) {
    if (streetNumber && streetNumber.includes(expected.houseNo)) score += 4;
    else if (streetNumber) score -= 2;
  }

  if (locationType === "ROOFTOP") score += 3;
  else if (locationType === "RANGE_INTERPOLATED") score += 2;
  else if (locationType === "GEOMETRIC_CENTER") score -= 1;
  else if (locationType === "APPROXIMATE") score -= 3;

  if (result.partial_match) score -= 2;

  return score;
};

const scoreNominatimResult = (
  item: { display_name?: string },
  expected: ExpectedArea,
): number => {
  const display = String(item.display_name ?? "").toLowerCase();
  let score = 0;

  if (
    !expected.provinceName ||
    display.includes(normalizePlaceText(expected.provinceName))
  )
    score += 4;
  else score -= 4;

  if (
    !expected.amphurName ||
    display.includes(normalizePlaceText(expected.amphurName))
  )
    score += 3;
  else score -= 3;

  if (
    !expected.tambonName ||
    display.includes(normalizePlaceText(expected.tambonName))
  )
    score += 3;
  else score -= 3;

  if (!expected.zipCode || display.includes(expected.zipCode)) score += 2;

  if (expected.houseNo && display.includes(expected.houseNo)) score += 2;

  return score;
};
>>>>>>> Topper:frontend/src/features/parameters/setup-sell/customer-profile/components/address/CustomerAddressTab.tsx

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
            <CustomerAddressListPanel
              addresses={addresses}
              selectedId={selectedId}
              hasDraftContent={hasDraftContent}
              onSelect={setSelectedId}
              onAdd={handleAdd}
              onDelete={handleDelete}
            />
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
<<<<<<< HEAD:frontend/src/features/parameters/setup-sell/customer-profile/components/CustomerAddressTab.tsx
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
=======
                  <CustomerAddressMapSection
                    lat={current.lat}
                    lng={current.lng}
                    latText={latText}
                    lngText={lngText}
                    setLatText={setLatText}
                    setLngText={setLngText}
                    setLat={(value) => setField("lat", value)}
                    setLng={(value) => setField("lng", value)}
                    onClearLocation={() => {
                      setField("lat", null);
                      setField("lng", null);
                    }}
                    onPinChange={handleMapPin}
                    onMapReady={(fn) => {
                      flyToRef.current = fn;
                    }}
                    mapFilterProvince={mapFilterProvince}
                    mapFilterAmphur={mapFilterAmphur}
                    mapFilterTambon={mapFilterTambon}
                    setMapFilterProvince={setMapFilterProvince}
                    setMapFilterAmphur={setMapFilterAmphur}
                    setMapFilterTambon={setMapFilterTambon}
                    allProvinces={allProvinces}
                    amphurOptions={amphurOptions}
                    tambonOptions={tambonOptions}
                    isSearching={isSearching}
                    onSearch={handleMapSearch}
                  />
>>>>>>> Topper:frontend/src/features/parameters/setup-sell/customer-profile/components/address/CustomerAddressTab.tsx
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

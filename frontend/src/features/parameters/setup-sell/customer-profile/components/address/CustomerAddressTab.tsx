import { SectionTitle } from "@/components";
import { useEffect, useMemo, useRef, useState } from "react";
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
import { useCustomerAddressForm } from "../hooks/useCustomerAddressForm";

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

/* ─── component ─── */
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

  // Find the key for "Current Address" (ที่อยู่ปัจจุบัน) dynamically from orderOptions
  // This key controls when the map component should be displayed
  const currentAddressKey = useMemo(
    () =>
      orderOptions.find((item) => String(item.key).toLowerCase() === "current")
        ?.key ?? null,
    [orderOptions],
  );
  const canShowMap = currentAddressKey
    ? selectedOrderKey === currentAddressKey
    : false;

  // ── map filter state ──
  const flyToRef = useRef<
    ((lat: number, lng: number, zoom?: number) => void) | null
  >(null);
  const [mapFilterProvince, setMapFilterProvince] = useState("");
  const [mapFilterAmphur, setMapFilterAmphur] = useState("");
  const [mapFilterTambon, setMapFilterTambon] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  // ── editable lat/lng text ──
  const [latText, setLatText] = useState("");
  const [lngText, setLngText] = useState("");

  const buildAddressQuery = (overrides?: AddressQueryOverrides) => {
    const tambonName =
      overrides?.tambonName ?? (mapFilterTambon || current.tambonName);
    const amphurName =
      overrides?.amphurName ?? (mapFilterAmphur || current.amphurName);
    const provinceName =
      overrides?.provinceName ?? (mapFilterProvince || current.provinceName);
    const zipCode = normalizeZipForQuery(overrides?.zipCode ?? current.zipCode);

    const detailParts = [
      current.houseNo,
      current.soi,
      current.road,
      current.village,
    ].filter(Boolean);

    const areaParts = [
      tambonName,
      amphurName,
      provinceName,
      zipCode,
      "ประเทศไทย",
    ].filter(Boolean);

    return [...detailParts, ...areaParts].join(" ").trim();
  };

  const buildAreaOnlyQuery = (overrides?: AddressQueryOverrides) => {
    const tambonName =
      overrides?.tambonName ?? (mapFilterTambon || current.tambonName);
    const amphurName =
      overrides?.amphurName ?? (mapFilterAmphur || current.amphurName);
    const provinceName =
      overrides?.provinceName ?? (mapFilterProvince || current.provinceName);
    const zipCode = normalizeZipForQuery(overrides?.zipCode ?? current.zipCode);

    return [tambonName, amphurName, provinceName, zipCode, "ประเทศไทย"]
      .filter(Boolean)
      .join(" ")
      .trim();
  };

  const geocodeAndPin = async (
    fullQuery: string,
    areaOnlyQuery: string,
    setLoading = true,
  ) => {
    if (!fullQuery && !areaOnlyQuery) return;

    if (setLoading) setIsSearching(true);
    try {
      const expected: ExpectedArea = {
        tambonName: mapFilterTambon || current.tambonName,
        amphurName: mapFilterAmphur || current.amphurName,
        provinceName: mapFilterProvince || current.provinceName,
        zipCode: normalizeZipForQuery(current.zipCode),
        houseNo: String(current.houseNo ?? "").trim(),
      };

      const googleQueries = [fullQuery, areaOnlyQuery].filter(Boolean);
      let pinned = false;

      if (GOOGLE_MAPS_API_KEY) {
        for (const query of googleQueries) {
          const endpoint = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(query)}&key=${GOOGLE_MAPS_API_KEY}&region=th&language=th`;
          const geocodeRes = await fetch(endpoint);
          const geocodeData = (await geocodeRes.json()) as {
            status?: string;
            results?: GoogleGeocodeResult[];
          };

          if (
            geocodeData.status === "OK" &&
            Array.isArray(geocodeData.results) &&
            geocodeData.results.length > 0
          ) {
            const ranked = geocodeData.results
              .map((item) => ({
                item,
                score: scoreGoogleResult(item, expected),
              }))
              .sort((a, b) => b.score - a.score);

            const best = ranked[0];
            const location = best?.item.geometry?.location;
            const threshold = expected.houseNo ? 11 : 8;

            if (
              best &&
              best.score >= threshold &&
              typeof location?.lat === "number" &&
              typeof location?.lng === "number"
            ) {
              flyToRef.current?.(location.lat, location.lng, 17);
              handleMapPin(location.lat, location.lng);
              pinned = true;
              break;
            }
          }
        }
      }

      if (!pinned) {
        const fallbackQueries = [fullQuery, areaOnlyQuery].filter(Boolean);
        for (const query of fallbackQueries) {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`,
            {
              headers: { "Accept-Language": "th" },
            },
          );
          const data = (await res.json()) as Array<{
            lat: string;
            lon: string;
            display_name?: string;
          }>;
          if (data[0]) {
            const ranked = data
              .map((item) => ({
                item,
                score: scoreNominatimResult(item, expected),
              }))
              .sort((a, b) => b.score - a.score);

            const best = ranked[0];
            const threshold = expected.houseNo ? 1 : 5;

            if (best && best.score >= threshold) {
              const nextLat = parseFloat(best.item.lat);
              const nextLng = parseFloat(best.item.lon);
              flyToRef.current?.(nextLat, nextLng, 16);
              handleMapPin(nextLat, nextLng);
              pinned = true;
              break;
            }
          }
        }
      }

      if (!pinned) {
        console.warn("Address geocoding returned no confident result");
      }
    } catch {
      /* silent */
    } finally {
      if (setLoading) setIsSearching(false);
    }
  };

  useEffect(() => {
    setLatText(current.lat !== null ? String(current.lat) : "");
    setLngText(current.lng !== null ? String(current.lng) : "");
  }, [current.lat, current.lng]);

  const allProvinces = useMemo(() => {
    const seen = new Set<string>();
    const result: string[] = [];
    for (const row of thaiAddressData) {
      if (!seen.has(row.provinceName)) {
        seen.add(row.provinceName);
        result.push(row.provinceName);
      }
    }
    return result.sort();
  }, [thaiAddressData]);

  const amphurOptions = useMemo(() => {
    if (!mapFilterProvince) return [];
    const seen = new Set<string>();
    const result: string[] = [];
    for (const row of thaiAddressData) {
      if (row.provinceName === mapFilterProvince && !seen.has(row.amphurName)) {
        seen.add(row.amphurName);
        result.push(row.amphurName);
      }
    }
    return result.sort();
  }, [mapFilterProvince, thaiAddressData]);

  const tambonOptions = useMemo(
    () =>
      !mapFilterAmphur
        ? []
        : [
            ...new Set(
              thaiAddressData
                .filter((r) => r.amphurName === mapFilterAmphur)
                .map((r) => r.tambonName),
            ),
          ].sort(),
    [mapFilterAmphur, thaiAddressData],
  );

  const handleMapSearch = async () => {
    await geocodeAndPin(buildAddressQuery(), buildAreaOnlyQuery(), true);
  };

  const handleTambonSelectAndPin = async (item: Record<string, unknown>) => {
    handleTambonSelect(item);

    const tambonName = String(item.tambonName ?? "");
    const amphurName = String(item.amphurName ?? "");
    const provinceName = String(item.provinceName ?? "");
    const zipCode = String(item.zipCode ?? current.zipCode ?? "");

    setMapFilterTambon(tambonName);
    setMapFilterAmphur(amphurName);
    setMapFilterProvince(provinceName);

    await geocodeAndPin(
      buildAddressQuery({ tambonName, amphurName, provinceName, zipCode }),
      buildAreaOnlyQuery({ tambonName, amphurName, provinceName, zipCode }),
      true,
    );
  };

  const handleAmphurSelectAndPin = async (item: Record<string, unknown>) => {
    handleAmphurSelect(item);

    const amphurName = String(item.amphurName ?? "");
    const provinceName = String(item.provinceName ?? "");
    const zipCode = String(item.zipCode ?? current.zipCode ?? "");

    setMapFilterTambon("");
    setMapFilterAmphur(amphurName);
    setMapFilterProvince(provinceName);

    await geocodeAndPin(
      buildAddressQuery({ amphurName, provinceName, zipCode }),
      buildAreaOnlyQuery({ amphurName, provinceName, zipCode }),
      true,
    );
  };

  const handleProvinceSelectAndPin = async (item: Record<string, unknown>) => {
    handleProvinceSelect(item);

    const provinceName = String(item.provinceName ?? "");
    const zipCode = String(item.zipCode ?? current.zipCode ?? "");

    setMapFilterTambon("");
    setMapFilterAmphur("");
    setMapFilterProvince(provinceName);

    await geocodeAndPin(
      buildAddressQuery({ provinceName, zipCode }),
      buildAreaOnlyQuery({ provinceName, zipCode }),
      true,
    );
  };

  useEffect(() => {
    if (!canShowMap) return;
    if (isSearching) return;
    if (current.lat !== null && current.lng !== null) return;

    const areaOnlyQuery = buildAreaOnlyQuery();
    if (!areaOnlyQuery) return;

    const timer = setTimeout(() => {
      void geocodeAndPin(buildAddressQuery(), areaOnlyQuery, false);
    }, 200);

    return () => clearTimeout(timer);
  }, [
    canShowMap,
    current.lat,
    current.lng,
    current.houseNo,
    current.soi,
    current.road,
    current.village,
    current.tambonName,
    current.amphurName,
    current.provinceName,
    current.zipCode,
    mapFilterTambon,
    mapFilterAmphur,
    mapFilterProvince,
    isSearching,
  ]);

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

              {/* inner split: form top, map bottom */}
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
                                className="sr-only" // ซ่อนหน้าตา Radio แบบเก่า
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
                          onSelect={handleTambonSelectAndPin}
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
                          onSelect={handleAmphurSelectAndPin}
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
                          onSelect={handleProvinceSelectAndPin}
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

                  {/* หมายเหตุ */}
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
                          if (!isNaN(n)) setField("lat", n);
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

                    {/* ── hint ── */}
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

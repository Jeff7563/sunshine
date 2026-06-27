import { TbSearch } from "react-icons/tb";
import FormInput from "../../../../shared/components/FormInput";
import CustomerMapPicker from "./CustomerMapPicker";

type FlyToFn = (lat: number, lng: number, zoom?: number) => void;

type CustomerAddressMapSectionProps = {
  lat: number | null;
  lng: number | null;

  latText: string;
  lngText: string;
  setLatText: (value: string) => void;
  setLngText: (value: string) => void;

  setLat: (value: number | null) => void;
  setLng: (value: number | null) => void;
  onClearLocation: () => void;
  onPinChange: (lat: number, lng: number) => void;
  onMapReady: (fn: FlyToFn) => void;

  mapFilterProvince: string;
  mapFilterAmphur: string;
  mapFilterTambon: string;
  setMapFilterProvince: (value: string) => void;
  setMapFilterAmphur: (value: string) => void;
  setMapFilterTambon: (value: string) => void;

  allProvinces: string[];
  amphurOptions: string[];
  tambonOptions: string[];

  isSearching: boolean;
  onSearch: () => void | Promise<void>;
};

const CustomerAddressMapSection = ({
  lat,
  lng,
  latText,
  lngText,
  setLatText,
  setLngText,
  setLat,
  setLng,
  onClearLocation,
  onPinChange,
  onMapReady,
  mapFilterProvince,
  mapFilterAmphur,
  mapFilterTambon,
  setMapFilterProvince,
  setMapFilterAmphur,
  setMapFilterTambon,
  allProvinces,
  amphurOptions,
  tambonOptions,
  isSearching,
  onSearch,
}: CustomerAddressMapSectionProps) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-800">ตำแหน่งบนแผนที่</p>
          <p className="text-xs text-gray-400">ระบุตำแหน่งลูกค้าบนแผนที่</p>
        </div>
        <button
          type="button"
          onClick={onClearLocation}
          className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-600 active:scale-95"
        >
          ล้างตำแหน่ง
        </button>
      </div>

      <div className="border-t border-gray-100" />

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
            if (!isNaN(n)) setLat(n);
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
            if (!isNaN(n)) setLng(n);
          }}
        />
      </div>

      <div className="grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-2">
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
          onClick={onSearch}
          disabled={!mapFilterProvince || isSearching}
          className="flex items-center gap-1.5 rounded-xl bg-primary-500 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-600 disabled:opacity-40"
        >
          <TbSearch size={15} />
          {isSearching ? "..." : "ค้นหา"}
        </button>
      </div>

      <div
        className="overflow-hidden rounded-2xl border border-gray-200"
        style={{ height: 640 }}
      >
        <CustomerMapPicker
          lat={lat}
          lng={lng}
          onChange={onPinChange}
          onReady={onMapReady}
        />
      </div>

      <p className="text-xs text-gray-400">
        คลิกบนแผนที่เพื่อปักหมุด หรือลาก marker เพื่อปรับตำแหน่ง
      </p>
    </div>
  );
};

export default CustomerAddressMapSection;

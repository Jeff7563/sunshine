import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CustomerAddress, ThaiTambon } from './useCustomerAddressForm';
import { normalizeAreaName } from './useCustomerAddressForm';

const GOOGLE_MAPS_API_KEY = String(
  (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY ?? '',
).trim();

type FlyTo = (lat: number, lng: number, zoom?: number) => void;

type AddressQueryOverrides = {
  tambonName?: string;
  amphurName?: string;
  provinceName?: string;
  zipCode?: string;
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
  geometry?: { location?: { lat?: number; lng?: number }; location_type?: string };
  address_components?: GoogleAddressComponent[];
  partial_match?: boolean;
};

// ── scoring helpers ──────────────────────────────────────────────────────────

const normalizeZipForQuery = (zip?: string): string => {
  const text = String(zip ?? '').trim();
  return /^\d{5}$/.test(text) ? text : '';
};

const isPlaceMatch = (actual?: string, expected?: string): boolean => {
  const a = normalizeAreaName(actual);
  const e = normalizeAreaName(expected);
  if (!a || !e) return false;
  return a === e || a.includes(e) || e.includes(a);
};

const getComponentValue = (components: GoogleAddressComponent[] = [], type: string): string => {
  const hit = components.find((item) => item.types?.includes(type));
  return String(hit?.long_name ?? hit?.short_name ?? '');
};

const scoreGoogleResult = (result: GoogleGeocodeResult, expected: ExpectedArea): number => {
  const components = result.address_components ?? [];
  const province = getComponentValue(components, 'administrative_area_level_1');
  const amphur = getComponentValue(components, 'administrative_area_level_2');
  const tambon =
    getComponentValue(components, 'administrative_area_level_3') ||
    getComponentValue(components, 'sublocality') ||
    getComponentValue(components, 'sublocality_level_1');
  const postalCode = getComponentValue(components, 'postal_code');
  const streetNumber = getComponentValue(components, 'street_number');
  const locationType = String(result.geometry?.location_type ?? '').toUpperCase();

  let score = 0;
  if (!expected.provinceName || isPlaceMatch(province, expected.provinceName)) score += 6; else score -= 6;
  if (!expected.amphurName || isPlaceMatch(amphur, expected.amphurName)) score += 5; else score -= 5;
  if (!expected.tambonName || isPlaceMatch(tambon, expected.tambonName)) score += 4; else score -= 4;
  if (!expected.zipCode || postalCode === expected.zipCode) score += 3; else score -= 2;
  if (expected.houseNo) {
    if (streetNumber && streetNumber.includes(expected.houseNo)) score += 4;
    else if (streetNumber) score -= 2;
  }
  if (locationType === 'ROOFTOP') score += 3;
  else if (locationType === 'RANGE_INTERPOLATED') score += 2;
  else if (locationType === 'GEOMETRIC_CENTER') score -= 1;
  else if (locationType === 'APPROXIMATE') score -= 3;
  if (result.partial_match) score -= 2;
  return score;
};

const scoreNominatimResult = (item: { display_name?: string }, expected: ExpectedArea): number => {
  const display = String(item.display_name ?? '').toLowerCase();
  let score = 0;
  if (!expected.provinceName || display.includes(normalizeAreaName(expected.provinceName))) score += 4; else score -= 4;
  if (!expected.amphurName || display.includes(normalizeAreaName(expected.amphurName))) score += 3; else score -= 3;
  if (!expected.tambonName || display.includes(normalizeAreaName(expected.tambonName))) score += 3; else score -= 3;
  if (!expected.zipCode || display.includes(expected.zipCode)) score += 2;
  if (expected.houseNo && display.includes(expected.houseNo)) score += 2;
  return score;
};

// ── hook ─────────────────────────────────────────────────────────────────────

type UseCustomerGeocodingArgs = {
  current: CustomerAddress;
  thaiAddressData: ThaiTambon[];
  handleMapPin: (lat: number, lng: number) => void;
  handleTambonSelect: (item: Record<string, unknown>) => void;
  handleAmphurSelect: (item: Record<string, unknown>) => void;
  handleProvinceSelect: (item: Record<string, unknown>) => void;
  /** When false, the auto-pin effect stays idle (e.g. map hidden). */
  enabled: boolean;
};

export const useCustomerGeocoding = ({
  current,
  thaiAddressData,
  handleMapPin,
  handleTambonSelect,
  handleAmphurSelect,
  handleProvinceSelect,
  enabled,
}: UseCustomerGeocodingArgs) => {
  const flyToRef = useRef<FlyTo | null>(null);
  const [mapFilterProvince, setMapFilterProvince] = useState('');
  const [mapFilterAmphur, setMapFilterAmphur] = useState('');
  const [mapFilterTambon, setMapFilterTambon] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const buildQuery = useCallback(
    (overrides: AddressQueryOverrides | undefined, includeDetail: boolean): string => {
      const tambonName = overrides?.tambonName ?? (mapFilterTambon || current.tambonName);
      const amphurName = overrides?.amphurName ?? (mapFilterAmphur || current.amphurName);
      const provinceName = overrides?.provinceName ?? (mapFilterProvince || current.provinceName);
      const zipCode = normalizeZipForQuery(overrides?.zipCode ?? current.zipCode);
      const detailParts = includeDetail
        ? [current.houseNo, current.soi, current.road, current.village].filter(Boolean)
        : [];
      const areaParts = [tambonName, amphurName, provinceName, zipCode, 'ประเทศไทย'].filter(Boolean);
      return [...detailParts, ...areaParts].join(' ').trim();
    },
    [current, mapFilterProvince, mapFilterAmphur, mapFilterTambon],
  );

  const buildAddressQuery = useCallback(
    (o?: AddressQueryOverrides) => buildQuery(o, true),
    [buildQuery],
  );
  const buildAreaOnlyQuery = useCallback(
    (o?: AddressQueryOverrides) => buildQuery(o, false),
    [buildQuery],
  );

  const geocodeAndPin = useCallback(
    async (fullQuery: string, areaOnlyQuery: string, setLoading = true) => {
      if (!fullQuery && !areaOnlyQuery) return;
      if (setLoading) setIsSearching(true);
      try {
        const expected: ExpectedArea = {
          tambonName: mapFilterTambon || current.tambonName,
          amphurName: mapFilterAmphur || current.amphurName,
          provinceName: mapFilterProvince || current.provinceName,
          zipCode: normalizeZipForQuery(current.zipCode),
          houseNo: String(current.houseNo ?? '').trim(),
        };
        const queries = [fullQuery, areaOnlyQuery].filter(Boolean);
        let pinned = false;

        if (GOOGLE_MAPS_API_KEY) {
          for (const query of queries) {
            const endpoint = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(query)}&key=${GOOGLE_MAPS_API_KEY}&region=th&language=th`;
            const res = await fetch(endpoint);
            const data = (await res.json()) as { status?: string; results?: GoogleGeocodeResult[] };
            if (data.status === 'OK' && Array.isArray(data.results) && data.results.length > 0) {
              const ranked = data.results
                .map((item) => ({ item, score: scoreGoogleResult(item, expected) }))
                .sort((a, b) => b.score - a.score);
              const best = ranked[0];
              const location = best?.item.geometry?.location;
              const threshold = expected.houseNo ? 11 : 8;
              if (best && best.score >= threshold && typeof location?.lat === 'number' && typeof location?.lng === 'number') {
                flyToRef.current?.(location.lat, location.lng, 17);
                handleMapPin(location.lat, location.lng);
                pinned = true;
                break;
              }
            }
          }
        }

        if (!pinned) {
          for (const query of queries) {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`,
              { headers: { 'Accept-Language': 'th' } },
            );
            const data = (await res.json()) as Array<{ lat: string; lon: string; display_name?: string }>;
            if (data[0]) {
              const ranked = data
                .map((item) => ({ item, score: scoreNominatimResult(item, expected) }))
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
      } catch {
        /* silent */
      } finally {
        if (setLoading) setIsSearching(false);
      }
    },
    [current, mapFilterProvince, mapFilterAmphur, mapFilterTambon, handleMapPin],
  );

  // ── filter dropdown options ──
  const allProvinces = useMemo(() => {
    const seen = new Set<string>();
    const result: string[] = [];
    for (const row of thaiAddressData) {
      if (!seen.has(row.provinceName)) { seen.add(row.provinceName); result.push(row.provinceName); }
    }
    return result.sort();
  }, [thaiAddressData]);

  const amphurOptions = useMemo(() => {
    if (!mapFilterProvince) return [];
    const seen = new Set<string>();
    const result: string[] = [];
    for (const row of thaiAddressData) {
      if (row.provinceName === mapFilterProvince && !seen.has(row.amphurName)) {
        seen.add(row.amphurName); result.push(row.amphurName);
      }
    }
    return result.sort();
  }, [mapFilterProvince, thaiAddressData]);

  const tambonOptions = useMemo(
    () => (!mapFilterAmphur
      ? []
      : [...new Set(thaiAddressData.filter((r) => r.amphurName === mapFilterAmphur).map((r) => r.tambonName))].sort()),
    [mapFilterAmphur, thaiAddressData],
  );

  // ── public handlers ──
  const handleMapSearch = useCallback(async () => {
    await geocodeAndPin(buildAddressQuery(), buildAreaOnlyQuery(), true);
  }, [geocodeAndPin, buildAddressQuery, buildAreaOnlyQuery]);

  const handleAreaSelectAndPin = useCallback(
    async (
      level: 'tambon' | 'amphur' | 'province',
      item: Record<string, unknown>,
    ) => {
      const tambonName = String(item.tambonName ?? '');
      const amphurName = String(item.amphurName ?? '');
      const provinceName = String(item.provinceName ?? '');
      const zipCode = String(item.zipCode ?? current.zipCode ?? '');

      if (level === 'tambon') {
        handleTambonSelect(item);
        setMapFilterTambon(tambonName);
        setMapFilterAmphur(amphurName);
        setMapFilterProvince(provinceName);
        await geocodeAndPin(
          buildAddressQuery({ tambonName, amphurName, provinceName, zipCode }),
          buildAreaOnlyQuery({ tambonName, amphurName, provinceName, zipCode }),
          true,
        );
      } else if (level === 'amphur') {
        handleAmphurSelect(item);
        setMapFilterTambon('');
        setMapFilterAmphur(amphurName);
        setMapFilterProvince(provinceName);
        await geocodeAndPin(
          buildAddressQuery({ amphurName, provinceName, zipCode }),
          buildAreaOnlyQuery({ amphurName, provinceName, zipCode }),
          true,
        );
      } else {
        handleProvinceSelect(item);
        setMapFilterTambon('');
        setMapFilterAmphur('');
        setMapFilterProvince(provinceName);
        await geocodeAndPin(
          buildAddressQuery({ provinceName, zipCode }),
          buildAreaOnlyQuery({ provinceName, zipCode }),
          true,
        );
      }
    },
    [current.zipCode, geocodeAndPin, buildAddressQuery, buildAreaOnlyQuery, handleTambonSelect, handleAmphurSelect, handleProvinceSelect],
  );

  // ── auto-pin when area changes & no pin yet ──
  useEffect(() => {
    if (!enabled || isSearching) return;
    if (current.lat !== null && current.lng !== null) return;
    const areaOnlyQuery = buildAreaOnlyQuery();
    if (!areaOnlyQuery) return;
    const timer = setTimeout(() => {
      void geocodeAndPin(buildAddressQuery(), areaOnlyQuery, false);
    }, 200);
    return () => clearTimeout(timer);
  }, [
    enabled, isSearching,
    current.lat, current.lng, current.houseNo, current.soi, current.road, current.village,
    current.tambonName, current.amphurName, current.provinceName, current.zipCode,
    mapFilterTambon, mapFilterAmphur, mapFilterProvince,
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    flyToRef,
    mapFilterProvince, setMapFilterProvince,
    mapFilterAmphur, setMapFilterAmphur,
    mapFilterTambon, setMapFilterTambon,
    isSearching,
    allProvinces, amphurOptions, tambonOptions,
    handleMapSearch, handleAreaSelectAndPin,
  };
};

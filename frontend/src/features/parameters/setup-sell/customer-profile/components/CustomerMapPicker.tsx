import { useEffect, useRef } from 'react';
import { GoogleMap, useJsApiLoader } from '@react-google-maps/api';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import markerIconPng from 'leaflet/dist/images/marker-icon.png';
import markerIconRetinaPng from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadowPng from 'leaflet/dist/images/marker-shadow.png';

const PinIcon = L.icon({
    iconUrl: markerIconPng,
    iconRetinaUrl: markerIconRetinaPng,
    shadowUrl: markerShadowPng,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

type FlyTo = (lat: number, lng: number, zoom?: number) => void;

type Props = {
    lat: number | null;
    lng: number | null;
    onChange: (lat: number, lng: number) => void;
    onReady?: (flyTo: FlyTo) => void;
};

const DEFAULT_CENTER = { lat: 13.7563, lng: 100.5018 };
const DEFAULT_ZOOM = 6;
const GOOGLE_MAPS_API_KEY = String((import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY ?? '').trim();

const CustomerMapPicker = ({ lat, lng, onChange, onReady }: Props) => {
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    const onReadyRef = useRef(onReady);
    onReadyRef.current = onReady;

    const useGoogleMap = GOOGLE_MAPS_API_KEY.length > 0;

    const { isLoaded, loadError } = useJsApiLoader({
        id: 'customer-profile-google-map',
        googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    });

    const googleMapRef = useRef<any>(null);
    const googleMarkerRef = useRef<any>(null);

    const leafletContainerRef = useRef<HTMLDivElement>(null);
    const leafletMapRef = useRef<L.Map | null>(null);
    const leafletMarkerRef = useRef<L.Marker | null>(null);

    useEffect(() => {
        if (!useGoogleMap || !isLoaded) return;

        const map = googleMapRef.current;
        if (!map) return;

        if (lat === null || lng === null) {
            if (googleMarkerRef.current) {
                googleMarkerRef.current.setMap(null);
                googleMarkerRef.current = null;
            }
            return;
        }

        if (!googleMarkerRef.current) {
            const marker = new (window as any).google.maps.Marker({
                map,
                position: { lat, lng },
                draggable: true,
            });
            marker.addListener('dragend', () => {
                const pos = marker.getPosition();
                if (!pos) return;
                onChangeRef.current(pos.lat(), pos.lng());
            });
            googleMarkerRef.current = marker;
        } else {
            googleMarkerRef.current.setPosition({ lat, lng });
        }

        const currentZoom = map.getZoom?.() ?? DEFAULT_ZOOM;
        map.panTo({ lat, lng });
        if (currentZoom < 10) map.setZoom(14);
    }, [isLoaded, lat, lng, useGoogleMap]);

    useEffect(() => {
        if (useGoogleMap && !loadError) return;
        if (!leafletContainerRef.current || leafletMapRef.current) return;

        const center: L.LatLngExpression = lat !== null && lng !== null ? [lat, lng] : [DEFAULT_CENTER.lat, DEFAULT_CENTER.lng];
        const zoom = lat !== null && lng !== null ? 14 : DEFAULT_ZOOM;

        const map = L.map(leafletContainerRef.current, { center, zoom });
        leafletMapRef.current = map;

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19,
        }).addTo(map);

        onReadyRef.current?.((flyLat, flyLng, flyZoom = 14) => {
            map.flyTo([flyLat, flyLng], flyZoom, { animate: true, duration: 1 });
        });

        if (lat !== null && lng !== null) {
            const marker = L.marker([lat, lng], { icon: PinIcon, draggable: true }).addTo(map);
            marker.on('dragend', () => {
                const pos = marker.getLatLng();
                onChangeRef.current(pos.lat, pos.lng);
            });
            leafletMarkerRef.current = marker;
        }

        map.on('click', (e: L.LeafletMouseEvent) => {
            const { lat: clickLat, lng: clickLng } = e.latlng;
            if (leafletMarkerRef.current) {
                leafletMarkerRef.current.setLatLng([clickLat, clickLng]);
            } else {
                const marker = L.marker([clickLat, clickLng], { icon: PinIcon, draggable: true }).addTo(map);
                marker.on('dragend', () => {
                    const pos = marker.getLatLng();
                    onChangeRef.current(pos.lat, pos.lng);
                });
                leafletMarkerRef.current = marker;
            }
            onChangeRef.current(clickLat, clickLng);
        });

        return () => {
            map.remove();
            leafletMapRef.current = null;
            leafletMarkerRef.current = null;
        };
    }, [lat, lng, loadError, useGoogleMap]);

    useEffect(() => {
        if (useGoogleMap && !loadError) return;

        const map = leafletMapRef.current;
        if (!map) return;

        if (lat === null || lng === null) {
            leafletMarkerRef.current?.remove();
            leafletMarkerRef.current = null;
            return;
        }

        if (leafletMarkerRef.current) {
            leafletMarkerRef.current.setLatLng([lat, lng]);
        } else {
            const marker = L.marker([lat, lng], { icon: PinIcon, draggable: true }).addTo(map);
            marker.on('dragend', () => {
                const pos = marker.getLatLng();
                onChangeRef.current(pos.lat, pos.lng);
            });
            leafletMarkerRef.current = marker;
        }

        map.setView([lat, lng], map.getZoom() < 10 ? 14 : map.getZoom());
    }, [lat, lng, loadError, useGoogleMap]);

    if (useGoogleMap && isLoaded && !loadError) {
        const center = lat !== null && lng !== null ? { lat, lng } : DEFAULT_CENTER;
        const zoom = lat !== null && lng !== null ? 14 : DEFAULT_ZOOM;

        return (
            <GoogleMap
                mapContainerStyle={{ width: '100%', height: '100%', minHeight: 280, borderRadius: 16 }}
                center={center}
                zoom={zoom}
                options={{
                    streetViewControl: true,
                    mapTypeControl: true,
                    fullscreenControl: true,
                    zoomControl: true,
                }}
                onLoad={(map) => {
                    googleMapRef.current = map;
                    onReadyRef.current?.((flyLat, flyLng, flyZoom = 14) => {
                        map.panTo({ lat: flyLat, lng: flyLng });
                        map.setZoom(flyZoom);
                    });
                }}
                onClick={(event) => {
                    const nextLat = event.latLng?.lat();
                    const nextLng = event.latLng?.lng();
                    if (typeof nextLat !== 'number' || typeof nextLng !== 'number') return;

                    const map = googleMapRef.current;
                    if (!map) return;

                    if (!googleMarkerRef.current) {
                        const marker = new (window as any).google.maps.Marker({
                            map,
                            position: { lat: nextLat, lng: nextLng },
                            draggable: true,
                        });
                        marker.addListener('dragend', () => {
                            const pos = marker.getPosition();
                            if (!pos) return;
                            onChangeRef.current(pos.lat(), pos.lng());
                        });
                        googleMarkerRef.current = marker;
                    } else {
                        googleMarkerRef.current.setPosition({ lat: nextLat, lng: nextLng });
                    }

                    onChangeRef.current(nextLat, nextLng);
                }}
            />
        );
    }

    return (
        <div className="relative h-full w-full rounded-2xl" style={{ minHeight: 280 }}>
            <div ref={leafletContainerRef} className="h-full w-full rounded-2xl" style={{ minHeight: 280 }} />
            {!useGoogleMap ? (
                <div className="pointer-events-none absolute left-3 top-3 rounded-md bg-amber-50 px-2 py-1 text-[11px] text-amber-700 shadow-sm">
                    ใช้แผนที่สำรอง: ยังไม่ได้ตั้งค่า VITE_GOOGLE_MAPS_API_KEY
                </div>
            ) : null}
            {loadError ? (
                <div className="pointer-events-none absolute left-3 top-3 max-w-[85%] rounded-md bg-amber-50 px-2 py-1 text-[11px] text-amber-700 shadow-sm">
                    โหลด Google Maps ไม่สำเร็จ จึงใช้แผนที่สำรอง ({String((loadError as Error)?.message ?? 'unknown error')})
                </div>
            ) : null}
        </div>
    );
};

export default CustomerMapPicker;

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet's default marker icon paths broken by Vite's asset hashing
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

/** Default center = กรุงเทพฯ */
const DEFAULT_CENTER: L.LatLngExpression = [13.7563, 100.5018];
const DEFAULT_ZOOM = 6;

const CustomerMapPicker = ({ lat, lng, onChange, onReady }: Props) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);
    // keep stable refs so event callbacks don't go stale
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;
    const onReadyRef = useRef(onReady);
    onReadyRef.current = onReady;

    /* ── mount map once ── */
    useEffect(() => {
        if (!containerRef.current || mapRef.current) return;

        const center: L.LatLngExpression = lat !== null && lng !== null ? [lat, lng] : DEFAULT_CENTER;
        const zoom = lat !== null && lng !== null ? 14 : DEFAULT_ZOOM;

        const map = L.map(containerRef.current, { center, zoom });
        mapRef.current = map;

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
            maxZoom: 19,
        }).addTo(map);

        /* expose flyTo for parent filter */
        onReadyRef.current?.((flyLat, flyLng, zoom = 14) => {
            map.flyTo([flyLat, flyLng], zoom, { animate: true, duration: 1 });
        });

        /* place initial marker if coordinates exist */
        if (lat !== null && lng !== null) {
            const marker = L.marker([lat, lng], { icon: PinIcon, draggable: true }).addTo(map);
            marker.on('dragend', () => {
                const pos = marker.getLatLng();
                onChangeRef.current(pos.lat, pos.lng);
            });
            markerRef.current = marker;
        }

        /* click → place / move pin */
        map.on('click', (e: L.LeafletMouseEvent) => {
            const { lat: clickLat, lng: clickLng } = e.latlng;
            if (markerRef.current) {
                markerRef.current.setLatLng([clickLat, clickLng]);
            } else {
                const marker = L.marker([clickLat, clickLng], { icon: PinIcon, draggable: true }).addTo(map);
                marker.on('dragend', () => {
                    const pos = marker.getLatLng();
                    onChangeRef.current(pos.lat, pos.lng);
                });
                markerRef.current = marker;
            }
            onChangeRef.current(clickLat, clickLng);
        });

        return () => {
            map.remove();
            mapRef.current = null;
            markerRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /* ── sync external lat/lng changes (e.g. switching between addresses) ── */
    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;

        if (lat === null || lng === null) {
            markerRef.current?.remove();
            markerRef.current = null;
            return;
        }

        if (markerRef.current) {
            markerRef.current.setLatLng([lat, lng]);
        } else {
            const marker = L.marker([lat, lng], { icon: PinIcon, draggable: true }).addTo(map);
            marker.on('dragend', () => {
                const pos = marker.getLatLng();
                onChangeRef.current(pos.lat, pos.lng);
            });
            markerRef.current = marker;
        }

        map.setView([lat, lng], map.getZoom() < 10 ? 14 : map.getZoom());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lat, lng]);

    return (
        <div
            ref={containerRef}
            className="h-full w-full rounded-2xl"
            style={{ minHeight: 280 }}
        />
    );
};

export default CustomerMapPicker;

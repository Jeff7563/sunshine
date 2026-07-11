import { 
  TbCurrentLocation, TbAlertTriangle, TbMapPin, TbCheck 
} from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';

interface GPSCheckinProps {
  lat: number | null;
  lng: number | null;
  loading: boolean;
  error: string | null;
  onCheckin: () => void;
}

export function GPSCheckin({ lat, lng, loading, error, onCheckin }: GPSCheckinProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
        <div>
          <SectionTitle as="h2" className="text-sm text-gray-800">
             ตำแหน่ง GPS (Check-in)
          </SectionTitle>
          <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
            ระบบจะดึงตำแหน่งจากอุปกรณ์อัตโนมัติ  (โชว์ภาพแผนที่)
          </BodyText>
        </div>
        <button
          type="button"
          onClick={onCheckin}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary-50 border border-primary-200 text-xs font-normal text-primary-600 hover:bg-primary-100 transition-all active:scale-95 disabled:opacity-50"
        >
          {loading ? (
            <span className="w-3.5 h-3.5 border-2 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
          ) : (
            <TbCurrentLocation size={14} />
          )}
          {loading ? "กำลังดึง..." : "Check-in"}
        </button>
      </div>
      <div className="p-5">
        {error && (
          <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 mb-3">
            <TbAlertTriangle
              size={14}
              className="flex-shrink-0 mt-0.5"
            />
            <BodyText as="p" className="text-xs text-red-600">
              {error}
            </BodyText>
          </div>
        )}
        {lat && lng ? (
          <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
              <TbMapPin size={16} className="text-emerald-600" />
            </div>
            <div>
              <BodyText
                as="p"
                className="text-xs font-medium text-emerald-700"
              >
                ตำแหน่งที่บันทึก โชว์ภาพแผนที่ ดึ่งแผนที่มาโชว์ แต่ยังไม่ได้ดึงมา เพราะไม่รู้ว่าแผนที่จะใช้ API ของอะไร
              </BodyText>
              <BodyText
                as="p"
                className="text-xs text-emerald-600 font-mono mt-0.5"
              >
                Lat: {lat.toFixed(6)} | Lng: {lng.toFixed(6)}
              </BodyText>
            </div>
            <div className="ml-auto">
              <TbCheck size={18} className="text-emerald-500" />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <TbMapPin size={16} />
            <BodyText as="p" className="text-sm text-gray-400">
              ยังไม่ได้ดึงตำแหน่ง — กด Check-in เพื่อบันทึก GPS
            </BodyText>
          </div>
        )}
      </div>
    </div>
  );
}

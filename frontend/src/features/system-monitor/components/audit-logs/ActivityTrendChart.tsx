import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Typography } from './AuditLogsTypography';

export const ActivityTrendChart = ({ 
  timeframe, 
  setTimeframe, 
  activeBarLabel, 
  onBarClick 
}: { 
  timeframe: string, 
  setTimeframe: (t: string) => void,
  activeBarLabel?: string | null,
  onBarClick?: (label: string) => void
}) => {
  const [realtimeBars, setRealtimeBars] = useState([65, 44, 38, 52, 61, 70, 89]);
  const [startIndex, setStartIndex] = useState(0);

  useEffect(() => {
    if (timeframe === 'realtime') {
      const interval = setInterval(() => {
        setRealtimeBars(prev => {
          const newBars = [...prev];
          newBars[6] = Math.min(100, Math.max(20, (newBars[6] ?? 89) + (Math.random() * 20 - 9)));
          return newBars;
        });
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [timeframe]);

  const chartData = useMemo(() => {
    if (timeframe === 'hour') {
      return {
        bars: [12, 18, 25, 45, 30, 22, 15, 29, 34, 48, 62, 55, 40, 28, 33, 49, 70, 85, 60, 42, 38, 25, 18, 30], // 24 items
        labels: Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`),
        peak: '425 เหตุการณ์/ชม.',
        multiplier: 5
      };
    } else if (timeframe === 'day') {
      return {
        bars: [45, 52, 65, 48, 35, 22, 19, 28, 34, 58, 62, 50, 44, 30, 25, 40, 55, 60, 72, 85, 65, 44, 38, 52, 61, 70, 89, 72, 60, 55, 68], // 31 items
        labels: Array.from({ length: 31 }, (_, i) => `วันที่ ${i + 1}`),
        peak: '1,890 เหตุการณ์/วัน',
        multiplier: 20
      };
    } else if (timeframe === 'month') {
      return {
        bars: [62, 75, 58, 69, 82, 95, 78, 88, 70, 81, 90, 85], // 12 items
        labels: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
        peak: '24,500 เหตุการณ์/เดือน',
        multiplier: 250
      };
    } else {
      // realtime (7 days default)
      return {
        bars: realtimeBars,
        labels: ['6 วันก่อน', '5 วันก่อน', '4 วันก่อน', '3 วันก่อน', '2 วันก่อน', 'เมื่อวาน', 'วันนี้ (Live)'],
        peak: 'อัปเดตแบบเรียลไทม์',
        multiplier: 15
      };
    }
  }, [timeframe, realtimeBars]);

  useEffect(() => {
    // Reset to show latest 10 items when timeframe changes
    setStartIndex(Math.max(0, chartData.bars.length - 10));
  }, [timeframe, chartData.bars.length]);

  const maxVisible = 10;
  const visibleBars = chartData.bars.slice(startIndex, startIndex + maxVisible);
  const visibleLabels = chartData.labels.slice(startIndex, startIndex + maxVisible);

  const currentDateText = new Date().toLocaleDateString('th-TH', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="bg-zinc-50 border-b border-zinc-200 px-4 pt-4 pb-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
        <div className="flex items-center gap-2">
          <Typography variant="caption" weight="semibold" color="text-zinc-500" className="uppercase tracking-wider">ปริมาณกิจกรรม (Activity Volume)</Typography>
          <span className="text-[10px] text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full font-semibold border border-primary-200">สูงสุด: {chartData.peak}</span>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-zinc-500 font-medium">ข้อมูล ณ {currentDateText}</span>
          <div className="flex bg-white p-0.5 rounded-md border border-zinc-200 shadow-sm">
            <button 
              onClick={() => setTimeframe('realtime')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded transition-all ${timeframe === 'realtime' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200/50 shadow-sm' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'}`}
            >
              Real-time
            </button>
            <div className="w-px h-4 bg-zinc-200 mx-1"></div>
            <button 
              onClick={() => setTimeframe('hour')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded transition-all ${timeframe === 'hour' ? 'bg-zinc-100 text-zinc-900 border border-zinc-200/50 shadow-sm' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'}`}
            >
              ชม.
            </button>
            <button 
              onClick={() => setTimeframe('day')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded transition-all ${timeframe === 'day' ? 'bg-zinc-100 text-zinc-900 border border-zinc-200/50 shadow-sm' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'}`}
            >
              วัน
            </button>
            <button 
              onClick={() => setTimeframe('month')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded transition-all ${timeframe === 'month' ? 'bg-zinc-100 text-zinc-900 border border-zinc-200/50 shadow-sm' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'}`}
            >
              เดือน
            </button>
          </div>
        </div>
      </div>

      <div className="relative flex items-center px-6 pb-2">
        {startIndex > 0 && (
          <button 
            onClick={() => setStartIndex(prev => Math.max(0, prev - maxVisible))}
            className="absolute left-0 z-10 p-1 bg-white border border-zinc-200 rounded-full shadow-sm hover:bg-zinc-50 text-zinc-500 hover:text-zinc-900 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        <div className="flex-1 flex items-end gap-1 min-w-full overflow-hidden">
          {visibleBars.map((h, i) => {
            const actualIndex = startIndex + i;
            return (
              <div key={actualIndex} className="flex-1 flex flex-col items-center gap-2">
                <div className="h-16 w-full flex items-end justify-center relative group cursor-pointer">
                  <div 
                    onClick={() => visibleLabels[i] && onBarClick?.(visibleLabels[i]!)}
                    className={`w-full hover:bg-primary-400 transition-all duration-500 rounded-t-sm ${activeBarLabel === visibleLabels[i] ? 'bg-primary-600' : timeframe === 'realtime' && actualIndex === 6 ? 'bg-emerald-400' : 'bg-primary-100'}`} 
                    style={{ height: `${h}%` }}
                  >
                    <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-white text-[10px] px-2 py-1 rounded pointer-events-none whitespace-nowrap z-10 transition-opacity shadow-md">
                      ~{Math.round(h * chartData.multiplier)} เหตุการณ์
                    </div>
                    {timeframe === 'realtime' && actualIndex === 6 && activeBarLabel !== visibleLabels[i] && (
                      <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
                    )}
                  </div>
                </div>
                <span className="text-zinc-500 text-[10px] font-mono whitespace-nowrap font-medium">
                  {visibleLabels[i]}
                </span>
              </div>
            );
          })}
        </div>

        {startIndex + maxVisible < chartData.bars.length && (
          <button 
            onClick={() => setStartIndex(prev => Math.min(chartData.bars.length - maxVisible, prev + maxVisible))}
            className="absolute right-0 z-10 p-1 bg-white border border-zinc-200 rounded-full shadow-sm hover:bg-zinc-50 text-zinc-500 hover:text-zinc-900 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

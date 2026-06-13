import { SectionTitle } from '@/components';
import React, { useState } from 'react';
import ProductCard from './ProductCard';

type CategoryType = 'all' | 'moto' | 'parts' | 'giveaway';

const InventorySection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CategoryType>('all');

  const products = [
    {
      id: 'moto1',
      category: 'moto' as const,
      title: 'APEX STR 1000 Carbon',
      stockText: 'ในสต็อก: 12 คัน',
      description: 'ซูเปอร์สปอร์ต 4 สูบเรียง 1000cc โครงสร้างคาร์บอนไฟเบอร์น้ำหนักเบาพิเศษ',
      bonusLabel: 'ของแถมรวมมูลค่า',
      bonusValue: '฿35,000 (หมวก + ประกัน)',
      specs: [
        { icon: <i className="fa-solid fa-gauge-high"></i>, value: '205 แรงม้า' },
        { icon: <i className="fa-solid fa-weight-hanging"></i>, value: '192 กิโลกรัม' },
        { icon: <i className="fa-solid fa-gas-pump"></i>, value: '17.5 ลิตร' },
        { icon: <i className="fa-solid fa-bolt"></i>, value: 'โหมดการขับขี่ x5' },
      ],
      tags: (
        <>
          <span className="bg-primary-500/95 text-white text-xs font-bold px-2.5 py-1 rounded-md">โมเดลฮิต</span>
          <span className="bg-white border border-zinc-200 text-zinc-600 text-xs font-semibold px-2 py-1 rounded-md">ใหม่ล่าสุด 2026</span>
        </>
      ),
      svgGraphic: (
        <svg className="w-48 h-28 text-zinc-400 group-hover:text-primary-500 transition-colors duration-300" viewBox="0 0 100 50" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="20" cy="35" r="9" stroke="currentColor" strokeWidth="2" />
          <circle cx="80" cy="35" r="9" stroke="currentColor" strokeWidth="2" />
          <path d="M20 35 L35 35 L45 22 L70 22 L80 35 M20 35 L28 15 L45 22 M35 35 L45 15 L70 15 L80 35" stroke="currentColor" strokeWidth="2" />
          <path d="M28 15 L32 12" stroke="currentColor" strokeWidth="2" />
          <path d="M40 38 L55 38" stroke="var(--color-primary-500)" strokeWidth="2" />
        </svg>
      )
    },
    {
      id: 'moto2',
      category: 'moto' as const,
      title: 'APEX Adventure 750X',
      stockText: 'ในสต็อก: 8 คัน',
      description: 'บิ๊กไบค์สไตล์ทัวร์ริ่งแอดเวนเจอร์ ลุยได้ทุกสภาพถนน พร้อมกล่องท้ายอลูมิเนียมแท้',
      bonusLabel: 'ของแถมรวมมูลค่า',
      bonusValue: '฿42,000 (ปี๊บข้าง + การ์ดแฮนด์)',
      specs: [
        { icon: <i className="fa-solid fa-gauge-high"></i>, value: '74.5 แรงม้า' },
        { icon: <i className="fa-solid fa-weight-hanging"></i>, value: '230 กิโลกรัม' },
        { icon: <i className="fa-solid fa-gas-pump"></i>, value: '20 ลิตร' },
        { icon: <i className="fa-solid fa-suitcase"></i>, value: 'กล่องข้าง+ท้ายฟรี' },
      ],
      tags: (
        <>
          <span className="bg-zinc-800 text-primary-500 text-xs font-bold px-2.5 py-1 rounded-md">สายลุยคู่ใจ</span>
          <span className="bg-white border border-zinc-200 text-zinc-600 text-xs font-semibold px-2 py-1 rounded-md">เกียร์ DCT</span>
        </>
      ),
      svgGraphic: (
        <svg className="w-48 h-28 text-zinc-400 group-hover:text-primary-500 transition-colors duration-300" viewBox="0 0 100 50" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="20" cy="35" r="11" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="80" cy="35" r="11" stroke="currentColor" strokeWidth="2.5" />
          <path d="M20 35 L32 35 L40 18 L72 18 L80 35 M20 35 L26 10 L38 5 M32 35 L40 10 L72 10 M80 35 L68 18" stroke="currentColor" strokeWidth="2" />
          <rect x="68" y="10" width="12" height="8" rx="1" stroke="var(--color-primary-500)" strokeWidth="1.5" />
        </svg>
      )
    },
    {
      id: 'part1',
      category: 'parts' as const,
      title: 'Brembo GP4-RX Caliper',
      stockText: 'มีสินค้า (25 ชุด)',
      stockStyle: 'bg-primary-50 text-primary-600',
      description: 'ปั๊มเบรกบนซีรีส์ยอดฮิต พลังเบรกสั่งได้ดังใจ รองรับการแข่งขันและการขับขี่ทั่วไป',
      bonusLabel: 'การรับประกัน',
      bonusValue: '1 ปีเต็มจาก Brembo Thailand',
      specs: [
        { label: 'ซีรีส์', value: 'GP4 Racing Edition' },
        { label: 'ขนาดลูกสูบ', value: '32 มิลลิเมตร (4 พอร์ต)' },
      ],
      tags: (
        <span className="bg-white border border-zinc-200 text-zinc-600 text-xs font-semibold px-2.5 py-1 rounded-md">อะไหล่ระบบเบรก</span>
      ),
      svgGraphic: (
        <svg className="w-32 h-32 text-zinc-400 group-hover:text-primary-500 transition-all duration-300" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="25" y="25" width="50" height="50" rx="10" stroke="currentColor" strokeWidth="3" />
          <circle cx="35" cy="50" r="8" fill="var(--color-primary-500)" />
          <circle cx="65" cy="50" r="8" fill="var(--color-primary-500)" />
          <line x1="30" y1="35" x2="70" y2="35" stroke="currentColor" strokeWidth="2" />
          <line x1="30" y1="65" x2="70" y2="65" stroke="currentColor" strokeWidth="2" />
        </svg>
      )
    },
    {
      id: 'part2',
      category: 'parts' as const,
      title: 'Ohlins TTX GP Shock',
      stockText: 'เหลือ 3 ชุดสุดท้าย',
      stockStyle: 'bg-amber-50 text-amber-600',
      description: 'โช้คหลังโมโนโช้คเทคโนโลยีสนามแข่ง ซับแรงกระแทกเป็นเลิศ ปรับจูนได้ละเอียดทุกฟีเจอร์',
      bonusLabel: 'การรับประกัน',
      bonusValue: '2 ปีเต็มจาก Ohlins Asia',
      specs: [
        { label: 'ความเข้ากันได้', value: 'APEX STR, BMW S1000RR' },
        { label: 'การปรับตั้งค่า', value: 'Compression & Rebound' },
      ],
      tags: (
        <span className="bg-white border border-zinc-200 text-zinc-600 text-xs font-semibold px-2.5 py-1 rounded-md">ระบบช่วงล่าง</span>
      ),
      svgGraphic: (
        <svg className="w-24 h-36 text-zinc-400 group-hover:text-primary-500 transition-all duration-300" viewBox="0 0 50 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="22" y="10" width="6" height="80" rx="3" fill="currentColor" />
          <rect x="15" y="25" width="20" height="50" rx="2" stroke="currentColor" strokeWidth="2" />
          <path d="M15 30 L35 34 M15 38 L35 42 M15 46 L35 50 M15 54 L35 58 M15 62 L35 66" stroke="var(--color-primary-500)" strokeWidth="3.5" />
          <circle cx="25" cy="12" r="4" fill="currentColor" />
          <circle cx="25" cy="88" r="4" fill="currentColor" />
        </svg>
      )
    },
    {
      id: 'giveaway1',
      category: 'giveaway' as const,
      title: 'Carbon V-PRO Helmet',
      stockText: 'ในสต็อก: 150 ใบ',
      description: 'หมวกกันน็อคคาร์บอนไฟเบอร์เกรดสูง ได้รับรองมาตรฐานความปลอดภัย ECE 22.06 จากยุโรป',
      bonusLabel: 'ของแถมร่วมโปรโมชั่น',
      bonusValue: 'แถมฟรีเมื่อออกรถกลุ่มสปอร์ต',
      specs: [
        { label: 'น้ำหนัก', value: '1,250 กรัม' },
        { label: 'ระบบระบายลม', value: '8 ช่องทางแบบสปอร์ต' },
      ],
      tags: (
        <span className="bg-primary-500/10 text-primary-600 text-xs font-bold px-2.5 py-1 rounded-md">ของแถมพรีเมียม</span>
      ),
      svgGraphic: (
        <svg className="w-32 h-32 text-zinc-400 group-hover:text-primary-500 transition-all duration-300" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 50 C20 20, 80 20, 80 50 C80 65, 75 75, 65 80 L35 80 C25 75, 20 65, 20 50 Z" stroke="currentColor" strokeWidth="3" />
          <path d="M30 40 L70 40 L75 55 L25 55 Z" fill="#f4f4f5" stroke="var(--color-primary-500)" strokeWidth="2" />
          <circle cx="25" cy="47" r="3" fill="white" />
          <circle cx="75" cy="47" r="3" fill="white" />
          <path d="M40 80 L40 85 M60 80 L60 85" stroke="currentColor" strokeWidth="2" />
        </svg>
      )
    },
  ];

  const filteredProducts = activeTab === 'all' 
    ? products 
    : products.filter(p => p.category === activeTab);

  const handleAdd = (name: string) => {
    alert(`เพิ่ม ${name} ลงตะกร้าแล้ว`);
  };

  const handleInfo = (name: string) => {
    alert(`ดูข้อมูลเพิ่มเติม: ${name}`);
  };

  return (
    <section id="inventory" className="py-24 bg-white">
      <div className="w-full">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div className="space-y-2">
            <span className="text-primary-500 text-xs font-bold uppercase tracking-wider">Apex Storage Center</span>
            <SectionTitle className="text-3xl sm:text-4xl font-extrabold text-zinc-900">ระบบสำรวจสินค้าในคลังแบบตอบโต้ได้</SectionTitle>
            <p className="text-zinc-600 max-w-xl text-sm sm:text-base">
              เลือกหมวดหมู่เพื่อดูจำนวนสินค้าในสต็อก รายละเอียดด้านเทคนิค และตรวจสอบโปรโมชั่นของแถมของแต่ละคันได้ทันที
            </p>
          </div>
          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2 mt-6 md:mt-0 bg-zinc-100 p-1.5 rounded-xl border border-zinc-200">
            <button 
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'all' ? 'bg-primary-500 text-white shadow-[0_10px_25px_-5px_rgba(255,87,34,0.3)]' : 'text-zinc-600 hover:text-zinc-900'}`}
            >
              ทั้งหมด
            </button>
            <button 
              onClick={() => setActiveTab('moto')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'moto' ? 'bg-primary-500 text-white shadow-[0_10px_25px_-5px_rgba(255,87,34,0.3)]' : 'text-zinc-600 hover:text-zinc-900'}`}
            >
              รถมอเตอร์ไซค์
            </button>
            <button 
              onClick={() => setActiveTab('parts')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'parts' ? 'bg-primary-500 text-white shadow-[0_10px_25px_-5px_rgba(255,87,34,0.3)]' : 'text-zinc-600 hover:text-zinc-900'}`}
            >
              อะไหล่สำรองแท้
            </button>
            <button 
              onClick={() => setActiveTab('giveaway')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'giveaway' ? 'bg-primary-500 text-white shadow-[0_10px_25px_-5px_rgba(255,87,34,0.3)]' : 'text-zinc-600 hover:text-zinc-900'}`}
            >
              หมวกกันน็อค & ของแถม
            </button>
          </div>
        </div>

        {/* Inventory Grid Container */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map(product => (
            <ProductCard
              key={product.id}
              category={product.category}
              title={product.title}
              stockText={product.stockText}
              stockStyle={product.stockStyle}
              description={product.description}
              specs={product.specs}
              bonusLabel={product.bonusLabel}
              bonusValue={product.bonusValue}
              tags={product.tags}
              svgGraphic={product.svgGraphic}
              onAdd={() => handleAdd(product.title)}
              onInfo={() => handleInfo(product.title)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default InventorySection;

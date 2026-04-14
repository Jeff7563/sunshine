import Link from "next/link";
import Image from "next/image";
import { Bike, Shield, BarChart3 } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col flex-1">
      {/* Hero Section - Full width image background */}
      <section className="relative h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
        <div className="absolute inset-0 bg-black/30"></div>
        <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
          <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold mb-6 tracking-tight">
            SUNSHINE
          </h1>
          <p className="text-xl md:text-2xl font-light mb-12 tracking-wide">
            ประสบการณ์มอเตอร์ไซค์ระดับพรีเมียม
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/products"
              className="px-10 py-4 text-sm font-semibold bg-white text-black hover:bg-gray-100 transition-all"
            >
              สำรวจรุ่นต่างๆ
            </Link>
            <Link
              href="/login"
              className="px-10 py-4 text-sm font-semibold border border-white text-white hover:bg-white hover:text-black transition-all"
            >
              เข้าสู่ระบบ
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 tracking-tight">
            ระบบจัดการครบวงจร
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="group">
              <div className="aspect-square bg-gray-100 mb-6 overflow-hidden flex items-center justify-center">
                <div className="text-gray-700 group-hover:scale-110 transition-transform">
                  <Bike size={80} strokeWidth={1.5} />
                </div>
              </div>
              <h3 className="text-xl font-bold mb-3">
                จัดการมอเตอร์ไซค์
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                ระบบบริหารจัดการข้อมูลมอเตอร์ไซค์ทุกรุ่น ทุกยี่ห้อ พร้อมรายละเอียดครบถ้วน
              </p>
            </div>

            <div className="group">
              <div className="aspect-square bg-gray-100 mb-6 overflow-hidden flex items-center justify-center">
                <div className="text-gray-700 group-hover:scale-110 transition-transform">
                  <Shield size={80} strokeWidth={1.5} />
                </div>
              </div>
              <h3 className="text-xl font-bold mb-3">
                ประกันภัย
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                ติดตามและจัดการประกันภัยทุกประเภท ครบทุกความคุ้มครอง
              </p>
            </div>

            <div className="group">
              <div className="aspect-square bg-gray-100 mb-6 overflow-hidden flex items-center justify-center">
                <div className="text-gray-700 group-hover:scale-110 transition-transform">
                  <BarChart3 size={80} strokeWidth={1.5} />
                </div>
              </div>
              <h3 className="text-xl font-bold mb-3">
                รายงานและวิเคราะห์
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Dashboard แบบ real-time พร้อมรายงานที่ช่วยในการตัดสินใจ
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-black text-white py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            พร้อมเริ่มต้นหรือยัง?
          </h2>
          <p className="text-xl text-gray-300 mb-10">
            เข้าสู่ระบบเพื่อเริ่มใช้งานระบบจัดการที่ทรงประสิทธิภาพ
          </p>
          <Link
            href="/login"
            className="inline-block px-12 py-4 text-sm font-semibold bg-white text-black hover:bg-gray-100 transition-all"
          >
            เข้าสู่ระบบ
          </Link>
        </div>
      </section>
    </div>
  );
}

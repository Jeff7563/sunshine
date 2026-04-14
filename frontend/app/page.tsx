import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <main className="flex flex-1 flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto space-y-8">
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-gray-900 dark:text-white">
            ยินดีต้อนรับสู่ <span className="text-blue-600 dark:text-blue-400">Sunshine</span>
          </h1>
          <p className="text-xl sm:text-2xl text-gray-600 dark:text-gray-300">
            ระบบจัดการร้านจักรยานยนต์ครบวงจร
          </p>
          <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            จัดการข้อมูลมอเตอร์ไซค์ ประกันภัย การขาย และบัญชีผู้ใช้ ได้อย่างมีประสิทธิภาพ
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <Link
              href="/login"
              className="px-8 py-4 text-lg font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
            >
              เข้าสู่ระบบ
            </Link>
            <Link
              href="/about"
              className="px-8 py-4 text-lg font-semibold text-blue-600 bg-white dark:bg-gray-800 dark:text-blue-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-lg"
            >
              เกี่ยวกับเรา
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto mt-20 px-4">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
            <div className="text-blue-600 dark:text-blue-400 text-3xl mb-4">🏍️</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              จัดการมอเตอร์ไซค์
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              ระบบจัดการข้อมูลมอเตอร์ไซค์ ยี่ห้อ รุ่น สี และประเภทต่างๆ
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
            <div className="text-blue-600 dark:text-blue-400 text-3xl mb-4">🛡️</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              จัดการประกันภัย
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              ติดตามและจัดการข้อมูลประกันภัยต่างๆ ของลูกค้า
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
            <div className="text-blue-600 dark:text-blue-400 text-3xl mb-4">📊</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              รายงานการขาย
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              สรุปยอดขายและรายงานต่างๆ เพื่อการวิเคราะห์ธุรกิจ
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function StockPage() {
  return (
    <div className="min-h-screen bg-white px-6 py-16 text-black">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 border-b border-gray-200 pb-6">
          <h1 className="text-4xl font-bold tracking-tight">Stock</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">
	          หน้านี้ใช้สำหรับจัดการสาขา คลังสินค้า และสินค้าคงคลัง โดยโครงสร้าง backend แยกความสัมพันธ์เป็น สาขา ไปยัง คลัง และ คลัง ไปยัง รายการสินค้า
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <section className="rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-semibold">Branches</h2>
            <p className="mt-2 text-sm text-gray-600">
              ใช้ endpoint กลุ่ม `/stock/branches` สำหรับสร้าง แก้ไข ดูรายการ และลบสาขาที่เป็นเจ้าของคลังสินค้า
            </p>
          </section>

          <section className="rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-semibold">Warehouse</h2>
            <p className="mt-2 text-sm text-gray-600">
	            ใช้ endpoint กลุ่ม `/stock/warehouses` สำหรับสร้าง แก้ไข ดูรายการ และลบคลังสินค้า โดยแต่ละคลังต้องผูกกับ `branch_id`
            </p>
          </section>

          <section className="rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-semibold">Stock Items</h2>
            <p className="mt-2 text-sm text-gray-600">
	            ใช้ endpoint กลุ่ม `/stock/items` สำหรับจัดการสินค้าในแต่ละคลัง พร้อมจำนวนคงเหลือ ต้นทุน และราคาขาย โดย response จะเห็นข้อมูลคลังและสาขาที่ preload มาด้วย
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
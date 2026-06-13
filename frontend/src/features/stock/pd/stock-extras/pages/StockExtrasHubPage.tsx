import { 
  TbGridDots, 
  TbEdit, 
  TbArrowsExchange, 
  TbClipboardList 
} from 'react-icons/tb';
import { Link } from 'react-router-dom';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const StockExtrasHubPage = () => {
  return (
    <div className="p-6 max-w-[1400px] mx-auto min-h-[calc(100vh-180px)] flex flex-col">
      <div className="bg-white rounded-[24px] border border-primary-100/50 p-8 shadow-sm flex-1">

        {/* Header */}
        <div className="flex items-center gap-3 mb-10">
          <div className="p-2 bg-primary-50 text-primary-500 rounded-lg">
            <TbGridDots size={24} />
          </div>
          <SectionTitle as="h1" className="text-xl font-bold text-gray-900 tracking-tight">เมนูจัดการเพิ่มเติม</SectionTitle>
        </div>

        {/* Section 1: จัดการข้อมูลรถสต๊อก */}
        <div className="mb-12">
          <SectionTitle as="h2" className="text-[15px] font-bold text-gray-800 mb-6">จัดการข้อมูลรถสต๊อก</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

            <Link 
              to="/stock/vehicle-edit/detail" 
              className="flex gap-4 p-5 rounded-[20px] border border-primary-100/50 bg-white hover:border-primary-200 hover:shadow-md transition-all duration-300 group"
            >
              <div className="p-2.5 bg-primary-50 text-primary-500 rounded-xl h-fit group-hover:bg-primary-500 group-hover:text-white transition-colors duration-300">
                <TbEdit size={20} strokeWidth={2.5} />
              </div>
              <div>
                <SectionTitle as="h3" className="font-bold text-gray-800 text-[14px] mb-2 group-hover:text-primary-600 transition-colors">
                  แก้ไขรายละเอียดรถ
                </SectionTitle>
                <BodyText as="p" className="text-[12px] text-gray-500 leading-relaxed pr-2">
                  ปรับปรุงข้อมูลรุ่นย่อย สี และขนาดเครื่องยนต์ให้ถูกต้องตามใบรับรถ
                </BodyText>
              </div>
            </Link>

            <Link 
              to="/stock/vehicle-edit/chassis" 
              className="flex gap-4 p-5 rounded-[20px] border border-primary-100/50 bg-white hover:border-primary-200 hover:shadow-md transition-all duration-300 group"
            >
              <div className="p-2.5 bg-primary-50 text-primary-500 rounded-xl h-fit group-hover:bg-primary-500 group-hover:text-white transition-colors duration-300">
                <TbArrowsExchange size={20} strokeWidth={2.5} />
              </div>
              <div>
                <SectionTitle as="h3" className="font-bold text-gray-800 text-[14px] mb-2 group-hover:text-primary-600 transition-colors">
                  แก้ไขหมายเลขตัวถัง
                </SectionTitle>
                <BodyText as="p" className="text-[12px] text-gray-500 leading-relaxed pr-2">
                  เปลี่ยนหมายเลขตัวถังในกรณีที่บันทึกข้อมูลผิดพลาดจากการรับเข้าสต๊อก
                </BodyText>
              </div>
            </Link>

          </div>
        </div>

        {/* Section 2: ตรวจสอบระบบ & รายงาน */}
        <div>
          <SectionTitle as="h2" className="text-[15px] font-bold text-gray-800 mb-6">ตรวจสอบระบบ & รายงาน</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

            <Link 
              to="/stock/extras/cancel-log" 
              className="flex gap-4 p-5 rounded-[20px] border border-primary-100/50 bg-white hover:border-primary-200 hover:shadow-md transition-all duration-300 group"
            >
              <div className="p-2.5 bg-primary-50 text-primary-500 rounded-xl h-fit group-hover:bg-primary-500 group-hover:text-white transition-colors duration-300">
                <TbClipboardList size={20} strokeWidth={2.5} />
              </div>
              <div>
                <SectionTitle as="h3" className="font-bold text-gray-800 text-[14px] mb-2 group-hover:text-primary-600 transition-colors">
                  ตรวจสอบประวัติการยกเลิก
                </SectionTitle>
                <BodyText as="p" className="text-[12px] text-gray-500 leading-relaxed pr-2">
                  ตรวจสอบเหตุผลและรายละเอียดการยกเลิกบิลย้อนหลังเพื่อความโปร่งใส
                </BodyText>
              </div>
            </Link>

          </div>
        </div>

      </div>
    </div>
  );
};

export default StockExtrasHubPage;

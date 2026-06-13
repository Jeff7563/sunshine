import Swal from 'sweetalert2';
import { Alert } from './sweetalert';

export type ConfirmHeaderField = {
  label: string;
  value: string;
  fullWidth?: boolean;
};

export type ConfirmVehicleItem = {
  brand?: string;
  model_desc?: string;
  sub_model?: string;
  type_code?: string;
  chassis_no?: string;
  engine_no?: string;
  color?: string;
  manufacture_year?: number | string;
  engine_size?: number | string;
  mileage?: number;
  license_plate?: string;
  Tax_Expire_Dat?: string;
  location?: string;
  total_cost?: number;
  cost_total?: number;
  repair_total?: number;
  sale_price_vat?: number;
  tax_invoice_no?: string;
  transfer_no?: string;
  receive_condition?: string;
  remark?: string;
};

export type VehicleConfirmOptions = {
  title?: string;
  headerTitle?: string;
  headerFields: ConfirmHeaderField[];
  vehicleList: ConfirmVehicleItem[];
  confirmButtonText?: string;
  cancelButtonText?: string;
};

/**
 * ฟังก์ชันสร้างหน้าต่าง Popup ยืนยันข้อมูลแบบทางการ
 * รองรับการแบ่งหน้า (Pagination) และการติ๊กเลือกซ่อน/แสดงรถยนต์ในตาราง (Interactive Split Layout)
 * นำไปใช้ซ้ำได้กับทุกหน้า เช่น รับรถ, โอนย้าย, เบิกจ่าย
 */
export const showVehicleConfirmAlert = async ({
  title = 'ตรวจสอบและยืนยันการบันทึก',
  headerTitle = 'ข้อมูลเอกสาร',
  headerFields,
  vehicleList,
  confirmButtonText = 'ข้อมูลถูกต้อง ยืนยัน',
  cancelButtonText = 'กลับไปแก้ไข'
}: VehicleConfirmOptions) => {

  const summaryHtml = `
    <div class="text-left space-y-4 mt-4">
      <!-- Header Card -->
      <div class="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
        <h4 class="font-bold text-slate-800 text-[15px] mb-4 border-b border-slate-200 pb-2 flex items-center gap-2">
          <span class="w-1.5 h-4 bg-slate-700 rounded-sm"></span>
          ${headerTitle}
        </h4>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-4 text-[13px] text-slate-700">
          ${headerFields.map(f => `
            <div class="flex flex-col ${f.fullWidth ? 'col-span-2 md:col-span-4' : ''}">
              <span class="text-slate-400 text-[11px] mb-1">${f.label}</span> 
              <span class="font-bold">${f.value}</span>
            </div>
          `).join('')}
        </div>
      </div>
      
      <!-- Vehicles Section Split Layout -->
      <div class="flex flex-col lg:flex-row gap-4 mt-2">
        <!-- Left: Selection List -->
        <div class="bg-white p-4 rounded-lg border border-slate-200 shadow-sm w-full lg:w-[280px] shrink-0 flex flex-col max-h-[400px]">
          <h4 class="font-bold text-slate-800 text-[14px] mb-3 border-b border-slate-200 pb-2 flex justify-between items-center">
            <span>เลือกรถที่ต้องการดู</span>
            <span class="text-slate-600 bg-slate-100 px-2 py-0.5 rounded text-[11px] font-semibold">${vehicleList.length} คัน</span>
          </h4>
          <div class="mb-2 pb-2 border-b border-slate-100">
            <label class="flex items-center gap-2 text-[12px] cursor-pointer hover:bg-slate-50 p-1.5 rounded transition-colors">
              <input type="checkbox" checked class="v-chk-all rounded border-slate-300 text-primary-500 focus:ring-primary-500 cursor-pointer" onchange="
                const isChecked = this.checked;
                document.querySelectorAll('.v-chk').forEach(c => c.checked = isChecked);
                document.querySelectorAll('.v-row').forEach(r => r.style.display = isChecked ? 'table-row' : 'none');
              " />
              <span class="font-bold text-slate-700">เลือกทั้งหมด</span>
            </label>
          </div>
          <div class="overflow-y-auto flex-1 space-y-1 custom-scrollbar pr-1 min-h-[200px]">
            ${vehicleList.map((v, i) => {
              const page = Math.floor(i / 5) + 1;
              const display = page === 1 ? 'flex' : 'none';
              return `
              <label class="v-chk-item items-start gap-2 text-[11px] cursor-pointer hover:bg-slate-50 p-2 rounded border border-transparent hover:border-slate-200 transition-all" data-page="${page}" style="display: ${display};">
                <input type="checkbox" checked class="v-chk rounded border-slate-300 text-primary-500 focus:ring-primary-500 cursor-pointer mt-0.5" data-idx="${i}" onchange="
                  document.getElementById('row-${i}').style.display = this.checked ? 'table-row' : 'none';
                  if(!this.checked) document.querySelector('.v-chk-all').checked = false;
                  
                  const allChks = document.querySelectorAll('.v-chk');
                  const allChecked = Array.from(allChks).every(c => c.checked);
                  if(allChecked) document.querySelector('.v-chk-all').checked = true;
                " />
                <div class="flex-1 min-w-0">
                  <div class="font-bold text-slate-700 truncate" title="${v.brand} ${v.model_desc}">${i+1}. ${v.brand} ${v.model_desc || '-'}</div>
                  <div class="text-slate-500 font-mono text-[10px] mt-0.5">ตัวถัง: ${v.chassis_no || '-'}</div>
                </div>
              </label>
            `;}).join('')}
          </div>
          
          <!-- Pagination Controls -->
          <div class="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <button type="button" class="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-600 font-semibold disabled:opacity-40 transition-colors" id="v-prev-btn" disabled onclick="
              let cp = parseInt(document.getElementById('v-chk-page').innerText);
              if(cp > 1) { 
                cp--; 
                document.getElementById('v-chk-page').innerText = cp;
                document.querySelectorAll('.v-chk-item').forEach(el => el.style.display = (el.dataset.page == cp) ? 'flex' : 'none');
                document.getElementById('v-prev-btn').disabled = (cp <= 1);
                document.getElementById('v-next-btn').disabled = false;
              }
            ">ก่อนหน้า</button>
            
            <span class="text-slate-500 font-medium">หน้า <span id="v-chk-page">1</span> / ${Math.max(1, Math.ceil(vehicleList.length / 5))}</span>
            
            <button type="button" class="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-600 font-semibold disabled:opacity-40 transition-colors" id="v-next-btn" ${Math.ceil(vehicleList.length / 5) <= 1 ? 'disabled' : ''} onclick="
              let cp = parseInt(document.getElementById('v-chk-page').innerText);
              let max = ${Math.max(1, Math.ceil(vehicleList.length / 5))};
              if(cp < max) { 
                cp++; 
                document.getElementById('v-chk-page').innerText = cp;
                document.querySelectorAll('.v-chk-item').forEach(el => el.style.display = (el.dataset.page == cp) ? 'flex' : 'none');
                document.getElementById('v-next-btn').disabled = (cp >= max);
                document.getElementById('v-prev-btn').disabled = false;
              }
            ">ถัดไป</button>
          </div>
        </div>

        <!-- Right: Table -->
        <div class="bg-white p-0 rounded-lg border border-slate-200 shadow-sm flex-1 flex flex-col min-w-0 max-h-[400px]">
          <div class="p-4 border-b border-slate-200">
            <h4 class="font-bold text-slate-800 text-[14px] flex items-center gap-2 m-0">
              <span class="w-1.5 h-4 bg-slate-700 rounded-sm"></span>
              รายละเอียดรถ
            </h4>
          </div>
          <div class="overflow-x-auto overflow-y-auto custom-scrollbar flex-1 relative">
            <table class="w-full text-left text-[12px] text-slate-700 whitespace-nowrap min-w-[1000px] border-collapse">
              <thead class="sticky top-0 bg-slate-50 z-10 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                <tr class="text-slate-600 text-[11px]">
                  <th class="pb-2 pt-2 px-2 font-semibold rounded-tl-md">ยี่ห้อ / รุ่น / รุ่นย่อย</th>
                  <th class="pb-2 pt-2 px-2 font-semibold">เลขตัวถัง / เลขเครื่อง</th>
                  <th class="pb-2 pt-2 px-2 font-semibold">สี / ปี / CC / ไมล์</th>
                  <th class="pb-2 pt-2 px-2 font-semibold">ทะเบียน / ต่อภาษี / จอด</th>
                  <th class="pb-2 pt-2 px-2 font-semibold">ต้นทุนรวม</th>
                  <th class="pb-2 pt-2 px-2 font-semibold">ราคาขาย</th>
                  <th class="pb-2 pt-2 px-2 font-semibold">เอกสารย่อย (บิล/ย้าย)</th>
                  <th class="pb-2 pt-2 px-2 font-semibold rounded-tr-md">หมายเหตุ / สภาพ</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 bg-white">
                ${vehicleList.map((v, i) => `
                  <tr id="row-${i}" class="v-row hover:bg-slate-50 transition-colors">
                    <td class="py-2 px-3">
                      <div class="font-bold text-slate-800">${v.brand || '-'}</div>
                      <div class="text-[11px] text-slate-600">${v.model_desc || '-'}</div>
                      <div class="text-[10px] text-slate-400">${v.sub_model || '-'} | ${v.type_code || '-'}</div>
                    </td>
                    <td class="py-2 px-2">
                      <div class="font-mono font-bold text-[13px]">${v.chassis_no || '-'}</div>
                      <div class="font-mono text-slate-500 text-[11px]">${v.engine_no || '-'}</div>
                    </td>
                    <td class="py-2 px-2">
                      <div class="font-semibold">${v.color || '-'} / ปี ${v.manufacture_year || '-'}</div>
                      <div class="text-[11px] text-slate-500">${v.engine_size || '-'} CC / ${v.mileage?.toLocaleString('th-TH') || '0'} กม.</div>
                    </td>
                    <td class="py-2 px-2">
                      <div class="font-semibold text-blue-700">${v.license_plate || '-'}</div>
                      <div class="text-[11px] text-slate-500">ภาษี: ${v.Tax_Expire_Dat || '-'}</div>
                      <div class="text-[11px] text-slate-500">จุดจอด: ${v.location || '-'}</div>
                    </td>
                    <td class="py-2 px-2">
                      <div class="font-bold text-red-600">${v.total_cost ? v.total_cost.toLocaleString('th-TH') : '0'}</div>
                      <div class="text-[10px] text-slate-400">รถ: ${v.cost_total || '0'} | ซ่อม: ${v.repair_total || '0'}</div>
                    </td>
                    <td class="py-2 px-2 font-semibold text-primary-600 text-[13px]">
                      ${v.sale_price_vat ? v.sale_price_vat.toLocaleString('th-TH') : '0'}
                    </td>
                    <td class="py-2 px-2">
                      <div class="text-[11px] text-slate-600">บิล: ${v.tax_invoice_no || '-'}</div>
                      <div class="text-[11px] text-slate-600">ย้าย: ${v.transfer_no || '-'}</div>
                    </td>
                    <td class="py-2 px-2">
                      <div class="text-[11px] text-slate-600 max-w-[150px] truncate" title="${v.receive_condition || '-'}">สภาพ: ${v.receive_condition || '-'}</div>
                      <div class="text-[11px] text-slate-600 max-w-[150px] truncate" title="${v.remark || '-'}">โน้ต: ${v.remark || '-'}</div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;

  return Swal.fire({
    title,
    html: summaryHtml,
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
    cancelButtonColor: '#64748b',
    confirmButtonText,
    cancelButtonText,
    customClass: {
      popup: 'rounded-[24px] border-none shadow-2xl font-sans !w-[1100px] !max-w-[95vw]',
      title: 'text-[22px] font-black text-slate-800 tracking-tight',
      htmlContainer: 'm-0',
      confirmButton: 'rounded-xl px-6 py-3 font-bold text-[14px]',
      cancelButton: 'rounded-xl px-6 py-3 font-bold text-[14px]',
      actions: 'mt-6',
    },
  });
};

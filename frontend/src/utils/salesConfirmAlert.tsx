import Swal from 'sweetalert2';

export interface Field {
  label: string;
  value: string | number;
}

export interface Column {
  header: string;
  accessor: string;
  align?: 'left' | 'center' | 'right';
}

export interface TableData {
  title?: string;
  columns: Column[];
  data: any[];
}

export interface SummaryItem {
  label: string;
  value: string | number;
  isTotal?: boolean;
  colorClass?: string;
}

export interface SalesConfirmAlertOptions {
  title: string;
  headerTitle?: string;
  headerFields?: Field[];
  tables?: TableData[];
  summaryItems?: SummaryItem[];
  note?: string;
}

const generateHtml = (options: SalesConfirmAlertOptions) => {
  let html = '<div class="text-left text-sm space-y-4 font-sans">';
  
  if (options.headerTitle) {
    html += `<h3 class="font-bold text-lg border-b pb-2">${options.headerTitle}</h3>`;
  }

  if (options.headerFields && options.headerFields.length > 0) {
    html += '<div class="grid grid-cols-2 gap-2">';
    options.headerFields.forEach(f => {
      html += `
        <div class="flex flex-col">
          <span class="text-xs text-gray-500">${f.label}</span>
          <span class="font-medium text-gray-900">${f.value}</span>
        </div>
      `;
    });
    html += '</div>';
  }

  if (options.tables) {
    options.tables.forEach(tbl => {
      html += '<div class="space-y-2 mt-4">';
      if (tbl.title) {
        html += `<h4 class="font-bold text-md">${tbl.title}</h4>`;
      }
      html += `
        <div class="overflow-x-auto">
          <table class="w-full text-xs border border-gray-200">
            <thead class="bg-gray-50 border-b border-gray-200">
              <tr>
      `;
      tbl.columns.forEach(col => {
        html += `<th class="px-2 py-1 text-${col.align || 'left'}">${col.header}</th>`;
      });
      html += `
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
      `;
      tbl.data.forEach(row => {
        html += '<tr>';
        tbl.columns.forEach(col => {
          html += `<td class="px-2 py-1 text-${col.align || 'left'}">${row[col.accessor]}</td>`;
        });
        html += '</tr>';
      });
      html += `
            </tbody>
          </table>
        </div>
      </div>`;
    });
  }

  if (options.summaryItems && options.summaryItems.length > 0) {
    html += '<div class="space-y-1 pt-4 mt-4 border-t border-gray-200">';
    options.summaryItems.forEach(s => {
      const val = typeof s.value === 'number' ? s.value.toLocaleString('th-TH', {minimumFractionDigits: 2}) : s.value;
      const fontCls = s.isTotal ? 'font-bold text-base' : 'text-sm';
      const colCls = s.colorClass || 'text-gray-800';
      html += `
        <div class="flex justify-between ${fontCls} ${colCls}">
          <span>${s.label}</span>
          <span>${val}</span>
        </div>
      `;
    });
    html += '</div>';
  }

  if (options.note) {
    html += `
      <div class="mt-4 p-2 bg-yellow-50 text-yellow-800 rounded text-xs border border-yellow-200">
        ${options.note}
      </div>
    `;
  }

  html += '</div>';
  return html;
};

export const showSalesConfirmAlert = async (options: SalesConfirmAlertOptions) => {
  return Swal.fire({
    title: options.title,
    html: generateHtml(options),
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: '#2563eb',
    cancelButtonColor: '#9ca3af',
    confirmButtonText: 'ยืนยัน',
    cancelButtonText: 'ยกเลิก',
    width: '600px',
    customClass: {
      popup: 'rounded-xl',
      title: 'text-lg font-bold'
    }
  });
};

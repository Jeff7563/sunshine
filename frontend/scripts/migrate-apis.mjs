import fs from 'fs';
import path from 'path';

const root = path.resolve('src');

const copies = [
  {
    from: 'features/inquiry/inquiry-by-conditions/services/inquiryApi.ts',
    to: 'regionAPI/st/st_inquiry_by_conditions/api.ts',
    replace: [["from '../../types'", "from '@/features/inquiry/types'"]],
  },
  {
    from: 'features/inquiry/inquiry-vehicle-stock/services/vehicleStockInquiryApi.ts',
    to: 'regionAPI/st/st_inquiry_vehicle_stock/api.ts',
    replace: [
      ["from '../../types'", "from '@/features/inquiry/types'"],
      ["from '../types'", "from '@/features/inquiry/inquiry-vehicle-stock/types'"],
    ],
  },
  {
    from: 'features/inquiry/inquiry-sellable-stock/services/inquirySellableStockApi.ts',
    to: 'regionAPI/st/st_inquiry_sellable_stock/api.ts',
    replace: [["from '../types'", "from '@/features/inquiry/inquiry-sellable-stock/types'"]],
  },
  {
    from: 'features/inquiry/stock-on-date/services/stockOnDateApi.ts',
    to: 'regionAPI/st/st_inquiry_stock_on_date/api.ts',
    replace: [["from '../types'", "from '@/features/inquiry/stock-on-date/types'"]],
  },
  {
    from: 'features/inquiry/inquiry-by-receiving-date/services/inquiryByReceivingDateApi.ts',
    to: 'regionAPI/st/st_inquiry_by_receiving_date/api.ts',
    replace: [["from '../types'", "from '@/features/inquiry/inquiry-by-receiving-date/types'"]],
  },
  {
    from: 'features/inquiry/inquiry-in-transit/services/inquiryInTransitApi.ts',
    to: 'regionAPI/st/st_inquiry_in_transit/api.ts',
    replace: [
      [
        "from '../hooks/useInquiryInTransit'",
        "from '@/features/inquiry/inquiry-in-transit/hooks/useInquiryInTransit'",
      ],
    ],
  },
  {
    from: 'features/menu/services/menuManagementApi.ts',
    to: 'regionAPI/rbac/menu_management/api.ts',
    replace: [["from '../types'", "from './types'"]],
  },
  {
    from: 'features/motorcycles/services/motorcyclesApi.ts',
    to: 'regionAPI/pd/pd_motorcycles/api.ts',
    replace: [["from '../types'", "from './types'"]],
  },
];

for (const { from, to, replace } of copies) {
  const srcPath = path.join(root, from);
  const destPath = path.join(root, to);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  let content = fs.readFileSync(srcPath, 'utf8');
  for (const [a, b] of replace) content = content.split(a).join(b);
  fs.writeFileSync(destPath, content);
  const indexPath = path.join(path.dirname(destPath), 'index.ts');
  const exportName = path.basename(destPath, '.ts');
  fs.writeFileSync(indexPath, `export * from './${exportName}';\n`);
  console.log('copied', to);
}

// menu types
const menuTypes = `export type { Menu, CreateMenuRequest, UpdateMenuRequest } from '@/features/menu/types';
export type { MenuModule } from './api';
`;
fs.writeFileSync(path.join(root, 'regionAPI/rbac/menu_management/types.ts'), menuTypes);

// motorcycles types - re-export from feature
fs.writeFileSync(
  path.join(root, 'regionAPI/pd/pd_motorcycles/types.ts'),
  "export type * from '@/features/motorcycles/types';\n",
);
fs.writeFileSync(path.join(root, 'regionAPI/pd/pd_motorcycles/index.ts'), "export * from './api';\nexport * from './types';\n");

console.log('done');

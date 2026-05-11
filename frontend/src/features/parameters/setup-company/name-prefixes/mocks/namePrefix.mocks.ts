import type { NamePrefix, NamePrefixFormData } from '../types';

export const NAME_PREFIX_MOCK_DATA: NamePrefix[] = [
  { id: 1, prefixCode: '01', prefixName: 'นาย'    },
  { id: 2, prefixCode: '02', prefixName: 'นาง'    },
  { id: 3, prefixCode: '03', prefixName: 'นางสาว' },
  { id: 4, prefixCode: '04', prefixName: 'ดร.'    },
  { id: 5, prefixCode: '05', prefixName: 'ผศ.'    },
  { id: 6, prefixCode: '06', prefixName: 'รศ.'    },
  { id: 7, prefixCode: '07', prefixName: 'ศ.'     },
];

export const NAME_PREFIX_INITIAL_FORM: NamePrefixFormData = {
  prefixCode: '',
  prefixName: '',
};

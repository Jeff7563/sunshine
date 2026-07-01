export type {
  SlOtherWorkFormData as OtherWorkFormData,
  SlOtherWorkRecord as OtherWorkResult,
  SlOtherWorkRecord as OtherWorkItem,
} from '@/regionAPI/sl/sl_other_work/types';

export type OptionType = 'Y' | 'A';

export interface OptionChoice {
  value: OptionType;
  label: string;
  description: string;
}

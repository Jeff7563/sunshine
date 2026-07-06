export { default as ActivitiesPage } from './pages/ActivitiesPage';
export { useSlActivity as useActivity } from '@/regionAPI/sl/sl_activity';
export type { SlActivityRecord as ActivityResult, SlActivityUpsertPayload as ActivityFormData } from '@/regionAPI/sl/sl_activity/types';
export type { SlActivityRecord as ActivityItem } from '@/regionAPI/sl/sl_activity/types';

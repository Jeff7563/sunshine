import type { IconType } from 'react-icons';

export type SalesCategory = 'cash' | 'finance' | 'hire_purchase' | 'wholesale';

export interface SalesHistoryRecord {
	id: number;
	docNo: string;
	soldDate: string;
	customerName: string;
	vehicleModel: string;
	branch: string;
	amount: number;
	category: SalesCategory;
}

export interface SalesCategoryCard {
	key: SalesCategory;
	label: string;
	title: string;
	icon: IconType;
	description: string;
}

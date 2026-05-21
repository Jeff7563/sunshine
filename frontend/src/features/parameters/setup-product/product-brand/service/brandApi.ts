import type {
	BrandApiPayload,
	BrandFormData,
	BrandItem,
} from '../types';
import { pdProductBrandAPI } from '@/regionAPI/pd';

const mapPayloadToApi = (form: BrandFormData, _categoryId: number): BrandApiPayload => ({
	name: form.brand_name,
	code: '',
	remark: form.remark,
	is_active: form.is_active,
});

export const brandApi = {
	getAll: async (): Promise<BrandItem[]> => {
		const data = await pdProductBrandAPI.listBrands();
		return data.map((item) => ({
			id: item.id,
			brand_id: item.id,
			brand_name: item.name,
			remark: '',
			isActive: true,
			is_active: true,
		}));
	},

	getById: async (id: number): Promise<BrandItem> => {
		const row = await pdProductBrandAPI.getBrandById(id);
		return {
			id: row.id,
			brand_id: row.id,
			brand_name: row.name,
			remark: '',
			isActive: true,
			is_active: true,
		};
	},

	create: async (form: BrandFormData, categoryId: number): Promise<BrandItem> => {
		const payload = mapPayloadToApi(form, categoryId);
		const row = await pdProductBrandAPI.createBrand(payload);
		return {
			id: row.id,
			brand_id: row.id,
			brand_name: row.name,
			remark: form.remark,
			isActive: form.is_active,
			is_active: form.is_active,
		};
	},

	update: async (id: number, form: BrandFormData, categoryId: number): Promise<BrandItem> => {
		const payload = mapPayloadToApi(form, categoryId);
		const row = await pdProductBrandAPI.updateBrand(id, payload);
		return {
			id: row.id,
			brand_id: row.id,
			brand_name: row.name,
			remark: form.remark,
			isActive: form.is_active,
			is_active: form.is_active,
		};
	},

	delete: async (id: number): Promise<void> => {
		await pdProductBrandAPI.deleteBrand(id);
	},
};

export default brandApi;



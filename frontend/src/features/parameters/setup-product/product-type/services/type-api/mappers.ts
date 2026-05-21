import type {
  ProductTypeApiPayload,
  ProductTypeApiResponse,
  ProductTypeFormData,
  ProductTypeItem,
} from '../../types';

const mapTypeFromApi = (item: ProductTypeApiResponse): ProductTypeItem => ({
  id: item.category_id,
  category_id: item.category_id,
  category_name: item.category_name,
  remark: item.remark ?? '',
  is_active: item.is_active,
});

const mapPayloadToApi = (form: ProductTypeFormData): ProductTypeApiPayload => ({
  category_name: form.category_name,
  remark: form.remark,
  is_active: form.is_active,
});

export { mapPayloadToApi, mapTypeFromApi };

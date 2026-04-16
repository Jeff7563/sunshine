// Motorcycles Feature API Service
import { motorcyclesAPI as baseMotorcyclesAPI } from '../../services/api';
import type {
  Motorcycle,
  MotorcycleModel,
  MotorcycleBrand,
  MotorcycleType,
  MotorcycleColer,
  MotorcycleFormData,
  MotorcycleSearchParams,
} from '../types';

export const motorcyclesAPI = {
  /**
   * Get all motorcycles
   */
  getAll: async (params?: MotorcycleSearchParams): Promise<Motorcycle[]> => {
    return baseMotorcyclesAPI.getAll();
  },

  /**
   * Get motorcycle by ID
   */
  getById: async (id: number): Promise<Motorcycle> => {
    return baseMotorcyclesAPI.getById(id);
  },

  /**
   * Create new motorcycle
   */
  create: async (data: MotorcycleFormData): Promise<Motorcycle> => {
    return baseMotorcyclesAPI.create(data);
  },

  /**
   * Update motorcycle
   */
  update: async (id: number, data: Partial<MotorcycleFormData>): Promise<Motorcycle> => {
    return baseMotorcyclesAPI.update(id, data);
  },

  /**
   * Delete motorcycle
   */
  delete: async (id: number): Promise<void> => {
    return baseMotorcyclesAPI.delete(id);
  },

  // Motorcycle Categories

  /**
   * Get all brands
   */
  getBrands: async (): Promise<MotorcycleBrand[]> => {
    return baseMotorcyclesAPI.getBrands();
  },

  /**
   * Get all types
   */
  getTypes: async (): Promise<MotorcycleType[]> => {
    return baseMotorcyclesAPI.getTypes();
  },

  /**
   * Get all grades
   */
  getGrades: async () => {
    return baseMotorcyclesAPI.getGrades();
  },

  /**
   * Get all colors
   */
  getColors: async (): Promise<MotorcycleColer[]> => {
    return baseMotorcyclesAPI.getColors();
  },

  /**
   * Get all models
   */
  getModels: async (): Promise<MotorcycleModel[]> => {
    return baseMotorcyclesAPI.getModels();
  },

  /**
   * Create brand
   */
  createBrand: async (data: { brand_name: string }): Promise<MotorcycleBrand> => {
    return baseMotorcyclesAPI.createBrand(data);
  },

  /**
   * Update brand
   */
  updateBrand: async (id: number, data: { brand_name: string }): Promise<MotorcycleBrand> => {
    return baseMotorcyclesAPI.updateBrand(id, data);
  },

  /**
   * Delete brand
   */
  deleteBrand: async (id: number): Promise<void> => {
    return baseMotorcyclesAPI.deleteBrand(id);
  },

  /**
   * Create type
   */
  createType: async (data: { type_name: string }): Promise<MotorcycleType> => {
    return baseMotorcyclesAPI.createType(data);
  },

  /**
   * Update type
   */
  updateType: async (id: number, data: { type_name: string }): Promise<MotorcycleType> => {
    return baseMotorcyclesAPI.updateType(id, data);
  },

  /**
   * Delete type
   */
  deleteType: async (id: number): Promise<void> => {
    return baseMotorcyclesAPI.deleteType(id);
  },

  /**
   * Create model
   */
  createModel: async (data: { model_name: string; brand_id: number }): Promise<MotorcycleModel> => {
    return baseMotorcyclesAPI.createModel(data);
  },

  /**
   * Update model
   */
  updateModel: async (id: number, data: { model_name: string }): Promise<MotorcycleModel> => {
    return baseMotorcyclesAPI.updateModel(id, data);
  },

  /**
   * Delete model
   */
  deleteModel: async (id: number): Promise<void> => {
    return baseMotorcyclesAPI.deleteModel(id);
  },
};

export default motorcyclesAPI;
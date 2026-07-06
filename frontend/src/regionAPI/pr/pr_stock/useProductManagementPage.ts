import { useMemo, useState, useCallback } from 'react';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';

export interface ProductFormData {
  productCode: string;
  productName: string;
  productNameEn?: string;
  category: string;
  subcategory?: string;
  brand?: string;
  model?: string;
  unit: string;
  barcode?: string;
  description?: string;
  minStock: number;
  maxStock: number;
  reorderPoint: number;
  standardCost: number;
  sellPrice: number;
  isActive: boolean;
  imageUrl?: string;
}

export interface ProductRecord {
  id: number;
  productCode: string;
  productName: string;
  category: string;
  unit: string;
  currentStock: number;
  standardCost: number;
  sellPrice: number;
  isActive: boolean;
  lastUpdated: string;
}

export interface ProductFilter {
  search?: string;
  category?: string;
  isActive?: boolean;
  hasStock?: boolean;
}

export const useProductManagementPage = () => {
  const { items: branches, loading: branchLoading } = useSetupBranch();
  const { items: warehouses, loading: warehouseLoading } = useSetupWarehouse();

  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [filters, setFilters] = useState<ProductFilter>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async (newFilters?: ProductFilter) => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call
      if (newFilters) {
        setFilters(newFilters);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('ไม่สามารถดึงข้อมูลสินค้าได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const createProduct = useCallback(async (form: ProductFormData) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      const newProduct: ProductRecord = {
        id: Date.now(),
        productCode: form.productCode,
        productName: form.productName,
        category: form.category,
        unit: form.unit,
        currentStock: 0,
        standardCost: form.standardCost,
        sellPrice: form.sellPrice,
        isActive: form.isActive,
        lastUpdated: new Date().toISOString(),
      };
      setProducts(prev => [newProduct, ...prev]);
      return newProduct;
    } catch (err) {
      console.error('Error creating product:', err);
      throw err;
    }
  }, []);

  const updateProduct = useCallback(async (id: number, form: ProductFormData) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setProducts(prev => prev.map(p => p.id === id ? {
        ...p,
        productCode: form.productCode,
        productName: form.productName,
        category: form.category,
        unit: form.unit,
        standardCost: form.standardCost,
        sellPrice: form.sellPrice,
        isActive: form.isActive,
        lastUpdated: new Date().toISOString(),
      } : p));
    } catch (err) {
      console.error('Error updating product:', err);
      throw err;
    }
  }, []);

  const deleteProduct = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      console.error('Error deleting product:', err);
      throw err;
    }
  }, []);

  const toggleProductStatus = useCallback(async (id: number) => {
    setError(null);
    try {
      // TODO: Replace with actual API call
      setProducts(prev => prev.map(p => p.id === id ? {
        ...p,
        isActive: !p.isActive,
        lastUpdated: new Date().toISOString(),
      } : p));
    } catch (err) {
      console.error('Error toggling product status:', err);
      throw err;
    }
  }, []);

  const masterDataLoading = useMemo(() => 
    branchLoading || warehouseLoading,
    [branchLoading, warehouseLoading]
  );

  return {
    products,
    filters,
    loading,
    error,
    masterDataLoading,
    branches: branches || [],
    warehouses: warehouses || [],
    refetch: fetchProducts,
    setFilters,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleProductStatus,
  } as const;
};

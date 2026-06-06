import { useState, useCallback } from 'react';
import type { DocumentCategory, Document, AddCategoryForm, AddDocumentForm, CategoryOption } from '../types';

const INITIAL_CATEGORIES: DocumentCategory[] = [
  {
    id: '1',
    name: 'เอกสารขาย',
    description: 'เอกสารที่เกี่ยวข้องกับการขายสินค้า',
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: '2',
    name: 'เอกสารซื้อ',
    description: 'เอกสารที่เกี่ยวข้องกับการซื้อสินค้า',
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: '3',
    name: 'เอกสารคลังสินค้า',
    description: 'เอกสารที่เกี่ยวข้องกับการจัดการคลังสินค้า',
    isActive: true,
    createdAt: new Date(),
  },
];

const INITIAL_DOCUMENTS: Document[] = [
  {
    id: '1',
    categoryId: '1',
    documentName: 'ใบสั่งขายสินค้า',
    documentCode: 'SO',
    description: 'เอกสารสำหรับออกใบสั่งขายสินค้า',
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: '2',
    categoryId: '1',
    documentName: 'ใบวางบิล',
    documentCode: 'INV',
    description: 'เอกสารสำหรับออกใบวางบิล',
    isActive: true,
    createdAt: new Date(),
  },
];

export const useDocumentManagement = () => {
  const [categories, setCategories] = useState<DocumentCategory[]>(INITIAL_CATEGORIES);
  const [documents, setDocuments] = useState<Document[]>(INITIAL_DOCUMENTS);

  // Get categories as options for select field
  const getCategoryOptions = useCallback((): CategoryOption[] => {
    return categories
      .filter((cat) => cat.isActive)
      .map((cat) => ({
        value: cat.id,
        label: cat.name,
      }));
  }, [categories]);

  // Add new category
  const addCategory = useCallback((form: AddCategoryForm) => {
    const newCategory: DocumentCategory = {
      id: Date.now().toString(),
      name: form.name,
      description: form.description,
      isActive: form.isActive,
      createdAt: new Date(),
    };
    setCategories((prev) => [...prev, newCategory]);
    return newCategory;
  }, []);

  // Add new document
  const addDocument = useCallback((form: AddDocumentForm) => {
    const newDocument: Document = {
      id: Date.now().toString(),
      categoryId: form.categoryId,
      documentName: form.documentName,
      documentCode: form.documentCode,
      description: form.description,
      isActive: form.isActive,
      createdAt: new Date(),
    };
    setDocuments((prev) => [...prev, newDocument]);
    return newDocument;
  }, []);

  // Get category name by id
  const getCategoryName = useCallback(
    (categoryId: string): string => {
      const category = categories.find((cat) => cat.id === categoryId);
      return category?.name || '-';
    },
    [categories]
  );

  return {
    categories,
    documents,
    getCategoryOptions,
    addCategory,
    addDocument,
    getCategoryName,
  };
};

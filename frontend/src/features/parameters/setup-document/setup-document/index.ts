// Document Setup Feature - Main exports

export { default } from './pages/AddDocumentPage';

// Types
export type {
  DocumentCategory,
  Document,
  AddCategoryForm as AddCategoryFormData,
  AddDocumentForm as AddDocumentFormData,
  CategoryOption,
} from './types';

// Hooks
export { useDocumentManagement } from './hooks/useDocumentManagement';

// Components
export { default as AddCategoryForm } from './components/AddCategoryForm';
export { default as AddDocumentForm } from './components/AddDocumentForm';
export { default as CategoryList } from './components/CategoryList';
export { default as DocumentList } from './components/DocumentList';

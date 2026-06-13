import { TbFolder, TbTrash, TbEdit } from 'react-icons/tb';
import { BodyText } from '../../../../../components/data-display/Typography';
import type { DocumentCategory } from '../types';

interface CategoryListProps {
  categories: DocumentCategory[];
}

const CategoryList: React.FC<CategoryListProps> = ({ categories }) => {
  if (categories.length === 0) {
    return (
      <div className="text-center py-12">
        <BodyText className="text-gray-400">ไม่พบข้อมูลหมวดหมู่เอกสาร</BodyText>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {categories.map((category) => (
        <div
          key={category.id}
          className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all group"
        >
          <div className="p-2.5 bg-primary-100 text-primary-600 rounded-lg shrink-0">
            <TbFolder size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <BodyText className="text-sm font-semibold text-gray-900 truncate">
              {category.name}
            </BodyText>
            {category.description && (
              <BodyText className="text-xs text-gray-500 mt-0.5 truncate">
                {category.description}
              </BodyText>
            )}
          </div>
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-100 rounded-lg transition-colors"
              title="แก้ไข"
            >
              <TbEdit size={16} />
            </button>
            <button
              type="button"
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-colors"
              title="ลบ"
            >
              <TbTrash size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CategoryList;

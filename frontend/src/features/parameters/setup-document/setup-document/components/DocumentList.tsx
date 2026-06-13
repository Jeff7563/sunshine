import { TbFileText, TbTrash, TbEdit } from 'react-icons/tb';
import { BodyText } from '../../../../../components/data-display/Typography';
import type { Document } from '../types';

interface DocumentListProps {
  documents: Document[];
  getCategoryName: (categoryId: string) => string;
}

const DocumentList: React.FC<DocumentListProps> = ({ documents, getCategoryName }) => {
  if (documents.length === 0) {
    return (
      <div className="text-center py-12">
        <BodyText className="text-gray-400">ไม่พบข้อมูลเอกสาร</BodyText>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {documents.map((document) => (
        <div
          key={document.id}
          className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all group"
        >
          <div className="p-2.5 bg-blue-100 text-blue-600 rounded-lg shrink-0">
            <TbFileText size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <BodyText className="text-sm font-semibold text-gray-900 truncate">
                {document.documentName}
              </BodyText>
              {document.documentCode && (
                <span className="px-2 py-0.5 bg-primary-100 text-primary-700 text-xs font-semibold rounded-full shrink-0">
                  {document.documentCode}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <BodyText className="text-xs text-gray-500">
                หมวดหมู่: {getCategoryName(document.categoryId)}
              </BodyText>
              {document.description && (
                <>
                  <span className="text-gray-300">•</span>
                  <BodyText className="text-xs text-gray-500 truncate">
                    {document.description}
                  </BodyText>
                </>
              )}
            </div>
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

export default DocumentList;

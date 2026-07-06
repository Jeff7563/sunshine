import React from 'react';
import { FALLBACK_BRANCH_CODE, FALLBACK_DOCUMENT_CODE } from '@/regionAPI/doc/doc_number_setup/constants';
import type { DocumentCode, FormatConfig } from '@/regionAPI/doc/doc_number_setup/types';
import { buildRunningPreview } from '@/regionAPI/doc/doc_number_setup/utils/numberFormat';
import { normalizeDocumentCode } from '@/regionAPI/doc/doc_number_setup/utils/validation';
import { useAuth } from '@/regionAPI/auth/useAuth';

interface DocumentCodesTableProps {
  activeTabLabel: string;
  activeDocumentCodes: DocumentCode[];
  formatConfig: FormatConfig;
  onCodeChange: (id: number, newCode: string) => void;
  onToggleRun: (id: number) => void;
}

const DocumentCodesTable: React.FC<DocumentCodesTableProps> = ({
  activeTabLabel,
  activeDocumentCodes,
  formatConfig,
  onCodeChange,
  onToggleRun,
}) => {
  const { account } = useAuth();
  
  let resolvedBranch = account?.branch_code;
  if (!resolvedBranch) resolvedBranch = 'BRANCH';

  return (
    <div className="bg-[#fdfdfd] p-6">
      <div className="mx-auto max-w-5xl rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3">
          <p className="text-sm font-semibold text-gray-600">
            หมวด: <span className="text-primary-500">{activeTabLabel}</span>
          </p>
          
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
                <th className="px-5 pb-3 pt-4 font-semibold">ชื่อรายการเอกสาร</th>
                <th className="w-24 pb-3 pt-4 text-center font-semibold">รหัส</th>
                <th className="pb-3 pt-4 text-center font-semibold">ตัวอย่างรหัสเอกสาร</th>
                <th className="w-24 pb-3 pt-4 text-center font-semibold">Run</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {activeDocumentCodes.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-primary-50/30">
                  <td className="px-5 py-3 text-sm font-medium text-gray-700">{item.label}</td>
                  <td className="py-3 text-center">
                    <input
                      type="text"
                      value={item.code}
                      onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                        onCodeChange(item.id, normalizeDocumentCode(event.target.value))
                      }
                      maxLength={2}
                      className="w-12 rounded border border-gray-300 p-1 text-center text-sm font-normal text-primary-500 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-primary-500"
                    />
                  </td>
                  <td className="py-3 text-center">
                    <span
                      className={`inline-block rounded-md px-3 py-1 font-mono text-xs font-semibold tracking-wider ${
                        item.run
                          ? 'bg-primary-50 text-primary-700'
                          : 'bg-gray-100 text-gray-400 line-through'
                      }`}
                    >
                      {buildRunningPreview({
                        branchCode: resolvedBranch || FALLBACK_BRANCH_CODE,
                        docCode: item.code || FALLBACK_DOCUMENT_CODE,
                        separator: formatConfig.separator,
                        yearFormat: formatConfig.yearFormat,
                        includeMonth: formatConfig.includeMonth,
                        runningDigits: formatConfig.runningDigits,
                      })}
                    </span>
                  </td>
                  <td className="py-3 text-center">
                    <button
                      type="button"
                      onClick={() => onToggleRun(item.id)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                        item.run ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                      aria-label={`toggle run for ${item.label}`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          item.run ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                      <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] font-bold uppercase text-white">
                        {item.run ? (
                          <span className="ml-[-18px]">Y</span>
                        ) : (
                          <span className="ml-[18px]">N</span>
                        )}
                      </span>
                    </button>
                  </td>
                </tr>
              ))}
              {activeDocumentCodes.length === 0 && (
                <tr>
                  <td className="py-6 text-center text-sm text-gray-500" colSpan={4}>
                    ยังไม่มีข้อมูลเอกสารสำหรับหมวดนี้
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DocumentCodesTable;

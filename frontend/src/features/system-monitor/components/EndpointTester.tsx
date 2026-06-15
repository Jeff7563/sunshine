import { SectionTitle, BodyText } from '@/components';
import React from 'react';
import { FaShieldAlt, FaExclamationCircle, FaSearch, FaSyncAlt, FaFlask } from 'react-icons/fa';

interface EndpointTesterProps {
  subModuleId: string;
  subModule: {
    name: string;
    description: string;
    endpoints: Array<{
      method: string;
      url: string;
      sampleData?: any;
    }>;
  };
  testResults: Record<string, {
    status: number | string;
    loading: boolean;
    response?: any;
    requestBody?: string;
  }>;
  expandedEndpoint: string | null;
  setExpandedEndpoint: (id: string | null) => void;
  setSearchTerm: (term: string) => void;
  testEndpoint: (method: string, url: string, id: string, body?: string) => void;
  getLatestRequestData: (url: string) => string | null;
  setTestResults: React.Dispatch<React.SetStateAction<any>>;
}

const getMethodClass = (method: string) => {
  if (method === 'GET') return 'bg-green-100 text-green-700';
  if (method === 'POST') return 'bg-blue-100 text-blue-700';
  if (method === 'PUT') return 'bg-primary-100 text-primary-700';
  return 'bg-red-100 text-red-700';
};

const getStatusClass = (status?: number | string) => {
  if (status === 200) return 'bg-green-50/50 border-green-200 text-green-800';
  if (status) return 'bg-red-50/50 border-red-200 text-red-800';
  return 'bg-white border-gray-200 text-gray-400 italic';
};

const EndpointTester: React.FC<EndpointTesterProps> = ({
  subModuleId,
  subModule,
  testResults,
  expandedEndpoint,
  setExpandedEndpoint,
  setSearchTerm,
  testEndpoint,
  getLatestRequestData,
  setTestResults
}) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-fade-in">
      <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
        <div>
          <SectionTitle className="text-xl font-bold text-gray-800">{subModule.name}</SectionTitle>
          <p className="text-sm font-medium text-gray-500 mt-1">{subModule.description}</p>
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        {subModule.endpoints.map(ep => {
          const epId = `${subModuleId}-${ep.method}-${ep.url}`;
          const isExpanded = expandedEndpoint === epId;
          const result = testResults[epId];

          return (
            <div key={epId} className="transition-all hover:bg-gray-50/30">
              <button
                type="button"
                onClick={() => setExpandedEndpoint(isExpanded ? null : epId)}
                className="w-full text-left p-4 flex items-center justify-between cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500 bg-transparent border-none hover:bg-gray-50/50 transition-all"
              >
                <div className="flex items-center gap-4">
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black w-16 text-center ${getMethodClass(ep.method)}`}>
                    {ep.method}
                  </span>
                  <p className="font-mono text-sm font-semibold text-gray-800">{ep.url}</p>
                </div>
                <div className="flex items-center gap-4">
                  {result?.status && (
                    <span className={`text-xs font-bold flex items-center gap-1 ${result.status === 200 ? 'text-green-600' : 'text-red-600'}`}>
                      {result.status === 200 ? <FaShieldAlt /> : <FaExclamationCircle />}
                      {result.status}
                    </span>
                  )}
                  <div className="flex bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                    <button
                      onClick={(e) => { e.stopPropagation(); setSearchTerm(ep.url); }}
                      className="p-2 hover:bg-gray-50 text-gray-400 border-r border-gray-100"
                    >
                      <FaSearch className="text-[10px]" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const body = testResults[epId]?.requestBody || (getLatestRequestData(ep.url) || JSON.stringify(ep.sampleData || {}, null, 2));
                        testEndpoint(ep.method, ep.url, epId, body);
                      }}
                      className="p-2 hover:bg-primary-50 text-primary-500"
                    >
                      <FaSyncAlt className={`text-[10px] ${result?.loading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>
              </button>

              {isExpanded && (
                <div className="px-6 pb-6 pt-2 bg-gray-50/50 border-t border-gray-100 animate-fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <BodyText as="h5" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Interactive Payload</BodyText>
                      {ep.method === 'GET' ? (
                        <div className="p-8 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400 italic bg-white">
                          <FaSearch className="mb-2 opacity-30" />
                          <p className="text-[10px] font-bold uppercase tracking-widest text-center">No Body Required</p>
                        </div>
                      ) : (
                        <textarea
                          value={testResults[epId]?.requestBody ?? (getLatestRequestData(ep.url) || JSON.stringify(ep.sampleData || {}, null, 2))}
                          onChange={(e) => setTestResults((prev: any) => ({ ...prev, [epId]: { ...prev[epId], requestBody: e.target.value } }))}
                          rows={Math.max(8, (testResults[epId]?.requestBody ?? (getLatestRequestData(ep.url) || JSON.stringify(ep.sampleData || {}, null, 2))).split('\n').length)}
                          className="w-full bg-white p-4 rounded-xl border border-gray-200 font-mono text-xs font-normal outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-300 resize-none"
                        />
                      )}
                    </div>

                    <div className="space-y-3">
                      <BodyText as="h5" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Response Diagnostic</BodyText>
                      <div className={`p-4 rounded-xl border min-h-[160px] font-mono text-xs font-bold transition-all ${getStatusClass(result?.status)}`}>
                        {(() => {
                          if (result?.loading) {
                            return (
                              <div className="flex items-center justify-center h-full py-8">
                                <FaSyncAlt className="animate-spin text-2xl text-primary-400" />
                              </div>
                            );
                          }
                          if (result?.response) {
                            return <pre className="whitespace-pre-wrap">{JSON.stringify(result.response, null, 2)}</pre>;
                          }
                          return (
                            <div className="flex flex-col items-center justify-center h-full py-8 gap-2 opacity-40 text-center">
                              <FaFlask className="text-2xl" />
                              <p>Ready to Test</p>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EndpointTester;

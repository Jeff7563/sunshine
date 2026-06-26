import React, { useState, useMemo } from 'react';
import { X, Search, ListTree, FolderOpen, FileText, ChevronDown, ChevronRight, MoreVertical, AlertTriangle, Copy, PanelLeft, ChevronsUpDown, FoldVertical, Settings2, CheckSquare, Square } from 'lucide-react';
import { Typography } from './AuditLogsTypography';
import { StatusBadge } from './AuditLogsStatusBadge';

export const PayloadInspectionModal = ({ log, onClose }: any) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [collapsedFiles, setCollapsedFiles] = useState<Record<string, boolean>>({});
  const [showPreferences, setShowPreferences] = useState(false);
  const [viewMode, setViewMode] = useState<'inline' | 'side-by-side'>('inline');
  const [showWhitespace, setShowWhitespace] = useState(true);
  const [showOneFile, setShowOneFile] = useState(false);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const totalFiles = log.details?.files?.length || 0;
  const totalAdded = log.details?.files?.reduce((acc: number, f: any) => acc + f.stats.added, 0) || 0;
  const totalRemoved = log.details?.files?.reduce((acc: number, f: any) => acc + f.stats.removed, 0) || 0;

  const filteredFiles = useMemo(() => {
    if (!log.details?.files) return [];
    if (!searchTerm) return log.details.files;
    return log.details.files.filter((f: any) => 
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      f.path.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [log, searchTerm]);

  const groupedFiles = useMemo(() => {
    return filteredFiles.reduce((acc: any, file: any) => {
      acc[file.path] = acc[file.path] || [];
      acc[file.path].push(file);
      return acc;
    }, {});
  }, [filteredFiles]);

  const handleScrollTo = (fileId: string) => {
    setActiveFileId(fileId);
    setCollapsedFiles(prev => ({ ...prev, [fileId]: false }));
    if (!showOneFile) {
      const el = document.getElementById(`diff-${fileId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleAllFiles = (collapse: boolean) => {
    const newState: Record<string, boolean> = {};
    filteredFiles.forEach((f: any) => newState[f.id] = collapse);
    setCollapsedFiles(newState);
    showToast(collapse ? 'ยุบไฟล์ทั้งหมดแล้ว' : 'ขยายไฟล์ทั้งหมดแล้ว');
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-zinc-900/40 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={onClose}></div>
      <div className="bg-white border border-zinc-200 shadow-2xl rounded-lg w-full max-w-6xl h-[90vh] flex flex-col relative z-10 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-200 bg-zinc-50">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Typography variant="h2" weight="semibold">ตรวจสอบข้อมูล (Payload inspection)</Typography>
              <span className="font-mono text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded text-xs border border-primary-200">{log.id}</span>
            </div>
            <Typography variant="caption" color="text-zinc-500" className="mt-1">
              ดำเนินการโดย <strong className="text-zinc-900">{log.user}</strong> เมื่อ {new Date(log.timestamp).toLocaleString('th-TH')}
            </Typography>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={onClose} className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200 p-1.5 rounded transition-all" title="ปิด">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Info Bar */}
        <div className="px-4 py-3 border-b border-zinc-200 flex flex-wrap gap-x-8 gap-y-3 text-sm bg-white">
          <div className="flex flex-col gap-1"><span className="text-zinc-500 text-xs uppercase tracking-wider">โมดูล (Module)</span> <span className="font-semibold text-zinc-900">{log.module}</span></div>
          <div className="flex flex-col gap-1"><span className="text-zinc-500 text-xs uppercase tracking-wider">การกระทำ (Action)</span> <span className="font-semibold text-zinc-900">{log.action}</span></div>
          <div className="flex flex-col gap-1"><span className="text-zinc-500 text-xs uppercase tracking-wider">สถานะ (Status)</span> <StatusBadge status={log.status} /></div>
          <div className="flex flex-col gap-1"><span className="text-zinc-500 text-xs uppercase tracking-wider">ไอพีต้นทาง (Origin IP)</span> <span className="font-mono text-xs text-zinc-900">{log.ipAddress}</span></div>
        </div>

        {/* IDE Layout */}
        <div className="flex flex-1 overflow-hidden bg-zinc-50">
          
          {/* Sidebar */}
          {isSidebarOpen && (
            <div className="w-72 border-r border-zinc-200 flex flex-col bg-white flex-shrink-0">
              <div className="p-3 border-b border-zinc-200 flex items-center justify-between">
                <Typography variant="h3" className="flex items-center gap-2">
                  ไฟล์ <span className="bg-zinc-100 text-zinc-700 text-xs px-2 py-0.5 rounded-full">{filteredFiles.length}</span>
                </Typography>
                <div className="flex gap-1">
                  <button onClick={() => handleToggleAllFiles(false)} className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded" title="ยุบ/ขยาย ทั้งหมด">
                    <ListTree className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-2 border-b border-zinc-200">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                  <input 
                    type="text" 
                    placeholder="ค้นหา (เช่น *.json)" 
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-md pl-8 pr-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                {Object.entries(groupedFiles).map(([path, files]: [string, any]) => (
                  <div key={path} className="mb-2">
                    <div className="flex items-center gap-1.5 px-2 py-1 text-zinc-700 hover:bg-zinc-100 cursor-pointer rounded group">
                      <FolderOpen className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-600" />
                      <Typography variant="caption" weight="medium" className="truncate flex-1">{path}</Typography>
                    </div>
                    <div className="pl-3 mt-0.5 space-y-0.5">
                      {files.map((file: any) => (
                        <div 
                          key={file.id} 
                          onClick={() => handleScrollTo(file.id)}
                          className="flex items-center justify-between px-2 py-1.5 hover:bg-zinc-100 cursor-pointer rounded group"
                        >
                          <div className={`flex items-center gap-1.5 overflow-hidden ${activeFileId === file.id ? 'font-semibold text-primary-700' : ''}`}>
                            <FileText className={`w-3.5 h-3.5 flex-shrink-0 ${activeFileId === file.id ? 'text-primary-600' : 'text-primary-500'}`} />
                            <Typography variant="caption" className={`truncate transition-colors ${activeFileId === file.id ? 'text-primary-700' : 'group-hover:text-primary-700'}`}>{file.name}</Typography>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono flex-shrink-0">
                            {file.stats.added > 0 && <span className="text-emerald-600">+{file.stats.added}</span>}
                            {file.stats.removed > 0 && <span className="text-rose-600">{file.stats.removed > 0 ? `-${file.stats.removed}` : ''}</span>}
                            <div className="w-1.5 h-1.5 rounded-sm bg-primary-500 ml-1 opacity-80" title="Changes"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="flex-1 flex flex-col overflow-hidden bg-white">
            
            <div className="bg-zinc-50 border-b border-zinc-200 px-4 py-2.5 flex items-center justify-between flex-shrink-0">
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className={`p-1.5 rounded transition-colors ${isSidebarOpen ? 'bg-zinc-200 text-zinc-900' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200'}`}
                title="ซ่อน/แสดง แถบด้านข้าง"
              >
                <PanelLeft className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-4 relative">
                <div className="flex items-center gap-2 text-[13px] font-medium text-zinc-700">
                  <FileText className="w-4 h-4 text-zinc-400" />
                  {totalFiles} ไฟล์
                  <span className="text-emerald-600 font-mono ml-1">+{totalAdded}</span>
                  <span className="text-rose-600 font-mono">-{totalRemoved}</span>
                </div>
                <div className="h-4 w-px bg-zinc-200"></div>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleToggleAllFiles(false)} className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200 rounded" title="Expand all files">
                    <ChevronsUpDown className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleToggleAllFiles(true)} className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200 rounded" title="Collapse all files">
                    <FoldVertical className="w-4 h-4" />
                  </button>
                  <button onClick={() => setShowPreferences(!showPreferences)} className={`p-1.5 rounded transition-colors flex items-center gap-1 ${showPreferences ? 'bg-zinc-200 text-zinc-900' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200'}`} title="Preferences">
                    <Settings2 className="w-4 h-4" />
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>
                
                {/* Preferences Dropdown */}
                {showPreferences && (
                  <div className="absolute top-full right-0 mt-2 bg-zinc-800 text-zinc-200 border border-zinc-700 rounded-md shadow-2xl w-64 z-50 overflow-hidden text-sm animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="p-3 border-b border-zinc-700 text-xs font-semibold text-zinc-400 uppercase tracking-wider">Compare changes</div>
                    <div className="p-2 flex flex-col gap-1">
                      <button onClick={() => setViewMode('side-by-side')} className="flex items-center justify-between w-full px-3 py-1.5 text-left rounded hover:bg-primary-600 hover:text-white transition-colors">
                        Side-by-side
                        {viewMode === 'side-by-side' && <div className="w-1.5 h-1.5 bg-current rounded-full" />}
                      </button>
                      <button onClick={() => setViewMode('inline')} className={`flex items-center justify-between w-full px-3 py-1.5 text-left rounded transition-colors ${viewMode === 'inline' ? 'bg-primary-600/20 text-primary-400 border border-primary-500/50' : 'hover:bg-zinc-700'}`}>
                        Inline
                        {viewMode === 'inline' && <div className="w-1.5 h-1.5 bg-current rounded-full" />}
                      </button>
                    </div>
                    <div className="p-2 border-t border-zinc-700 flex flex-col gap-1">
                      <label className="flex items-center gap-2 px-2 py-1.5 hover:bg-zinc-700 rounded cursor-pointer">
                        <input type="checkbox" className="hidden" checked={showWhitespace} onChange={(e) => setShowWhitespace(e.target.checked)} />
                        {showWhitespace ? <CheckSquare className="w-4 h-4 text-primary-400" /> : <Square className="w-4 h-4 text-zinc-500" />}
                        Show whitespace changes
                      </label>
                      <label className="flex items-center gap-2 px-2 py-1.5 hover:bg-zinc-700 rounded cursor-pointer">
                        <input type="checkbox" className="hidden" checked={showOneFile} onChange={(e) => setShowOneFile(e.target.checked)} />
                        {showOneFile ? <CheckSquare className="w-4 h-4 text-primary-400" /> : <Square className="w-4 h-4 text-zinc-500" />}
                        Show one file at a time
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
              {log.details?.reason && log.details.reason !== '-' && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
                  <Typography variant="body" color="text-rose-700">
                    <strong>สาเหตุข้อผิดพลาด (Exception Reason):</strong> {log.details.reason}
                  </Typography>
                </div>
              )}

              {(showOneFile && activeFileId ? filteredFiles.filter((f: any) => f.id === activeFileId) : filteredFiles).map((file: any) => {
                const isCollapsed = collapsedFiles[file.id] || false;
                return (
                  <div key={file.id} id={`diff-${file.id}`} className="border border-zinc-200 rounded-md overflow-hidden bg-white scroll-mt-4">
                    <div 
                      className="bg-zinc-50 border-b border-zinc-200 px-3 py-2 flex items-center justify-between sticky top-0 z-10 cursor-pointer hover:bg-zinc-100 transition-colors"
                      onClick={() => setCollapsedFiles(prev => ({ ...prev, [file.id]: !isCollapsed }))}
                    >
                      <Typography variant="caption" weight="semibold" color="text-zinc-700" className="flex items-center gap-2 select-none">
                        {isCollapsed ? <ChevronRight className="w-4 h-4 text-zinc-400" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
                        {file.path}/{file.name}
                        <button 
                          onClick={(e) => { e.stopPropagation(); showToast(`คัดลอกเส้นทางไฟล์: ${file.path}/${file.name}`); }} 
                          className="ml-1 text-zinc-400 hover:text-zinc-700 p-0.5" 
                          title="Copy file path"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </Typography>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-[11px] font-mono px-2 py-0.5 select-none">
                          <span className="text-emerald-600 font-medium">+{file.stats.added}</span>
                          <span className="text-rose-600 font-medium">-{file.stats.removed}</span>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); showToast(`ตัวเลือกเพิ่มเติมสำหรับไฟล์ ${file.name}`); }} className="text-zinc-400 hover:text-zinc-600" title="ตัวเลือก">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    {!isCollapsed && (
                      <div className={`bg-white overflow-x-auto custom-scrollbar font-mono text-[13px] leading-6 pb-2 ${viewMode === 'side-by-side' ? 'min-w-max' : ''}`}>
                        {file.diff.map((line: any, idx: number) => {
                          const isAdded = line.type === 'added';
                          const isRemoved = line.type === 'removed';
                          const textToRender = showWhitespace ? line.text : line.text.trim();
                          
                          if (viewMode === 'side-by-side') {
                            return (
                              <div key={idx} className="flex w-full border-b border-transparent hover:border-zinc-200 transition-colors">
                                {/* Left Side (Removed/Unchanged) */}
                                <div className={`flex w-1/2 min-w-[300px] border-r border-zinc-200 ${isRemoved ? 'bg-rose-50/50' : isAdded ? 'bg-zinc-50/30' : 'hover:bg-zinc-50'}`}>
                                  <div className={`w-10 sm:w-12 flex-shrink-0 text-right pr-2 sm:pr-3 select-none border-r border-zinc-200 ${isRemoved ? 'bg-rose-100/50 text-rose-700' : 'bg-zinc-50 text-zinc-400'}`}>
                                    {isAdded ? '\u00A0' : (line.l || '\u00A0')}
                                  </div>
                                  <div className="flex-1 px-2 sm:px-4 overflow-x-auto">
                                    <span className={`whitespace-pre tracking-wide ${isRemoved ? 'text-rose-700' : 'text-zinc-800'}`}>
                                      {isAdded ? '' : textToRender}
                                    </span>
                                  </div>
                                </div>
                                {/* Right Side (Added/Unchanged) */}
                                <div className={`flex w-1/2 min-w-[300px] ${isAdded ? 'bg-emerald-50/50' : isRemoved ? 'bg-zinc-50/30' : 'hover:bg-zinc-50'}`}>
                                  <div className={`w-10 sm:w-12 flex-shrink-0 text-right pr-2 sm:pr-3 select-none border-r border-zinc-200 ${isAdded ? 'bg-emerald-100/50 text-emerald-700' : 'bg-zinc-50 text-zinc-400'}`}>
                                    {isRemoved ? '\u00A0' : (line.r || '\u00A0')}
                                  </div>
                                  <div className="flex-1 px-2 sm:px-4 overflow-x-auto">
                                    <span className={`whitespace-pre tracking-wide ${isAdded ? 'text-emerald-700' : 'text-zinc-800'}`}>
                                      {isRemoved ? '' : textToRender}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          }

                          // Inline mode
                          const rowBg = isAdded ? 'bg-emerald-50/50' : isRemoved ? 'bg-rose-50/50' : 'hover:bg-zinc-50';
                          const gutterBg = isAdded ? 'bg-emerald-100/50 text-emerald-700' : isRemoved ? 'bg-rose-100/50 text-rose-700' : 'bg-zinc-50 text-zinc-400';
                          const signColor = isAdded ? 'text-emerald-600' : isRemoved ? 'text-rose-600' : 'text-transparent';
                          const sign = isAdded ? '+' : isRemoved ? '-' : ' ';

                          return (
                            <div key={idx} className={`flex w-full border-b border-transparent hover:border-zinc-200 transition-colors ${rowBg}`}>
                              <div className={`w-10 sm:w-12 flex-shrink-0 text-right pr-2 sm:pr-3 select-none border-r border-zinc-200 ${gutterBg}`}>
                                {line.l || '\u00A0'}
                              </div>
                              <div className={`w-10 sm:w-12 flex-shrink-0 text-right pr-2 sm:pr-3 select-none border-r border-zinc-200 ${gutterBg}`}>
                                {line.r || '\u00A0'}
                              </div>
                              <div className="flex-1 flex px-2 sm:px-4 overflow-x-auto">
                                <span className={`w-4 flex-shrink-0 select-none font-bold ${signColor}`}>{sign}</span>
                                <span className={`whitespace-pre tracking-wide ${isAdded ? 'text-emerald-700' : isRemoved ? 'text-rose-700' : 'text-zinc-800'}`}>
                                  {textToRender}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
              
              {filteredFiles.length === 0 && (
                <div className="p-8 text-center text-zinc-500">
                  ไม่พบไฟล์ที่ตรงกับคำค้นหา
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-900 text-white px-5 py-2.5 rounded-lg shadow-xl z-[200] animate-in fade-in slide-in-from-bottom-5 duration-200 text-sm font-medium flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse"></div>
          {toastMessage}
        </div>
      )}
    </div>
  );
};

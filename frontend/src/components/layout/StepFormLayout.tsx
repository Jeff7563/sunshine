import React from 'react';

export interface StepItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  isActive?: boolean;
  onClick?: () => void;
}

export interface StepFormLayoutProps {
  header?: React.ReactNode;
  steps?: StepItem[];
  tools?: React.ReactNode;
  children: React.ReactNode;
}

export const StepFormLayout: React.FC<StepFormLayoutProps> = ({
  header,
  steps = [],
  tools,
  children
}) => {
  return (
    <div className="min-h-0 relative">
      <div className="flex flex-col h-full bg-gray-50/50">
        {header}

        <div className="flex-1 p-6 flex gap-6 max-w-[1600px] mx-auto w-full">
          {/* Left Column (Steps & Tools) */}
          {(steps.length > 0 || tools) && (
            <div className="w-[300px] shrink-0 flex flex-col gap-6 sticky top-24 h-max pb-6 pr-2">
              
              {/* Step Card */}
              {steps.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-zinc-200 p-5">
                  <h3 className="text-[13px] font-bold text-zinc-800 mb-4 uppercase tracking-wider">ขั้นตอนการทำงาน</h3>
                  
                  {steps.map((step, idx) => (
                    <React.Fragment key={step.id}>
                      <button 
                        onClick={step.onClick}
                        className={`w-full text-left p-3 rounded-xl border-2 transition-all ${step.isActive ? 'border-orange-500 bg-orange-50/50' : 'border-transparent hover:bg-zinc-50'}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-black text-sm ${step.isActive ? 'bg-orange-500 text-white' : 'bg-zinc-100 text-zinc-400'}`}>
                            {idx + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-[13px] font-bold truncate ${step.isActive ? 'text-orange-700' : 'text-zinc-700'}`}>
                              {step.title}
                            </p>
                            {(step.subtitle || step.badge) && (
                              <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                                {step.subtitle} {step.badge}
                              </p>
                            )}
                          </div>
                        </div>
                      </button>

                      {/* Line connector */}
                      {idx < steps.length - 1 && (
                        <div className="w-0.5 h-4 bg-zinc-200 ml-7 my-1"></div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}

              {/* Tools Card */}
              {tools && (
                <div className="bg-white rounded-xl shadow-sm border border-zinc-200 p-5">
                  <h3 className="text-[13px] font-bold text-zinc-800 mb-4 uppercase tracking-wider">เครื่องมือ (Tools)</h3>
                  <div className="flex flex-col gap-2">
                    {tools}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Right Column (Main Form Content) */}
          <div className="flex-1 flex flex-col gap-6 min-w-0 pb-20">
            {children}
          </div>

        </div>
      </div>
    </div>
  );
};

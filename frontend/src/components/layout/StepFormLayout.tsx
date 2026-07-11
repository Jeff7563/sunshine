import React, { useState } from 'react';
import { TbChevronLeft, TbChevronRight } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';

export interface StepItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  isActive?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export interface StepFormLayoutProps {
  header?: React.ReactNode;
  steps?: StepItem[];
  tools?: React.ReactNode;
  children: React.ReactNode;
  /** When true, content spans the full viewport width (no max-w-[1600px] cap). */
  fullWidth?: boolean;
  collapsibleSidebar?: boolean;
  defaultSidebarCollapsed?: boolean;
}

export const StepFormLayout: React.FC<StepFormLayoutProps> = ({
  header,
  steps = [],
  tools,
  children,
  fullWidth = false,
  collapsibleSidebar = false,
  defaultSidebarCollapsed = false,
}) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(defaultSidebarCollapsed);

  return (
    <div className="min-h-0 relative">
      <div className="flex flex-col h-full bg-white">
        {header}

        <div
          className={`flex-1 flex flex-col gap-4 p-4 md:flex-row md:gap-6 md:p-6 w-full min-w-0 ${fullWidth ? '' : 'max-w-[1600px] mx-auto'}`}
        >
          {/* Left Column (Steps & Tools) */}
          {(steps.length > 0 || tools) && (
            <div className={`shrink-0 flex flex-col gap-4 md:w-[280px] ${isSidebarCollapsed ? 'lg:w-[60px]' : 'lg:w-[300px] w-full'} lg:sticky lg:top-24 lg:h-max lg:pb-6 lg:pr-2 transition-all duration-300`}>
              
              {/* Collapse Button */}
              {collapsibleSidebar && (
                <button
                  type="button"
                  onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                  className="hidden lg:flex w-full items-center justify-center p-2 bg-white rounded-xl shadow-sm border border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:text-primary-600 transition-colors"
                  title={isSidebarCollapsed ? 'ขยายเมนูเครื่องมือ' : 'พับเมนูเครื่องมือ'}
                >
                  {isSidebarCollapsed ? <TbChevronRight size={20} /> : <TbChevronLeft size={20} />}
                </button>
              )}

              <div className={`flex-col gap-4 ${isSidebarCollapsed ? 'hidden lg:hidden' : 'flex'}`}>
                {/* Step Card */}
                {steps.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-zinc-200 p-5">
                  <BodyText as="h3" className="text-xs font-bold text-zinc-800 mb-4 uppercase tracking-wider">ขั้นตอนการทำงาน</BodyText>
                  
                  {steps.map((step, idx) => (
                    <React.Fragment key={step.id}>
                      <button 
                        type="button"
                        disabled={step.disabled}
                        onClick={step.disabled ? undefined : step.onClick}
                        className={`w-full text-left p-3 rounded-xl border-2 transition-all duration-300 ${step.disabled ? 'opacity-50 cursor-not-allowed bg-gray-50/50 border-transparent' : step.isActive ? 'border-primary-500 bg-primary-50/50 shadow-sm' : 'border-transparent hover:bg-zinc-50'}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-black text-sm transition-colors duration-300 ${step.disabled ? 'bg-gray-200 text-gray-400' : step.isActive ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20' : 'bg-zinc-100 text-zinc-400'}`}>
                            {idx + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <BodyText className={`text-sm font-medium truncate transition-colors duration-300 ${step.disabled ? 'text-gray-400' : step.isActive ? 'text-primary-700' : 'text-zinc-700'}`}>
                              {step.title}
                            </BodyText>
                            {(step.subtitle || step.badge) && (
                              <BodyText className={`text-xs truncate mt-1 transition-colors duration-300 ${step.disabled ? 'text-gray-300' : 'text-zinc-500'}`}>
                                {step.subtitle} {step.badge}
                              </BodyText>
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
                  <BodyText as="h3" className="text-xs font-bold text-zinc-800 mb-4 uppercase tracking-wider">เครื่องมือ (Tools)</BodyText>
                  <div className="flex flex-col gap-2">
                    {tools}
                  </div>
                </div>
              )}
              </div>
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

import React from 'react';
import { PageHeader } from '@/components';

interface PremiumsPageHeaderProps {
    icon: React.ElementType;
    title: string;
    breadcrumbs: { label: string; active?: boolean; onClick?: () => void }[];
    onBack?: () => void;
    children?: React.ReactNode;
}

export const PremiumsPageHeader: React.FC<PremiumsPageHeaderProps> = ({
    icon,
    title,
    breadcrumbs,
    onBack,
    children
}) => {
    return (
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
            <PageHeader 
                icon={icon} 
                title={title} 
                breadcrumbs={breadcrumbs} 
                onBack={onBack || (() => window.history.back())}
            />
            {children && (
                <div className="flex items-center gap-3 w-full md:w-auto">
                    {children}
                </div>
            )}
        </div>
    );
};

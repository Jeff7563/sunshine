import { PageTitle } from '@/components';
import React from 'react';

interface ModulesTabProps {
    modules: any[];
    newModule: any;
    setNewModule: React.Dispatch<React.SetStateAction<any>>;
    handleCreateModule: (e: React.FormEvent) => void;
    handleDeleteModule: (moduleId: number) => void;
}

export default function ModulesTab({ modules }: ModulesTabProps) {
    return (
        <div>
            <PageTitle className="text-xl font-bold">Modules</PageTitle>
            <p className="text-sm text-gray-500">Placeholder for Modules management.</p>
            <div className="mt-4">จำนวนโมดูล: {modules.length}</div>
        </div>
    );
}

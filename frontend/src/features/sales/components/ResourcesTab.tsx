import { PageTitle } from '@/components';
import React from 'react';

interface ResourcesTabProps {
    modules: any[];
    resources: any[];
    resourceTree: any[];
    newResource: any;
    setNewResource: React.Dispatch<React.SetStateAction<any>>;
    handleCreateResource: (e: React.FormEvent) => void;
    handleDeleteResource: (resourceId: number) => void;
}

export default function ResourcesTab({ resources }: ResourcesTabProps) {
    return (
        <div>
            <PageTitle className="text-xl font-bold">Resources</PageTitle>
            <p className="text-sm text-gray-500">Placeholder for Resources management.</p>
            <div className="mt-4">จำนวนทรัพยากร: {resources.length}</div>
        </div>
    );
}

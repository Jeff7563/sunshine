import { PageTitle } from '@/components';
import React from 'react';

interface ActionsTabProps {
    actions: any[];
    newAction: any;
    setNewAction: React.Dispatch<React.SetStateAction<any>>;
    handleCreateAction: (e: React.FormEvent) => void;
    handleDeleteAction: (actionId: number) => void;
}

export default function ActionsTab({ actions }: ActionsTabProps) {
    return (
        <div>
            <PageTitle className="text-xl font-bold">Actions</PageTitle>
            <p className="text-sm text-gray-500">Placeholder for Actions management.</p>
            <div className="mt-4">จำนวน action: {actions.length}</div>
        </div>
    );
}

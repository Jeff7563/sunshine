import { PageTitle } from '@/components';
import React from 'react';

interface RolesTabProps {
    roles: any[];
    handleCreateRole: (e: React.FormEvent) => void;
    handleDeleteRole: (roleId: number) => void;
    setMatrixSelectedRole: (roleId: number | null) => void;
    setActiveTab: React.Dispatch<React.SetStateAction<string>>;
    newRole: any;
    setNewRole: React.Dispatch<React.SetStateAction<any>>;
}

export default function RolesTab({ roles }: RolesTabProps) {
    return (
        <div>
            <PageTitle className="text-xl font-bold">Roles</PageTitle>
            <p className="text-sm text-gray-500">Placeholder for Roles management.</p>
            <div className="mt-4">จำนวนบทบาท: {roles.length}</div>
        </div>
    );
}

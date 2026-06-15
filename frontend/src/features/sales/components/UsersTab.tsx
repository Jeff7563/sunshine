import { PageTitle } from '@/components';
import React from 'react';

interface UsersTabProps {
    users: any[];
    roles: any[];
    selectedUser: any | null;
    setSelectedUser: React.Dispatch<React.SetStateAction<any | null>>;
    handleSaveUserRoles: (userId: number, roleCodes: string[]) => void;
    actions: any[];
    resources: any[];
    api: any;
}

export default function UsersTab({ users }: UsersTabProps) {
    return (
        <div>
            <PageTitle className="text-xl font-bold">Users</PageTitle>
            <p className="text-sm text-gray-500">Placeholder for Users management.</p>
            <div className="mt-4">จำนวนผู้ใช้งาน: {users.length}</div>
        </div>
    );
}

import { PageTitle } from '@/components';
import React from 'react';

interface MatrixTabProps {
    matrixSelectedRole: number | null;
    setMatrixSelectedRole: React.Dispatch<React.SetStateAction<number | null>>;
    roles: any[];
    matrixData: any;
    handleMatrixUpdate?: () => void;
}

export default function MatrixTab({ roles, matrixSelectedRole }: MatrixTabProps) {
    return (
        <div>
            <PageTitle className="text-xl font-bold">Matrix</PageTitle>
            <p className="text-sm text-gray-500">Placeholder for Matrix role permissions.</p>
            <div className="mt-4">Selected role: {matrixSelectedRole ?? 'None'}</div>
            <div className="mt-2">จำนวนบทบาท: {roles.length}</div>
        </div>
    );
}

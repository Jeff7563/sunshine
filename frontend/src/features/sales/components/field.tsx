// Shared Field wrapper component

import React from 'react';
import { labelCls } from './mrr_styles';

interface FieldProps {
    label: string;
    children: React.ReactNode;
}

export const Field = ({ label, children }: FieldProps) => (
    <div>
        <label className={labelCls}>{label}</label>
        {children}
    </div>
);

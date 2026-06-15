import { PageTitle } from '@/components';
import React from 'react';

const UniversalHeader = () => {
    return (
        <header className="bg-blue-500 text-white p-4">
            <PageTitle className="text-lg font-bold">Universal Header</PageTitle>
        </header>
    );
};

export default UniversalHeader;
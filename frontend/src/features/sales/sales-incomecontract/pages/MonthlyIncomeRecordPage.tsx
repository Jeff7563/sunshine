import React from 'react';
import { useIncomeContract } from '../hooks/useIncomeContract';
import { IncomeContractForm } from '../components/IncomeContract/IncomeContractForm';

const MonthlyIncomeRecordPage = () => {
    const hookData = useIncomeContract();

    return (
        <IncomeContractForm {...hookData} />
    );
};

export default MonthlyIncomeRecordPage;

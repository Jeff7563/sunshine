import { useState, useCallback } from 'react';
import { MrrFilter, MrrData, DEFAULT_MONTH, DEFAULT_YEAR } from './mrr_types';
import { calcTotalCost, calcTotalIncome, UI_DB } from './mrr_utils';
import { FilterView } from './filterview';
import { FormHeader } from './formheader';
import { KPISummary } from './KPISummary';
import { DataTable } from './datatable';
import { NetSummary } from './netsummary';

// Row definition type for cost and income tables
type RowDef = { label: string; field: keyof MrrData; readOnly?: boolean } | null;

// Main MRR Page Component
const MrrPage = () => {
    const [view, setView] = useState<'filter' | 'form'>('filter');
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState<MrrFilter>({
        branch_code: '', branch_name: '',
        month: DEFAULT_MONTH, year: DEFAULT_YEAR,
        contract_no: '', chassis_no: '',
    });
    const [data, setData] = useState<MrrData>({ ...UI_DB });

    const setF = (k: keyof MrrFilter) => (v: string) =>
        setFilter(prev => ({ ...prev, [k]: v }));

    const setD = useCallback((k: keyof MrrData) => (v: number) =>
        setData(prev => ({ ...prev, [k]: v })), []);

    const handleSearch = () => {
        setLoading(true);
        setTimeout(() => {
            setData({ ...UI_DB }); // replace with API call
            setLoading(false);
            setView('form');
        }, 500);
    };

    const handleSave = () => {
        // replace with API PUT/POST
        alert('???????????????');
    };

    const handleReset = () => {
        setFilter({
            branch_code: '', branch_name: '',
            month: DEFAULT_MONTH, year: DEFAULT_YEAR,
            contract_no: '', chassis_no: '',
        });
    };

    const totalCost = calcTotalCost(data);
    const totalIncome = calcTotalIncome(data);
    const netPL = totalIncome - totalCost;

    // Cost table rows definition
    const costRows: RowDef[] = [
        { label: '????????????', field: 'cost_vehicle' },
        { label: '?????????????', field: 'cost_discount', readOnly: true },
        { label: '????????????', field: 'cost_accessories' },
        { label: '??????????????????', field: 'cost_registration' },
        { label: '?????????????', field: 'cost_repair', readOnly: true },
        { label: '???????????????', field: 'other_expenses', readOnly: true },
        { label: '?????????????????????????????', field: 'cost_vehicle_operation' },
        { label: '????????????????', field: 'cost_sales_commission', readOnly: true },
        { label: '???????????????????', field: 'cost_debt_collection' },
        { label: '???????????????????????', field: 'cost_other_operation' },
        { label: '?????????????????', field: 'cost_external_person', readOnly: true },
        { label: '???????????????', field: 'other_expenses' },
    ];

    // Income table rows definition
    const incomeRows: RowDef[] = [
        { label: '?????????????????', field: 'income_vehicle_sale', readOnly: true },
        { label: '???????????????????????', field: 'income_periodic_interest', readOnly: true },
        { label: '??????????????????', field: 'income_interest_adjustment' },
        { label: '???????????????????', field: 'income_debt_collection', readOnly: true },
        { label: '????????????????', field: 'income_registration' },
        { label: '?????????????????????', field: 'income_insurance_commission' },
        { label: '???????????? ???.', field: 'income_prb_commission' },
        { label: '???????????????????????????????????', field: 'income_parent_company_promotion' },
        { label: '???????????', field: 'other_income' },
    ];

    // Pad shorter side with nulls so rows align
    const maxRows = Math.max(costRows.length, incomeRows.length);
    while (costRows.length < maxRows) costRows.push(null);
    while (incomeRows.length < maxRows) incomeRows.push(null);

    // Render filter view
    if (view === 'filter') {
        return (
            <FilterView
                filter={filter}
                loading={loading}
                onFilterChange={setF}
                onSearch={handleSearch}
                onReset={handleReset}
                onViewChange={setView}
            />
        );
    }

    // Render form view
    return (
        <div className="space-y-6">
            <FormHeader
                filter={filter}
                onBack={() => setView('filter')}
                onSave={handleSave}
            />

            <KPISummary
                totalCost={totalCost}
                totalIncome={totalIncome}
                netPL={netPL}
            />

            <DataTable
                data={data}
                onUpdate={setD}
                costRows={costRows}
                incomeRows={incomeRows}
            />

            <NetSummary
                totalCost={totalCost}
                totalIncome={totalIncome}
                netPL={netPL}
            />
        </div>
    );
};

export default MrrPage;

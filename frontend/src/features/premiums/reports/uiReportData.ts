export interface AuditRecord {
    id: number | string;
    date: string;
    operator: string;
    action: 'add' | 'edit' | 'delete' | 'transfer' | 'sale';
    target: string;
    details: string;
    location: string;
    amount?: number;
    lastActive?: string;
    daysIdle?: number;
}

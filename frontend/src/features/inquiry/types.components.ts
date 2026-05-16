/**
 * Shared types for inquiry feature components
 */

export interface DataFieldProps {
    label: string;
    value: string | number;
    highlight?: boolean;
    badge?: 'success' | 'info' | 'warning' | 'error' | 'default';
}

export interface DocRowProps {
    label: string;
    value: string | number;
}
